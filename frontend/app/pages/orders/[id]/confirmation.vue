<script setup lang="ts">
import type { Order, OrderStatus } from '~/types'

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()

useHead({ title: 'Order Confirmed — OrderKing' })

const { data: order, pending, error, refresh } = await useAsyncData<Order>(
  `order-status-${id}`,
  () => apiFetch(`/orders/${id}/status`),
)

// ── Supabase Realtime polling (bonus feature) ─────────────────────────────────
// Poll every 8 s to simulate real-time status updates
let pollTimer: ReturnType<typeof setInterval> | null = null
onMounted(() => {
  pollTimer = setInterval(() => {
    if (order.value?.status !== 'DELIVERED' && order.value?.status !== 'CANCELLED') {
      refresh()
    } else {
      clearInterval(pollTimer!)
    }
  }, 8000)
})
onUnmounted(() => { if (pollTimer) clearInterval(pollTimer) })

const steps: { status: OrderStatus; label: string; icon: string }[] = [
  { status: 'PENDING',          label: 'Order Placed',   icon: '🧾' },
  { status: 'CONFIRMED',        label: 'Confirmed',       icon: '✅' },
  { status: 'PREPARING',        label: 'Preparing',       icon: '👨‍🍳' },
  { status: 'OUT_FOR_DELIVERY', label: 'On the Way',      icon: '🛵' },
  { status: 'DELIVERED',        label: 'Delivered',       icon: '🎉' },
]

const statusOrder: OrderStatus[] = [
  'PENDING', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED',
]

function stepIndex(status: OrderStatus) {
  return statusOrder.indexOf(status)
}

const currentIndex = computed(() =>
  order.value ? stepIndex(order.value.status) : 0,
)

const statusBadgeClass = computed(() => {
  switch (order.value?.status) {
    case 'PENDING':          return 'badge-yellow'
    case 'CONFIRMED':        return 'badge-blue'
    case 'PREPARING':        return 'badge-orange'
    case 'OUT_FOR_DELIVERY': return 'badge-orange'
    case 'DELIVERED':        return 'badge-green'
    case 'CANCELLED':        return 'badge-red'
    default:                 return 'badge-gray'
  }
})
</script>

<template>
  <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in">
    <!-- Loading -->
    <div v-if="pending" class="space-y-6">
      <div class="skeleton h-32 w-full rounded-2xl" />
      <div class="skeleton h-48 w-full rounded-2xl" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="text-center py-20">
      <p class="text-red-400">Failed to load order details.</p>
      <NuxtLink to="/orders" class="btn-ghost mt-4 inline-flex">My Orders</NuxtLink>
    </div>

    <template v-else-if="order">
      <!-- Success Banner -->
      <div class="text-center mb-10">
        <div class="w-20 h-20 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-green-900/30">
          <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
          </svg>
        </div>
        <h1 class="text-3xl font-black text-white">Order Confirmed!</h1>
        <p class="text-gray-400 mt-2">
          Your order from <span class="text-white font-semibold">{{ order.restaurant?.name }}</span> is on its way.
        </p>
        <div class="flex items-center justify-center gap-3 mt-3">
          <span class="text-gray-500 text-sm font-mono">Order #{{ order.id.slice(0, 8).toUpperCase() }}</span>
          <span :class="statusBadgeClass">{{ order.status.replace(/_/g, ' ') }}</span>
        </div>
      </div>

      <!-- Progress Tracker -->
      <div v-if="order.status !== 'CANCELLED'" class="card p-6 mb-6">
        <div class="flex items-center gap-2 mb-6">
          <h2 class="font-bold text-white">Tracking Your Order</h2>
          <span class="text-xs text-gray-600 animate-pulse">● Live</span>
        </div>

        <div class="relative">
          <!-- Progress bar background -->
          <div class="absolute top-5 left-5 right-5 h-0.5 bg-[#373748]" />
          <!-- Progress bar fill -->
          <div
            class="absolute top-5 left-5 h-0.5 bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-700"
            :style="{ width: currentIndex === 0 ? '0%' : `${(currentIndex / (steps.length - 1)) * 100}%` }"
          />

          <!-- Steps -->
          <div class="relative flex justify-between">
            <div
              v-for="(step, i) in steps"
              :key="step.status"
              class="flex flex-col items-center gap-2"
            >
              <div
                class="w-10 h-10 rounded-full border-2 flex items-center justify-center text-lg transition-all duration-500 z-10"
                :class="
                  i < currentIndex  ? 'border-orange-500 bg-orange-500 text-white' :
                  i === currentIndex ? 'border-orange-500 bg-[#0f0f14] ring-4 ring-orange-500/20' :
                  'border-[#373748] bg-[#0f0f14] opacity-40'
                "
              >
                <span v-if="i < currentIndex">✓</span>
                <span v-else>{{ step.icon }}</span>
              </div>
              <span
                class="text-xs font-medium text-center max-w-[60px] leading-tight transition-colors"
                :class="i <= currentIndex ? 'text-white' : 'text-gray-600'"
              >{{ step.label }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Cancelled Banner -->
      <div v-else class="card p-6 mb-6 border-red-500/20 bg-red-950/20">
        <p class="text-red-400 font-semibold">This order was cancelled.</p>
      </div>

      <!-- Order Details -->
      <div class="grid sm:grid-cols-2 gap-4 mb-6">
        <!-- Items -->
        <div class="card p-5">
          <h3 class="font-semibold text-white mb-3 text-sm">Items Ordered</h3>
          <div class="space-y-2">
            <div v-for="item in order.items" :key="item.id" class="flex justify-between text-sm">
              <span class="text-gray-400">{{ item.menuItem?.name }} × {{ item.quantity }}</span>
              <span class="text-white font-medium">€{{ (parseFloat(item.priceAtPurchase) * item.quantity).toFixed(2) }}</span>
            </div>
          </div>
          <div class="border-t border-[#373748] mt-3 pt-3 flex justify-between font-bold text-white">
            <span>Total</span>
            <span>€{{ parseFloat(order.totalAmount).toFixed(2) }}</span>
          </div>
        </div>

        <!-- Delivery Info -->
        <div class="card p-5 space-y-4">
          <div>
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Delivery To</p>
            <p class="text-gray-300 text-sm">{{ order.deliveryAddress }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Contact</p>
            <p class="text-gray-300 text-sm">{{ order.contactNumber }}</p>
          </div>
          <div>
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Payment</p>
            <p class="text-gray-300 text-sm">{{ order.paymentMethod.replace(/_/g, ' ') }}</p>
          </div>
          <div v-if="order.notes">
            <p class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">Notes</p>
            <p class="text-gray-300 text-sm">{{ order.notes }}</p>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="flex flex-col sm:flex-row gap-3">
        <NuxtLink to="/" class="btn-primary flex-1 justify-center py-3.5">
          Order Again
        </NuxtLink>
        <NuxtLink to="/orders" class="btn-ghost flex-1 justify-center py-3.5">
          My Orders
        </NuxtLink>
      </div>
    </template>
  </div>
</template>
