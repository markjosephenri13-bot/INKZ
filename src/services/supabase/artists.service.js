import supabase from './client'

// ─── Fetch All Artists ────────────────────────────────────────────────────────
export async function getArtists() {
  const { data, error } = await supabase
    .from('artists')
    .select('*')
    .order('name', { ascending: true })
  if (error) throw error
  return data
}

// ─── Fetch Single Artist by ID ────────────────────────────────────────────────
export async function getArtistById(id) {
  const { data, error } = await supabase
    .from('artists')
    .select('*')
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

// ─── Create Artist (Manager only) ─────────────────────────────────────────────
export async function createArtist(artistData) {
  const { data, error } = await supabase
    .from('artists')
    .insert([artistData])
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Update Artist ────────────────────────────────────────────────────────────
export async function updateArtist(id, updates) {
  const { data, error } = await supabase
    .from('artists')
    .update(updates)
    .eq('id', id)
    .select()
    .single()
  if (error) throw error
  return data
}

// ─── Delete Artist ────────────────────────────────────────────────────────────
export async function deleteArtist(id) {
  const { error } = await supabase.from('artists').delete().eq('id', id)
  if (error) throw error
}

// ─── Update Artist Availability ───────────────────────────────────────────────
export async function updateArtistAvailability(id, schedule) {
  return updateArtist(id, { schedule })
}

// ─── Append Gallery Image URL ─────────────────────────────────────────────────
export async function addGalleryImage(artistId, imageUrl) {
  const { data: artist } = await getArtistById(artistId)
  const updatedGallery = [...(artist.gallery_images || []), imageUrl]
  return updateArtist(artistId, { gallery_images: updatedGallery })
}

// ─── Remove Gallery Image URL ─────────────────────────────────────────────────
export async function removeGalleryImage(artistId, imageUrl) {
  const { data: artist } = await getArtistById(artistId)
  const updatedGallery = (artist.gallery_images || []).filter((url) => url !== imageUrl)
  return updateArtist(artistId, { gallery_images: updatedGallery })
}
