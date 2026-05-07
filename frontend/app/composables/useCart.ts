/**
 * useCart — reactive cart state management composable.
 *
 * Cart is persisted to localStorage so it survives page refreshes.
 * All items must belong to the same restaurant (enforced on add).
 */
import type { CartItem, MenuItem } from '~/types'

const _items = ref<CartItem[]>([])
const _restaurantId = ref<string | null>(null)
const _isOpen = ref(false)

// Persist / restore from localStorage
function persist() {
  if (process.client) {
    localStorage.setItem(
      'ok_cart',
      JSON.stringify({ items: _items.value, restaurantId: _restaurantId.value }),
    )
  }
}

function restore() {
  if (process.client) {
    try {
      const raw = localStorage.getItem('ok_cart')
      if (raw) {
        const parsed = JSON.parse(raw)
        _items.value = parsed.items ?? []
        _restaurantId.value = parsed.restaurantId ?? null
      }
    } catch {
      // ignore
    }
  }
}

export function useCart() {
  // Restore once on first use
  if (process.client && _items.value.length === 0) {
    restore()
  }

  const items = computed(() => _items.value)
  const restaurantId = computed(() => _restaurantId.value)
  const isOpen = computed(() => _isOpen.value)

  const totalItems = computed(() =>
    _items.value.reduce((sum, i) => sum + i.quantity, 0),
  )

  const totalPrice = computed(() =>
    _items.value.reduce(
      (sum, i) => sum + parseFloat(i.menuItem.price) * i.quantity,
      0,
    ),
  )

  /**
   * Add a menu item to the cart.
   * If the item belongs to a different restaurant, the cart is cleared first.
   */
  function addItem(menuItem: MenuItem) {
    // Different restaurant → clear cart
    if (_restaurantId.value && _restaurantId.value !== menuItem.restaurantId) {
      _items.value = []
    }
    _restaurantId.value = menuItem.restaurantId

    const existing = _items.value.find((i) => i.menuItem.id === menuItem.id)
    if (existing) {
      // Optimistic update — mutate directly for instant UI feedback
      existing.quantity++
    } else {
      _items.value.push({ menuItem, quantity: 1 })
    }
    persist()
  }

  function removeItem(menuItemId: string) {
    const idx = _items.value.findIndex((i) => i.menuItem.id === menuItemId)
    if (idx === -1) return
    if (_items.value[idx].quantity > 1) {
      _items.value[idx].quantity--
    } else {
      _items.value.splice(idx, 1)
    }
    if (_items.value.length === 0) _restaurantId.value = null
    persist()
  }

  function deleteItem(menuItemId: string) {
    _items.value = _items.value.filter((i) => i.menuItem.id !== menuItemId)
    if (_items.value.length === 0) _restaurantId.value = null
    persist()
  }

  function clearCart() {
    _items.value = []
    _restaurantId.value = null
    persist()
  }

  function openCart() {
    _isOpen.value = true
  }

  function closeCart() {
    _isOpen.value = false
  }

  function toggleCart() {
    _isOpen.value = !_isOpen.value
  }

  return {
    items,
    restaurantId,
    isOpen,
    totalItems,
    totalPrice,
    addItem,
    removeItem,
    deleteItem,
    clearCart,
    openCart,
    closeCart,
    toggleCart,
  }
}
