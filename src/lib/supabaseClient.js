import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// ── Fail loudly if env vars are missing ────────────────────────────────────
// The old version fell back to a dead project (tbiungnraurvislidiia) which
// caused login to silently fail. Now we throw — so a misconfigured build is
// obvious in the browser console instead of turning into a mysterious bug.
if (!supabaseUrl || !supabaseAnonKey) {
  const msg =
    '[supabaseClient] Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY. ' +
    'Set them in Vercel → Settings → Environment Variables (or in .env locally), ' +
    'then REBUILD/REDEPLOY. ' +
    `URL present: ${!!supabaseUrl}, key present: ${!!supabaseAnonKey}.`
  console.error(msg)
  throw new Error(msg)
}

// Sanity check — the URL should point at your NEW project, not the deleted one
if (supabaseUrl.includes('tbiungnraurvislidiia')) {
  const msg =
    '[supabaseClient] VITE_SUPABASE_URL points at the DELETED project ' +
    '(tbiungnraurvislidiia). It should be https://thcrycaeqpbirjgqoadp.supabase.co . ' +
    'Fix the env var and redeploy.'
  console.error(msg)
  throw new Error(msg)
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    storageKey: 'ndanduleni-auth',
  },
})

// Storage bucket names
export const STORAGE_BUCKETS = {
  EMPLOYEE_PHOTOS: 'employee-photos',
  EMPLOYEE_DOCUMENTS: 'employee-documents',
  COMPANY_LOGOS: 'company-logos',
}

// Helper function to get public URL
export const getPublicUrl = (bucket, path) => {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

// Helper function to upload file
export const uploadFile = async (bucket, path, file) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .upload(path, file, {
      cacheControl: '3600',
      upsert: false,
    })

  if (error) throw error
  return data
}

// Helper function to delete file
export const deleteFile = async (bucket, path) => {
  const { error } = await supabase.storage.from(bucket).remove([path])

  if (error) throw error
  return true
}

// Helper function to list files
export const listFiles = async (bucket, folderPath) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .list(folderPath)

  if (error) throw error
  return data
}

// Helper function to download file
export const downloadFile = async (bucket, path) => {
  const { data, error } = await supabase.storage
    .from(bucket)
    .download(path)

  if (error) throw error
  return data
}
