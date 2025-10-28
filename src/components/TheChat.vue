<template>
  <v-list class="flex-1">
    <v-list-item v-for="message of messages" :key="message.id">
      <v-list-item-title>{{ message.getType() == "human" ? "You" : "AI Coach" }}</v-list-item-title>
      <p class="text-medium-emphasis">{{ message.text }}</p>
    </v-list-item>
  </v-list>
</template>

<script lang="ts" setup>
import {useChatStore} from "@/stores/chat.ts";

const {messages} = useChatStore();
</script>
<style scoped>
</style>