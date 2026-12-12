import { isSupabaseConfigured, supabase } from './supabase'

const STORAGE_KEY = 'fogon-y-lena-demo-orders'

function readLocalOrders() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

function writeLocalOrders(orders) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders))
  window.dispatchEvent(new CustomEvent('fogon-orders-changed', { detail: orders }))
}

export async function createOrder(order) {
  if (isSupabaseConfigured) {
    const { error } = await supabase.from('orders').insert({
      customer_name: order.customer_name,
      table_number: order.table_number,
      items: order.items,
      total: order.total,
      status: 'nuevo',
    })
    if (error) throw error
    return { demo: false }
  }

  const localOrder = {
    ...order,
    id: crypto.randomUUID(),
    status: 'nuevo',
    created_at: new Date().toISOString(),
    demo: true,
  }
  writeLocalOrders([localOrder, ...readLocalOrders()])
  return { demo: true }
}

export async function getOrders() {
  if (!isSupabaseConfigured) return readLocalOrders()
  const { data, error } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function updateOrderStatus(id, status) {
  if (!isSupabaseConfigured) {
    writeLocalOrders(readLocalOrders().map((order) => order.id === id ? { ...order, status } : order))
    return
  }
  const { error } = await supabase.from('orders').update({ status }).eq('id', id)
  if (error) throw error
}

export function subscribeToOrders(onChange) {
  if (!isSupabaseConfigured) {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY) onChange(readLocalOrders())
    }
    const handleLocal = (event) => onChange(event.detail)
    window.addEventListener('storage', handleStorage)
    window.addEventListener('fogon-orders-changed', handleLocal)
    return () => {
      window.removeEventListener('storage', handleStorage)
      window.removeEventListener('fogon-orders-changed', handleLocal)
    }
  }

  const channel = supabase
    .channel('restaurant-orders')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
    .subscribe()
  return () => { supabase.removeChannel(channel) }
}
