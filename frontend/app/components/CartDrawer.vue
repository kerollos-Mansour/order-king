<script setup lang="ts">
import type { CartItem } from '~/types'

const { items, totalItems, totalPrice, isOpen, removeItem, deleteItem, clearCart, closeCart } = useCart()
const router = useRouter()

function goToCheckout() {
  closeCart()
  router.push('/checkout')
}
</script>

<template>
  <!-- Backdrop -->
  <Transition
    enter-active-class="transition-opacity duration-300"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-200"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      class="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
      @click="closeCart"
    />
  </Transition>

  <!-- Drawer -->
  <Transition
    enter-active-class="transition-transform duration-300 ease-out"
    enter-from-class="translate-x-full"
    enter-to-class="translate-x-0"
    leave-active-class="transition-transform duration-200 ease-in"
    leave-from-class="translate-x-0"
    leave-to-class="translate-x-full"
  >
    <div
      v-if="isOpen"
      id="cart-drawer"
      class="fixed top-0 right-0 h-full w-full sm:w-[420px] bg-[#18181f] border-l border-[#373748] z-50 flex flex-col"
    >
      <!-- Header -->
      <div class="flex items-center justify-between px-6 py-4 border-b border-[#373748]">
        <div class="flex items-center gap-3">
          <h2 class="text-lg font-bold text-white">Your Cart</h2>
          <span v-if="totalItems > 0" class="badge-orange">{{ totalItems }} item{{ totalItems !== 1 ? 's' : '' }}</span>
        </div>
        <button
          id="close-cart-btn"
          class="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
          @click="closeCart"
          aria-label="Close cart"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Empty State -->
      <div v-if="items.length === 0" class="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
        <div class="w-20 h-20 rounded-2xl bg-[#242430] flex items-center justify-center">
          <svg class="w-10 h-10 text-gray-600" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
          </svg>
        </div>
        <p class="text-gray-400">Your cart is empty</p>
        <button class="btn-ghost text-sm" @click="closeCart">Browse Menu</button>
      </div>

      <!-- Items -->
      <div v-else class="flex-1 overflow-y-auto px-6 py-4 space-y-3">
        <TransitionGroup name="list">
          <div
            v-for="item in items"
            :key="item.menuItem.id"
            class="flex gap-3 p-3 rounded-xl bg-[#242430] border border-[#373748] group"
          >
            <!-- Image -->
            <img
              v-if="item.menuItem.imageUrl"
              :src="item.menuItem.imageUrl"
              :alt="item.menuItem.name"
              class="w-16 h-16 rounded-lg object-cover flex-shrink-0"
            />
            <div v-else class="w-16 h-16 rounded-lg bg-[#373748] flex items-center justify-center flex-shrink-0">
              <svg class="w-7 h-7 text-gray-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05z"/>
              </svg>
            </div>

            <!-- Info -->
            <div class="flex-1 min-w-0">
              <p class="text-sm font-semibold text-white truncate">{{ item.menuItem.name }}</p>
              <p class="text-sm text-orange-400 font-medium mt-0.5">
                €{{ (parseFloat(item.menuItem.price) * item.quantity).toFixed(2) }}
              </p>

              <!-- Quantity Controls -->
              <div class="flex items-center gap-2 mt-2">
                <button
                  :id="`qty-minus-${item.menuItem.id}`"
                  class="w-7 h-7 rounded-lg bg-[#373748] hover:bg-orange-500/20 hover:text-orange-400 text-gray-400 flex items-center justify-center transition-all text-lg leading-none"
                  @click="removeItem(item.menuItem.id)"
                >−</button>
                <span class="text-white font-semibold text-sm w-4 text-center">{{ item.quantity }}</span>
                <button
                  :id="`qty-plus-${item.menuItem.id}`"
                  class="w-7 h-7 rounded-lg bg-[#373748] hover:bg-orange-500/20 hover:text-orange-400 text-gray-400 flex items-center justify-center transition-all text-lg leading-none"
                  @click="removeItem"
                  @click.prevent="() => {}"
                >
                  <!-- plus -->
                </button>
              </div>
            </div>

            <!-- Delete -->
            <button
              class="self-start p-1.5 rounded-lg text-gray-600 hover:text-red-400 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
              @click="deleteItem(item.menuItem.id)"
              aria-label="Remove item"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
              </svg>
            </button>
          </div>
        </TransitionGroup>
      </div>

      <!-- Footer -->
      <div v-if="items.length > 0" class="px-6 py-4 border-t border-[#373748] space-y-4">
        <!-- Total -->
        <div class="flex items-center justify-between">
          <span class="text-gray-400">Total</span>
          <span class="text-xl font-bold text-white">€{{ totalPrice.toFixed(2) }}</span>
        </div>

        <button
          id="checkout-btn"
          class="btn-primary w-full py-3.5 text-base"
          @click="goToCheckout"
        >
          Proceed to Checkout
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
          </svg>
        </button>

        <button class="w-full text-center text-sm text-gray-500 hover:text-red-400 transition-colors" @click="clearCart">
          Clear cart
        </button>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.2s ease;
}
.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(12px);
}
</style>
