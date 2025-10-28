<template>
  <v-text-field v-model="input"
                hide-details="auto"
                variant="solo-filled"
                placeholder="Reply to Coach..."
                @keyup.enter="reply"
                class="!border-t-lg"
  >
  </v-text-field>
</template>

<script lang="ts" setup>
import {useChatStore} from "@/stores/chat.js";
import {ref} from "vue";

const chatStore = useChatStore()

const input = ref("");

function reply() {
  chatStore.chatWithAi(input.value.trim())
  input.value = "";
}
</script>

<style scoped>
</style>