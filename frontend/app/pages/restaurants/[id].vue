<script setup lang="ts">
import type { Restaurant, MenuItem } from '~/types'

const route = useRoute()
const id = route.params.id as string
const { apiFetch } = useApi()
const { addItem } = useCart()
const toast = useToast()

const { data: restaurant, pending, error } = await useAsyncData<Restaurant>(
  `restaurant-${id}`,
  () => apiFetch(`/restaurants/${id}`),
)

useHead(() => ({
  title: restaurant.value ? `${restaurant.value.name} — OrderKing` : 'Restaurant — OrderKing',
}))

const selectedCategory = ref('All')

const categories = computed(() => {
  if (!restaurant.value?.menuItems) return ['All']
  const cats = [...new Set(restaurant.value.menuItems.map((m) => m.category))]
  return ['All', ...cats.sort()]
})

const filteredItems = computed(() => {
  if (!restaurant.value?.menuItems) return []
  if (selectedCategory.value === 'All') return restaurant.value.menuItems
  return restaurant.value.menuItems.filter((m) => m.category === selectedCategory.value)
})

// Track added item IDs for button animation
const addedItems = ref<Set<string>>(new Set())

function handleAdd(item: MenuItem) {
  addItem(item)
  toast.success(`${item.name} added to cart`)
  addedItems.value.add(item.id)
  setTimeout(() => addedItems.value.delete(item.id), 1200)
}
</script>

<template>
  <div class="animate-fade-in">
    <!-- Loading -->
    <div v-if="pending" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="skeleton h-72 w-full rounded-2xl mb-8" />
      <div class="skeleton h-8 w-64 rounded mb-3" />
      <div class="skeleton h-4 w-full rounded mb-2" />
      <div class="skeleton h-4 w-3/4 rounded" />
    </div>

    <!-- Error -->
    <div v-else-if="error" class="max-w-7xl mx-auto px-4 py-20 text-center">
      <p class="text-red-400 text-xl">Restaurant not found.</p>
      <NuxtLink to="/" class="btn-ghost mt-6 inline-flex">← Back to Restaurants</NuxtLink>
    </div>

    <template v-else-if="restaurant">
      <!-- Hero Banner -->
      <div class="relative h-64 sm:h-80 overflow-hidden">
        <img
          v-if="restaurant.imageUrl"
          :src="restaurant.imageUrl"
          :alt="restaurant.name"
          class="w-full h-full object-cover"
        />
        <div v-else class="w-full h-full bg-gradient-to-br from-[#18181f] to-[#242430]" />
        <!-- Overlay gradient -->
        <div class="absolute inset-0 bg-gradient-to-t from-[#0f0f14] via-[#0f0f14]/60 to-transparent" />

        <!-- Back button -->
        <NuxtLink
          to="/"
          class="absolute top-6 left-6 flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 backdrop-blur-sm border border-white/10 text-white text-sm hover:bg-black/60 transition-all"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
          </svg>
          Back
        </NuxtLink>

        <!-- Restaurant Info overlaid on banner -->
        <div class="absolute bottom-6 left-6 right-6">
          <div class="flex items-end justify-between">
            <div>
              <h1 class="text-3xl sm:text-4xl font-black text-white leading-tight">{{ restaurant.name }}</h1>
              <div class="flex items-center gap-3 mt-2 flex-wrap">
                <span v-if="restaurant.cuisineType" class="badge-orange">{{ restaurant.cuisineType }}</span>
                <span :class="restaurant.isOpen ? 'badge-green' : 'badge-red'">
                  {{ restaurant.isOpen ? '● Open Now' : '● Closed' }}
                </span>
                <span v-if="restaurant.rating" class="flex items-center gap-1 text-sm text-white">
                  <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                  </svg>
                  {{ restaurant.rating }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <!-- Description & Address -->
        <div class="grid md:grid-cols-3 gap-6 mb-10">
          <div class="md:col-span-2">
            <p v-if="restaurant.description" class="text-gray-400 leading-relaxed">{{ restaurant.description }}</p>
          </div>
          <div class="bg-[#18181f] border border-[#373748] rounded-xl p-4">
            <p class="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2">Address</p>
            <p class="text-gray-300 text-sm leading-relaxed">{{ restaurant.address }}</p>
          </div>
        </div>

        <!-- Category Tabs -->
        <div class="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide mb-8 border-b border-[#373748]">
          <button
            v-for="cat in categories"
            :key="cat"
            :id="`cat-tab-${cat.toLowerCase().replace(/\s/g, '-')}`"
            class="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all"
            :class="
              selectedCategory === cat
                ? 'bg-orange-500 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            "
            @click="selectedCategory = cat"
          >{{ cat }}</button>
        </div>

        <!-- Menu Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <div
            v-for="(item, i) in filteredItems"
            :key="item.id"
            :id="`menu-item-${item.id}`"
            class="card flex flex-col animate-slide-up"
            :style="{ animationDelay: `${i * 50}ms` }"
          >
            <!-- Image -->
            <div class="relative h-44 overflow-hidden">
              <img
                v-if="item.imageUrl"
                :src="item.imageUrl"
                :alt="item.name"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div v-else class="w-full h-full bg-[#242430] flex items-center justify-center">
                <svg class="w-10 h-10 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05z"/>
                </svg>
              </div>
              <span class="absolute top-2 right-2 badge-orange text-xs">{{ item.category }}</span>
            </div>

            <!-- Content -->
            <div class="p-4 flex flex-col flex-1">
              <h3 class="font-bold text-white text-base leading-snug">{{ item.name }}</h3>
              <p v-if="item.description" class="text-gray-500 text-sm mt-1 line-clamp-2 flex-1 leading-relaxed">
                {{ item.description }}
              </p>

              <div class="flex items-center justify-between mt-4 pt-3 border-t border-[#373748]">
                <span class="text-xl font-bold text-white">€{{ parseFloat(item.price).toFixed(2) }}</span>
                <button
                  :id="`add-to-cart-${item.id}`"
                  class="btn-primary py-2 px-4 text-sm transition-all"
                  :class="addedItems.has(item.id) ? 'from-green-600 to-green-500 scale-95' : ''"
                  :disabled="!item.isAvailable"
                  @click="handleAdd(item)"
                >
                  <template v-if="addedItems.has(item.id)">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                    Added!
                  </template>
                  <template v-else-if="!item.isAvailable">Unavailable</template>
                  <template v-else>
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Add
                  </template>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
