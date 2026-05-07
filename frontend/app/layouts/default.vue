<template>
  <div class="min-h-screen bg-surface">
    <AppNavbar />
    <main>
      <slot />
    </main>
    <CartDrawer />
    <AppToast />
  </div>
</template>
