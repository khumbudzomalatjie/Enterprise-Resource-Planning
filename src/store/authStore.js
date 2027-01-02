import { create } from 'zustand'
import { supabase } from '../lib/supabaseClient'

const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  session: null,
  loading: true,
  error: null,
  _profileChannel: null,

  // ============================================================
  // INITIALIZE
  // ============================================================
  initialize: async () => {
    try {
      set({ loading: true, error: null })

      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      if (sessionError) {
        console.error('[authStore] Session error:', sessionError.message)
        set({ loading: false })
        return
      }

      if (session?.user) {
        set({ user: session.user, session, loading: false })
        await get().fetchProfile(session.user.id)
        get().subscribeToProfileChanges(session.user.id)
      } else {
        set({ loading: false })
      }
    } catch (error) {
      console.error('[authStore] Auth initialization error:', error)
      set({ error: error.message, loading: false })
    }
  },

  // ============================================================
  // FETCH PROFILE
  //   1. Try SECURITY DEFINER RPC get_my_profile() — bypasses RLS.
  //      NOTE: Supabase .rpc() on a RETURNS TABLE function returns
  //      an ARRAY of rows, not a single object. We unwrap [0].
  //   2. If the RPC is unavailable or returns nothing, fall back
  //      to a direct SELECT from profiles (may fail under RLS).
  //   Never fabricate a fake 'customer' profile on failure.
  // ============================================================
  fetchProfile: async (userId) => {
    try {
      console.log('[authStore] fetchProfile start for', userId)

      const { data: { session } } = await supabase.auth.getSession()
      console.log('[authStore] session present:', !!session?.access_token, '| uid:', session?.user?.id)

      // ── Primary path: SECURITY DEFINER RPC ─────────────────────
      const { data: rpcData, error: rpcError } = await supabase.rpc('get_my_profile')

      if (!rpcError && rpcData) {
        const row = Array.isArray(rpcData) ? rpcData[0] : rpcData

        if (row && row.id) {
          console.log('[authStore] profile loaded via RPC:', {
            id: row.id,
            email: row.email,
            full_name: row.full_name,
            role: row.role,
            is_active: row.is_active,
          })
          set({ profile: row, error: null })
          return
        }
        console.warn('[authStore] RPC get_my_profile returned no usable row:', rpcData)
      }

      if (rpcError) {
        console.warn('[authStore] RPC get_my_profile failed:',
          rpcError.code, rpcError.message, rpcError.details, rpcError.hint)
      }

      // ── Fallback: direct SELECT (may fail under RLS) ────────────
      console.log('[authStore] falling back to direct profiles SELECT')
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        console.error('[authStore] profiles SELECT failed:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint,
        })
        set({
          error: `profiles fetch failed: ${error.code || ''} ${error.message || ''}`.trim(),
          profile: null,
        })
        return
      }

      if (!data) {
        console.error('[authStore] profiles row MISSING for id:', userId)
        set({
          error: 'No profile row found for this user. Contact administrator.',
          profile: null,
        })
        return
      }

      console.log('[authStore] profile loaded via SELECT:', {
        id: data.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        is_active: data.is_active,
      })
      set({ profile: data, error: null })
    } catch (err) {
      console.error('[authStore] fetchProfile threw:', err)
      set({
        error: err?.message || 'Failed to load profile',
        profile: null,
      })
    }
  },

  // ============================================================
  // REALTIME: subscribe to changes on THIS user's profile row
  // ============================================================
  subscribeToProfileChanges: (userId) => {
    const existing = get()._profileChannel
    if (existing) {
      try { supabase.removeChannel(existing) } catch {}
    }

    const channel = supabase
      .channel(`profile-changes-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'profiles',
          filter: `id=eq.${userId}`,
        },
        (payload) => {
          const updated = payload.new
          if (!updated) return
          console.log('🔔 Profile updated in real time:', updated)
          set({ profile: updated })

          if (updated.is_active === false || updated.deleted_at) {
            console.warn('🚫 Your account has been deactivated. Signing out...')
            import('react-hot-toast').then(({ default: toast }) => {
              toast.error('Your account has been deactivated. Please contact an administrator.')
            }).catch(() => {})
            setTimeout(() => {
              try { get().signOut() } catch {}
            }, 250)
          }
        }
      )
      .subscribe()

    set({ _profileChannel: channel })
    console.log(`📡 Subscribed to realtime profile changes for ${userId}`)
  },

  // ============================================================
  // SIGN IN
  // ============================================================
  signIn: async (email, password) => {
    try {
      set({ loading: true, error: null })

      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error

      set({ user: data.user, session: data.session, loading: false })
      await get().fetchProfile(data.user.id)
      get().subscribeToProfileChanges(data.user.id)

      try {
        await supabase.rpc('log_audit', {
          p_module: 'Authentication',
          p_action: 'Login',
          p_entity_type: 'User',
          p_entity_name: email,
          p_description: 'User logged in: ' + email,
        })
      } catch (auditError) {
        console.error('Audit log error (non-critical):', auditError.message)
      }

      return { success: true }
    } catch (error) {
      console.error('Sign in error:', error)
      set({ error: error.message, loading: false })

      try {
        await supabase.rpc('log_audit', {
          p_module: 'Authentication',
          p_action: 'Login Failed',
          p_entity_type: 'User',
          p_entity_name: email,
          p_description: 'Failed login attempt: ' + error.message,
        })
      } catch (auditError) {
        console.error('Audit log error (non-critical):', auditError.message)
      }

      return { success: false, error: error.message }
    }
  },

  // ============================================================
  // SIGN OUT
  // ============================================================
  signOut: async () => {
    try {
      const userEmail = get().user?.email

      const channel = get()._profileChannel
      if (channel) {
        try { supabase.removeChannel(channel) } catch {}
        set({ _profileChannel: null })
      }

      set({ loading: true })

      const { error } = await supabase.auth.signOut()
      if (error) throw error

      if (userEmail) {
        try {
          await supabase.rpc('log_audit', {
            p_module: 'Authentication',
            p_action: 'Logout',
            p_entity_type: 'User',
            p_entity_name: userEmail,
            p_description: 'User logged out: ' + userEmail,
          })
        } catch (auditError) {
          console.error('Audit log error (non-critical):', auditError.message)
        }
      }

      set({ user: null, profile: null, session: null, loading: false, _profileChannel: null })
      return { success: true }
    } catch (error) {
      console.error('Sign out error:', error)
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // ============================================================
  // FORGOT PASSWORD
  // ============================================================
  forgotPassword: async (email) => {
    try {
      set({ loading: true, error: null })

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error

      set({ loading: false })
      return { success: true }
    } catch (error) {
      console.error('Forgot password error:', error)
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // ============================================================
  // RESET PASSWORD
  // ============================================================
  resetPassword: async (newPassword) => {
    try {
      set({ loading: true, error: null })

      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error

      set({ loading: false })
      return { success: true }
    } catch (error) {
      console.error('Reset password error:', error)
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // ============================================================
  // UPDATE PROFILE
  // ============================================================
  updateProfile: async (userId, updates) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId)
        .select()
        .single()

      if (error) throw error
      set({ profile: data })
      return { success: true, data }
    } catch (error) {
      console.error('Update profile error:', error)
      return { success: false, error: error.message }
    }
  },

  // ============================================================
  // GET ALL USERS
  // ============================================================
  getAllUsers: async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      return { success: true, data }
    } catch (error) {
      console.error('Get all users error:', error)
      return { success: false, error: error.message, data: [] }
    }
  },

  clearError: () => set({ error: null }),
}))

export default useAuthStore
