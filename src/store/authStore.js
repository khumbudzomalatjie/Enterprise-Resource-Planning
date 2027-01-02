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
  // FETCH PROFILE — FIXED
  //   * NO LONGER fabricates a fake profile with role='customer' on error
  //   * Logs full error shape (code / message / details / hint)
  //   * Uses maybeSingle() so "0 rows" is not mistaken for a thrown error
  //   * Ensures session is loaded before querying
  // ============================================================
  fetchProfile: async (userId) => {
    try {
      console.log('[authStore] fetchProfile start for', userId)

      // Make sure the session is attached before the query — otherwise
      // RLS sees us as anonymous and every policy returns 403.
      const { data: { session } } = await supabase.auth.getSession()
      console.log('[authStore] session present:', !!session?.access_token, '| uid:', session?.user?.id)

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle()

      if (error) {
        // FULL error log — not the collapsed {Object}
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
        // Row simply doesn't exist for this auth user
        console.error('[authStore] profiles row MISSING for id:', userId)
        set({
          error: 'No profile row found for this user. Contact administrator.',
          profile: null,
        })
        return
      }

      console.log('[authStore] profile loaded:', {
        id: data.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        is_active: data.is_active,
        deleted_at: data.deleted_at,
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

      try {
        await supabase.rpc('log_audit', {
          p_module: 'Authentication',
          p_action: 'Password Reset',
          p_entity_type: 'User',
          p_entity_name: email,
          p_description: 'Password reset requested for: ' + email,
        })
      } catch (auditError) {
        console.error('Audit log error (non-critical):', auditError.message)
      }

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

      try {
        await supabase.rpc('log_audit', {
          p_module: 'Authentication',
          p_action: 'Password Changed',
          p_entity_type: 'User',
          p_entity_name: get().user?.email || 'Unknown',
          p_description: 'Password changed successfully',
        })
      } catch (auditError) {
        console.error('Audit log error (non-critical):', auditError.message)
      }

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

      try {
        await supabase.rpc('log_audit', {
          p_module: 'Authentication',
          p_action: 'Profile Updated',
          p_entity_type: 'User',
          p_entity_name: data.email || data.full_name,
          p_description: 'User profile updated',
        })
      } catch (auditError) {
        console.error('Audit log error (non-critical):', auditError.message)
      }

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
