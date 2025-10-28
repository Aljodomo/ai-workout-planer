

<template>
  <v-theme-provider theme="dark">
    <v-app>
      <v-app-bar location="top">
        <TheAiChatInput />
      </v-app-bar>
      <v-main class="d-flex flex-col overscroll-none" style="overscroll-behavior: none !important;">
        <router-view></router-view>
      </v-main>
      <v-bottom-navigation>
        <v-btn
          v-for="(route, index) in $router.options.routes"
          :key="index"
          :to="route.path"
          variant="text"
          class="flex-1"
        >
          {{ route.name }}
        </v-btn>
      </v-bottom-navigation>
    </v-app>
  </v-theme-provider>
</template>

<script setup lang="ts">
import TheAiChatInput from "@/components/TheAiChatInput.vue";
</script>

<style scoped>
</style>
