<script setup lang="ts">
useHead({ title: 'Sign In — OrderKing' })

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const toast = useToast()

// Redirect if already logged in
watchEffect(() => {
  if (user.value) navigateTo('/')
})

const isLogin = ref(true)
const loading = ref(false)

const form = reactive({
  email: '',
  password: '',
})

const errors = reactive<Record<string, string>>({})

function validate() {
  Object.keys(errors).forEach((k) => delete errors[k])
  if (!form.email.trim()) errors.email = 'Email is required'
  else if (!/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Enter a valid email'
  if (!form.password) errors.password = 'Password is required'
  else if (form.password.length < 6) errors.password = 'Password must be at least 6 characters'
  return Object.keys(errors).length === 0
}

async function submit() {
  if (!validate()) return
  loading.value = true
  try {
    if (isLogin.value) {
      const { error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })
      if (error) throw error
      toast.success('Welcome back!')
      navigateTo('/')
    } else {
      const { error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      })
      if (error) throw error
      toast.success('Account created! Check your email to confirm.')
      isLogin.value = true
    }
  } catch (err: any) {
    toast.error(err.message ?? 'Authentication failed')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
    <!-- Background glow -->
    <div class="absolute inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[300px] rounded-full bg-orange-600/8 blur-[120px]" />
    </div>

    <div class="relative w-full max-w-md animate-slide-up">
      <!-- Card -->
      <div class="card p-8">
        <!-- Logo -->
        <div class="text-center mb-8">
          <div class="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-orange-900/40">
            <svg class="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
              <path d="M18.06 22.99h1.66c.84 0 1.53-.64 1.63-1.46L23 5.05h-5V1h-1.97v4.05h-4.97l.3 2.34c1.71.47 3.31 1.32 4.27 2.26 1.44 1.42 2.43 2.89 2.43 5.29v8.05zM1 21.99V21h15.03v.99c0 .55-.45 1-1.01 1H2.01c-.56 0-1.01-.45-1.01-1zm15.03-7c0-8.07-15.03-8.07-15.03 0h15.03zM1.02 17h15v2h-15z"/>
            </svg>
          </div>
          <h1 class="text-2xl font-black text-white">
            {{ isLogin ? 'Welcome back' : 'Create account' }}
          </h1>
          <p class="text-gray-400 text-sm mt-1">
            {{ isLogin ? 'Sign in to place your order' : 'Join OrderKing today' }}
          </p>
        </div>

        <!-- Tab Toggle -->
        <div class="flex bg-[#242430] rounded-xl p-1 mb-6">
          <button
            id="tab-login"
            class="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
            :class="isLogin ? 'bg-orange-500 text-white shadow' : 'text-gray-400 hover:text-white'"
            @click="isLogin = true"
          >Sign In</button>
          <button
            id="tab-register"
            class="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all"
            :class="!isLogin ? 'bg-orange-500 text-white shadow' : 'text-gray-400 hover:text-white'"
            @click="isLogin = false"
          >Create Account</button>
        </div>

        <!-- Form -->
        <form class="space-y-4" @submit.prevent="submit">
          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1.5" for="auth-email">Email</label>
            <input
              id="auth-email"
              v-model="form.email"
              type="email"
              placeholder="you@example.com"
              autocomplete="email"
              class="input"
              :class="errors.email ? 'border-red-500/60' : ''"
            />
            <p v-if="errors.email" class="text-red-400 text-xs mt-1">{{ errors.email }}</p>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-400 mb-1.5" for="auth-password">Password</label>
            <input
              id="auth-password"
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              autocomplete="current-password"
              class="input"
              :class="errors.password ? 'border-red-500/60' : ''"
            />
            <p v-if="errors.password" class="text-red-400 text-xs mt-1">{{ errors.password }}</p>
          </div>

          <button
            id="auth-submit-btn"
            type="submit"
            class="btn-primary w-full py-3.5 text-base mt-2"
            :disabled="loading"
          >
            <svg v-if="loading" class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"/>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            {{ loading ? 'Please wait…' : (isLogin ? 'Sign In' : 'Create Account') }}
          </button>
        </form>

        <!-- Footer -->
        <p class="text-center text-sm text-gray-500 mt-6">
          {{ isLogin ? "Don't have an account?" : 'Already have an account?' }}
          <button
            class="text-orange-400 hover:text-orange-300 font-semibold ml-1 transition-colors"
            @click="isLogin = !isLogin"
          >{{ isLogin ? 'Sign up' : 'Sign in' }}</button>
        </p>
      </div>

      <p class="text-center text-xs text-gray-600 mt-4">
        Protected by Supabase Auth · Powered by OrderKing
      </p>
    </div>
  </div>
</template>
