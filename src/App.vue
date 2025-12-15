<template>
  <div class="app-root">
    <header class="topbar">
      <h1>DevBoard</h1>
      <nav class="nav">
        <router-link to="/projects">Projects</router-link>
        <router-link to="/board">Board</router-link>
        <router-link to="/tasks">Tasks</router-link>
        <router-link to="/users">Users</router-link>
        <a href="/docs/test-plan.md" target="_blank" rel="noopener">Docs</a>
      </nav>
    </header>

    <main class="content">
      <router-view />
    </main>
  </div>
</template>

<script setup lang="ts">
</script>

<style>
.topbar{display:flex;align-items:center;justify-content:space-between;padding:16px 24px;background:#0f172a;color:#fff}
.topbar h1{margin:0;font-size:20px}
.nav{display:flex;gap:16px}
.nav a{color:inherit;text-decoration:none;padding:6px 10px;border-radius:4px}
.nav a.router-link-active{background:rgba(255,255,255,0.08)}
.content{padding:24px}
body{font-family:Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial}
</style>
