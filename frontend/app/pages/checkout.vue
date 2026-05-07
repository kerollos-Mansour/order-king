<script setup lang="ts">
import type { PlaceOrderPayload } from '~/types'

useHead({ title: 'Checkout — OrderKing' })

const { items, totalPrice, restaurantId, clearCart } = useCart()
const { apiFetch } = useApi()
const user = useSupabaseUser()
const toast = useToast()
const router = useRouter()

// Redirect if cart is empty
watch(items, (val) => {
  if (val.length === 0 && !submitting.value) navigateTo('/')
}, { immediate: false })

onMounted(() => {
  if (items.value.length === 0) navigateTo('/')
})

const form = reactive({
  deliveryAddress: '',
  contactNumber: '',
  notes: '',
  paymentMethod: 'CASH_ON_DELIVERY' as 'CASH_ON_DELIVERY' | 'CREDIT_CARD',
})

const submitting = ref(false)
const errors = reactive<Record<string, string>>({})

function validate(): boolean {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!form.deliveryAddress.trim()) errors.deliveryAddress = 'Delivery address is required'
  if (!form.contactNumber.trim()) errors.contactNumber = 'Contact number is required'
  return Object.keys(errors).length === 0
}

async function placeOrder() {
  if (!validate()) return
  if (!user.value) {
    toast.error('Please sign in to place an order')
    navigateTo('/auth')
    return
  }

  submitting.value = true
  try {
    const payload: PlaceOrderPayload = {
      restaurantId: restaurantId.value!,
      items: items.value.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity })),
      deliveryAddress: form.deliveryAddress.trim(),
      contactNumber: form.contactNumber.trim(),
      notes: form.notes.trim() || undefined,
      paymentMethod: form.paymentMethod,
    }

    const order = await apiFetch<{ id: string }>('/orders', {
      method: 'POST',
      body: payload,
    })

    clearCart()
    navigateTo(`/orders/${order.id}/confirmation`)
  } catch (err: any) {
    const msg = err?.data?.message ?? 'Failed to place order. Please try again.'
    toast.error(Array.isArray(msg) ? msg.join(', ') : msg)
  } finally {
    submitting.value = false
  }
}

const deliveryFee = 1.99
const total = computed(() => totalPrice.value + deliveryFee)
</script>

<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in">
    <!-- Header -->
    <div class="mb-8">
      <NuxtLink to="/" class="inline-flex items-center gap-2 text-gray-500 hover:text-white text-sm mb-4 transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Back to menu
      </NuxtLink>
      <h1 class="text-3xl font-black text-white">Checkout</h1>
      <p class="text-gray-400 mt-1">Review your order and complete delivery details.</p>
    </div>

    <div class="grid lg:grid-cols-5 gap-8">
      <!-- Left — Form -->
      <div class="lg:col-span-3 space-y-6">
        <!-- Auth Warning -->
        <div v-if="!user" class="flex items-start gap-3 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20 text-orange-300 text-sm">
          <svg class="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
          </svg>
          <span>You need to <NuxtLink to="/auth" class="underline font-semibold">sign in</NuxtLink> before placing an order.</span>
        </div>

        <!-- Delivery Details -->
        <div class="card p-6 space-y-5">
          <h2 class="section-title text-lg">Delivery Details</h2>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1.5" for="delivery-address">Delivery Address *</label>
            <textarea
              id="delivery-address"
              v-model="form.deliveryAddress"
              rows="2"
              placeholder="e.g. Kärntner Straße 12, 1010 Vienna, Austria"
              class="input resize-none"
              :class="errors.deliveryAddress ? 'border-red-500/60 focus:ring-red-500/40' : ''"
            />
            <p v-if="errors.deliveryAddress" class="text-red-400 text-xs mt-1">{{ errors.deliveryAddress }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1.5" for="contact-number">Contact Number *</label>
            <input
              id="contact-number"
              v-model="form.contactNumber"
              type="tel"
              placeholder="+43 123 456 789"
              class="input"
              :class="errors.contactNumber ? 'border-red-500/60 focus:ring-red-500/40' : ''"
            />
            <p v-if="errors.contactNumber" class="text-red-400 text-xs mt-1">{{ errors.contactNumber }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1.5" for="notes">Special Instructions <span class="text-gray-600">(optional)</span></label>
            <textarea
              id="notes"
              v-model="form.notes"
              rows="2"
              placeholder="No onions, extra sauce, ring the bell…"
              class="input resize-none"
            />
          </div>
        </div>

        <!-- Payment Method -->
        <div class="card p-6 space-y-4">
          <h2 class="section-title text-lg">Payment Method</h2>
          <div class="grid grid-cols-2 gap-3">
            <label
              for="pay-cod"
              class="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border cursor-pointer transition-all"
              :class="form.paymentMethod === 'CASH_ON_DELIVERY'
                ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                : 'border-[#373748] bg-[#242430] text-gray-400 hover:border-orange-500/40'"
            >
              <input id="pay-cod" type="radio" v-model="form.paymentMethod" value="CASH_ON_DELIVERY" class="sr-only" />
              <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 18.75a60.07 60.07 0 0 1 15.797 2.101c.727.198 1.453-.342 1.453-1.096V18.75M3.75 4.5v.75A.75.75 0 0 1 3 6h-.75m0 0v-.375c0-.621.504-1.125 1.125-1.125H20.25M2.25 6v9m18-10.5v.75c0 .414.336.75.75.75h.75m-1.5-1.5h.375c.621 0 1.125.504 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-.375m1.5-1.5H21a.75.75 0 0 0-.75.75v.75m0 0H3.75m0 0h-.375a1.125 1.125 0 0 1-1.125-1.125V15m1.5 1.5v-.75A.75.75 0 0 0 3 15h-.75" />
              </svg>
              <span class="text-sm font-semibold">Cash on Delivery</span>
            </label>

            <label
              for="pay-card"
              class="flex flex-col items-center justify-center gap-2 p-4 rounded-xl border cursor-pointer transition-all"
              :class="form.paymentMethod === 'CREDIT_CARD'
                ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                : 'border-[#373748] bg-[#242430] text-gray-400 hover:border-orange-500/40'"
            >
              <input id="pay-card" type="radio" v-model="form.paymentMethod" value="CREDIT_CARD" class="sr-only" />
              <svg class="w-7 h-7" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
              </svg>
              <span class="text-sm font-semibold">Credit Card</span>
            </label>
          </div>
          <p class="text-xs text-gray-600">* Payment is simulated — no real charge is made.</p>
        </div>
      </div>

      <!-- Right — Order Summary -->
      <div class="lg:col-span-2">
        <div class="card p-6 space-y-5 sticky top-24">
          <h2 class="section-title text-lg">Order Summary</h2>

          <!-- Items -->
          <div class="space-y-3 max-h-64 overflow-y-auto pr-1">
            <div
              v-for="item in items"
              :key="item.menuItem.id"
              class="flex items-center gap-3"
            >
              <img
                v-if="item.menuItem.imageUrl"
                :src="item.menuItem.imageUrl"
                :alt="item.menuItem.name"
                class="w-12 h-12 rounded-lg object-cover flex-shrink-0"
              />
              <div v-else class="w-12 h-12 rounded-lg bg-[#242430] flex-shrink-0" />
              <div class="flex-1 min-w-0">
                <p class="text-sm font-medium text-white truncate">{{ item.menuItem.name }}</p>
                <p class="text-xs text-gray-500">× {{ item.quantity }}</p>
              </div>
              <span class="text-sm font-semibold text-white flex-shrink-0">
                €{{ (parseFloat(item.menuItem.price) * item.quantity).toFixed(2) }}
              </span>
            </div>
          </div>

          <!-- Totals -->
          <div class="border-t border-[#373748] pt-4 space-y-2">
            <div class="flex justify-between text-sm text-gray-400">
              <span>Subtotal</span><span>€{{ totalPrice.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between text-sm text-gray-400">
              <span>Delivery fee</span><span>€{{ deliveryFee.toFixed(2) }}</span>
            </div>
            <div class="flex justify-between text-white font-bold text-lg pt-2 border-t border-[#373748]">
              <span>Total</span><span>€{{ total.toFixed(2) }}</span>
            </div>
          </div>

          <!-- Place Order -->
          <button
            id="place-order-btn"
            class="btn-primary w-full py-4 text-base"
            :disabled="submitting || items.length === 0"
            @click="placeOrder"
          >
            <svg v-if="submitting" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            <span>{{ submitting ? 'Placing Order…' : 'Place Order' }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
