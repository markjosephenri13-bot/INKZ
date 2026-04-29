import supabase from './client'

const BUCKET = 'inkzomia-assets'

// ─── Upload File ──────────────────────────────────────────────────────────────
export async function uploadFile(file, folder = 'misc') {
  const ext = file.name.split('.').pop()
  const filename = `${folder}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filename, file, { cacheControl: '3600', upsert: false })
  if (error) throw error

  return getPublicUrl(data.path)
}

// ─── Get Public URL ───────────────────────────────────────────────────────────
export function getPublicUrl(path) {
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// ─── Upload Portfolio Image (Manager — for artist gallery) ────────────────────
export async function uploadPortfolioImage(file, artistId) {
  return uploadFile(file, `portfolio/${artistId}`)
}

// ─── Upload Reference Image (Client — for design inquiry) ────────────────────
export async function uploadReferenceImage(file, clientId) {
  return uploadFile(file, `references/${clientId}`)
}

// ─── Upload Skin Photo (Client — for tattoo preview tool) ────────────────────
export async function uploadSkinPhoto(file, clientId) {
  return uploadFile(file, `skin-photos/${clientId}`)
}

// ─── Upload Tattoo Design (Manager — for overlay library) ────────────────────
export async function uploadTattooDesign(file) {
  return uploadFile(file, 'tattoo-designs')
}

// ─── Delete File ──────────────────────────────────────────────────────────────
export async function deleteFile(path) {
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}
