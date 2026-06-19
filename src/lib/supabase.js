import { createClient } from '@supabase/supabase-js'

const url  = import.meta.env.VITE_SUPABASE_URL
const key  = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null

export async function loadInventory() {
  if (!supabase) return JSON.parse(localStorage.getItem('sprite-inventory') || '[]')
  const { data, error } = await supabase.from('sprite_inventory').select('*')
  if (error) return JSON.parse(localStorage.getItem('sprite-inventory') || '[]')
  return data
}

export async function addToInventory(sprite) {
  const item = {
    id: sprite.id,
    name: sprite.name,
    type: sprite.type?.displayValue ?? sprite.type?.value ?? '',
    rarity: sprite.rarity?.displayValue ?? sprite.rarity?.value ?? '',
    icon_url: sprite.images?.icon ?? '',
  }
  if (!supabase) {
    const current = JSON.parse(localStorage.getItem('sprite-inventory') || '[]')
    if (!current.find(s => s.id === item.id)) {
      localStorage.setItem('sprite-inventory', JSON.stringify([...current, item]))
    }
    return item
  }
  const { data, error } = await supabase.from('sprite_inventory').upsert(item).select().single()
  if (error) throw error
  return data
}

export async function removeFromInventory(id) {
  if (!supabase) {
    const current = JSON.parse(localStorage.getItem('sprite-inventory') || '[]')
    localStorage.setItem('sprite-inventory', JSON.stringify(current.filter(s => s.id !== id)))
    return
  }
  const { error } = await supabase.from('sprite_inventory').delete().eq('id', id)
  if (error) throw error
}
