<script setup lang="ts">
const { totalItems, openCart } = useCart()
const supabase = useSupabaseClient()
const user = useSupabaseUser()

const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)

onMounted(() => {
  window.addEventListener('scroll', () => {
    isScrolled.value = window.scrollY > 10
  })
})

async function signOut() {
  await supabase.auth.signOut()
  navigateTo('/')
}
</script>

<template>
  <header
    class="page-header"
    :class="isScrolled ? 'shadow-xl shadow-black/30' : ''"
  >
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <NuxtLink to="/" class="flex items-center gap-2.5 group">
          <div
            class="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center shadow-lg shadow-orange-900/40 group-hover:scale-105 transition-transform"
          >
            <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05zM1 21.99V21h15.03v.99c0 .55-.45 1-1.01 1H2.01c-.56 0-1.01-.45-1.01-1zm15.03-7c0-8.07-15.03-8.07-15.03 0h15.03zM1.02 17h15v2h-15z"/>
            </svg>
          </div>
          <span class="text-xl font-bold text-white">
            Order<span class="text-gradient">King</span>
          </span>
        </NuxtLink>

        <!-- Desktop Nav -->
        <nav class="hidden md:flex items-center gap-1">
          <NuxtLink
            to="/"
            class="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            active-class="text-white bg-white/5"
          >
            Restaurants
          </NuxtLink>
          <NuxtLink
            v-if="user"
            to="/orders"
            class="px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all"
            active-class="text-white bg-white/5"
          >
            My Orders
          </NuxtLink>
        </nav>

        <!-- Right Actions -->
        <div class="flex items-center gap-2">
          <!-- Cart Button -->
          <button
            id="open-cart-btn"
            class="relative p-2.5 rounded-xl text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            @click="openCart"
            aria-label="Open cart"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 0 0-16.536-1.84M7.5 14.25 5.106 5.272M6 20.25a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Zm12.75 0a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
            </svg>
            <span
              v-if="totalItems > 0"
              class="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-orange-500 text-white text-xs font-bold flex items-center justify-center animate-bounce"
            >{{ totalItems }}</span>
          </button>

          <!-- Auth -->
          <template v-if="user">
            <button
              id="sign-out-btn"
              class="btn-ghost text-sm py-2 px-4 hidden sm:inline-flex"
              @click="signOut"
            >
              Sign Out
            </button>
          </template>
          <template v-else>
            <NuxtLink to="/auth" class="btn-primary text-sm py-2 px-4 hidden sm:inline-flex">
              Sign In
            </NuxtLink>
          </template>

          <!-- Mobile menu toggle -->
          <button
            class="md:hidden p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
            aria-label="Toggle menu"
          >
            <svg v-if="!isMobileMenuOpen" class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            </svg>
            <svg v-else class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Mobile Menu -->
      <Transition
        enter-active-class="transition-all duration-200"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition-all duration-150"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div v-if="isMobileMenuOpen" class="md:hidden pb-4 space-y-1">
          <NuxtLink
            to="/"
            class="block px-4 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            @click="isMobileMenuOpen = false"
          >Restaurants</NuxtLink>
          <NuxtLink
            v-if="user"
            to="/orders"
            class="block px-4 py-2.5 rounded-lg text-sm text-gray-300 hover:text-white hover:bg-white/5 transition-all"
            @click="isMobileMenuOpen = false"
          >My Orders</NuxtLink>
          <template v-if="user">
            <button class="block w-full text-left px-4 py-2.5 rounded-lg text-sm text-red-400 hover:bg-white/5 transition-all" @click="signOut">
              Sign Out
            </button>
          </template>
          <template v-else>
            <NuxtLink
              to="/auth"
              class="block px-4 py-2.5 rounded-lg text-sm text-orange-400 font-semibold hover:bg-white/5 transition-all"
              @click="isMobileMenuOpen = false"
            >Sign In</NuxtLink>
          </template>
        </div>
      </Transition>
    </div>
  </header>
</template>
