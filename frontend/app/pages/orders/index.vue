<script setup lang="ts">
import type { Order } from '~/types'

useHead({ title: 'My Orders — OrderKing' })

const { apiFetch } = useApi()
const user = useSupabaseUser()

// Redirect guests to auth
onMounted(() => {
  if (!user.value) navigateTo('/auth')
})

const { data: orders, pending, error, refresh } = await useAsyncData<Order[]>(
  'my-orders',
  () => apiFetch('/orders'),
)

const statusBadge = (status: string) => {
  const map: Record<string, string> = {
    PENDING: 'badge-yellow',
    CONFIRMED: 'badge-blue',
    PREPARING: 'badge-orange',
    OUT_FOR_DELIVERY: 'badge-orange',
    DELIVERED: 'badge-green',
    CANCELLED: 'badge-red',
  }
  return map[status] ?? 'badge-gray'
}

const statusLabel = (status: string) => status.replace(/_/g, ' ')

function formatDate(iso: string) {
  return new Intl.DateTimeFormat('en-AT', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}
</script>

<template>
  <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
    <div class="flex items-center justify-between mb-8">
      <div>
        <h1 class="text-3xl font-black text-white">My Orders</h1>
        <p class="text-gray-400 mt-1">Track and review your past orders.</p>
      </div>
      <button
        id="refresh-orders-btn"
        class="btn-ghost text-sm py-2 px-4"
        @click="refresh()"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" />
        </svg>
        Refresh
      </button>
    </div>

    <!-- Loading Skeleton -->
    <div v-if="pending" class="space-y-4">
      <div v-for="n in 4" :key="n" class="card p-5">
        <div class="flex justify-between mb-3">
          <div class="skeleton h-5 w-40 rounded" />
          <div class="skeleton h-5 w-20 rounded-full" />
        </div>
        <div class="skeleton h-4 w-64 rounded mt-2" />
        <div class="skeleton h-4 w-32 rounded mt-2" />
      </div>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="text-center py-16">
      <p class="text-red-400">Failed to load orders. Please try again.</p>
    </div>

    <!-- Empty -->
    <div v-else-if="!orders || orders.length === 0" class="text-center py-20">
      <div class="w-20 h-20 rounded-2xl bg-[#18181f] flex items-center justify-center mx-auto mb-4">
        <svg class="w-10 h-10 text-gray-700" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
        </svg>
      </div>
      <p class="text-gray-400 text-lg">No orders yet</p>
      <NuxtLink to="/" class="btn-primary mt-6 inline-flex">Browse Restaurants</NuxtLink>
    </div>

    <!-- Orders List -->
    <div v-else class="space-y-4">
      <NuxtLink
        v-for="(order, i) in orders"
        :key="order.id"
        :to="`/orders/${order.id}/confirmation`"
        :id="`order-card-${order.id}`"
        class="card block p-5 hover:border-orange-500/30 transition-all animate-slide-up cursor-pointer"
        :style="{ animationDelay: `${i * 60}ms` }"
      >
        <div class="flex items-start justify-between gap-4 mb-3">
          <div>
            <p class="font-bold text-white">{{ order.restaurant?.name ?? 'Restaurant' }}</p>
            <p class="text-xs text-gray-600 font-mono mt-0.5">
              #{{ order.id.slice(0, 8).toUpperCase() }} · {{ formatDate(order.createdAt) }}
            </p>
          </div>
          <span :class="statusBadge(order.status)" class="flex-shrink-0">
            {{ statusLabel(order.status) }}
          </span>
        </div>

        <div class="flex items-center justify-between pt-3 border-t border-[#373748]">
          <p class="text-sm text-gray-400">
            {{ order.items?.length ?? 0 }} item{{ (order.items?.length ?? 0) !== 1 ? 's' : '' }}
          </p>
          <p class="font-bold text-white">€{{ parseFloat(order.totalAmount).toFixed(2) }}</p>
        </div>
      </NuxtLink>
    </div>
  </div>
</template>
