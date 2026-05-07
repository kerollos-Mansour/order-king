<script setup lang="ts">
import type { Restaurant } from '~/types'

useHead({ title: 'OrderKing — Discover Restaurants' })

const { apiFetch } = useApi()

const { data: restaurants, pending, error } = await useAsyncData<Restaurant[]>(
  'restaurants',
  () => apiFetch('/restaurants'),
)

const search = ref('')
const selectedCuisine = ref('All')

const cuisines = computed(() => {
  if (!restaurants.value) return ['All']
  const types = [...new Set(restaurants.value.map((r) => r.cuisineType).filter(Boolean))] as string[]
  return ['All', ...types.sort()]
})

const filtered = computed(() => {
  if (!restaurants.value) return []
  return restaurants.value.filter((r) => {
    const matchSearch =
      r.name.toLowerCase().includes(search.value.toLowerCase()) ||
      (r.description ?? '').toLowerCase().includes(search.value.toLowerCase())
    const matchCuisine =
      selectedCuisine.value === 'All' || r.cuisineType === selectedCuisine.value
    return matchSearch && matchCuisine
  })
})
</script>

<template>
  <div class="animate-fade-in">
    <!-- Hero Section -->
    <section class="relative overflow-hidden bg-gradient-to-b from-[#0f0f14] via-[#12101a] to-[#0f0f14] pt-16 pb-20 px-4">
      <!-- Background glow -->
      <div class="absolute inset-0 overflow-hidden pointer-events-none">
        <div class="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] rounded-full bg-orange-600/10 blur-[100px]" />
      </div>

      <div class="relative max-w-4xl mx-auto text-center">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-orange-500/10 border border-orange-500/20 text-orange-400 text-sm font-medium mb-6">
          <span class="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
          Delivering to Vienna & beyond
        </div>
        <h1 class="text-5xl sm:text-6xl font-black text-white leading-tight mb-4">
          Great food,<br />
          <span class="text-gradient">delivered fast.</span>
        </h1>
        <p class="text-lg text-gray-400 max-w-xl mx-auto mb-10">
          Order from the best restaurants in your city. Fresh ingredients, real flavours, right at your door.
        </p>

        <!-- Search Bar -->
        <div class="relative max-w-lg mx-auto">
          <svg
            class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500"
            fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
          </svg>
          <input
            id="restaurant-search"
            v-model="search"
            type="text"
            placeholder="Search restaurants or cuisines…"
            class="input pl-12 pr-4 py-4 text-base"
          />
        </div>
      </div>
    </section>

    <!-- Restaurants Section -->
    <section class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20 -mt-4">
      <!-- Cuisine Filter Chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-hide mb-8">
        <button
          v-for="cuisine in cuisines"
          :key="cuisine"
          :id="`filter-${cuisine.toLowerCase()}`"
          class="flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200"
          :class="
            selectedCuisine === cuisine
              ? 'bg-orange-500 text-white shadow-lg shadow-orange-900/30'
              : 'bg-[#18181f] border border-[#373748] text-gray-400 hover:text-white hover:border-orange-500/40'
          "
          @click="selectedCuisine = cuisine"
        >{{ cuisine }}</button>
      </div>

      <!-- Loading Skeletons -->
      <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <div v-for="n in 8" :key="n" class="card">
          <div class="skeleton h-48 w-full" />
          <div class="p-4 space-y-2">
            <div class="skeleton h-5 w-3/4 rounded" />
            <div class="skeleton h-4 w-full rounded" />
            <div class="skeleton h-4 w-1/2 rounded" />
          </div>
        </div>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center py-20">
        <p class="text-red-400 text-lg">Failed to load restaurants. Is the backend running?</p>
        <p class="text-gray-500 text-sm mt-2">{{ error.message }}</p>
      </div>

      <!-- Restaurant Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <NuxtLink
          v-for="(restaurant, i) in filtered"
          :key="restaurant.id"
          :to="`/restaurants/${restaurant.id}`"
          :id="`restaurant-card-${restaurant.id}`"
          class="card group cursor-pointer animate-slide-up"
          :style="{ animationDelay: `${i * 60}ms` }"
        >
          <!-- Image -->
          <div class="relative h-48 overflow-hidden">
            <img
              v-if="restaurant.imageUrl"
              :src="restaurant.imageUrl"
              :alt="restaurant.name"
              class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div v-else class="w-full h-full bg-[#242430] flex items-center justify-center">
              <svg class="w-12 h-12 text-gray-700" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05z"/>
              </svg>
            </div>

            <!-- Status Badge -->
            <div class="absolute top-3 left-3">
              <span :class="restaurant.isOpen ? 'badge-green' : 'badge-red'">
                {{ restaurant.isOpen ? '● Open' : '● Closed' }}
              </span>
            </div>

            <!-- Cuisine Badge -->
            <div v-if="restaurant.cuisineType" class="absolute top-3 right-3">
              <span class="badge bg-black/60 text-gray-300 backdrop-blur-sm border border-white/10">
                {{ restaurant.cuisineType }}
              </span>
            </div>
          </div>

          <!-- Info -->
          <div class="p-4">
            <h2 class="font-bold text-white text-lg leading-tight group-hover:text-orange-400 transition-colors">
              {{ restaurant.name }}
            </h2>
            <p class="text-gray-500 text-sm mt-1 line-clamp-2 leading-relaxed">
              {{ restaurant.description }}
            </p>

            <div class="flex items-center justify-between mt-3 pt-3 border-t border-[#373748]">
              <div v-if="restaurant.rating" class="flex items-center gap-1.5">
                <svg class="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span class="text-sm font-semibold text-white">{{ restaurant.rating }}</span>
              </div>
              <span class="text-xs text-gray-600 truncate ml-auto">{{ restaurant.address }}</span>
            </div>
          </div>
        </NuxtLink>

        <!-- No Results -->
        <div v-if="filtered.length === 0 && !pending" class="col-span-full text-center py-16">
          <p class="text-gray-400 text-lg">No restaurants found for "{{ search }}"</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.scrollbar-hide::-webkit-scrollbar { display: none; }
.scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
.line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
