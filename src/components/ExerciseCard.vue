<script setup lang="ts">
import type {ActivityExercise, ActivityRepsSet, ActivityTimeSet} from "@/stores/activity.ts";
import {computed, ref} from "vue";

const exercise = defineModel<ActivityExercise>({required: true});


function removeSet(index: number) {
  exercise.value.sets.splice(index, 1);
}

function addSet() {
  const lastSet = exercise.value.sets[exercise.value.sets.length - 1];
  exercise.value.sets.push(JSON.parse(JSON.stringify(lastSet)));
}

const showDetails = ref(false);

const someDone = computed(() => {
  return exercise.value.sets.some(set => set.done);
});

</script>

<template>
  <v-card variant="tonal" style="border: 1px solid" :style="{'border-color': exercise.done ? 'green':''}">
    <div class="bg-gray-600 pa-4 cursor-pointer" @click="showDetails = !showDetails">
      <div>{{exercise.name}}</div>
      <div>{{exercise.sets.length}} Set/s</div>
    </div>
    <v-expand-transition>
      <div v-if="showDetails" class="px-2 py-6">
        <v-table>
          <thead>
          <tr>
            <th></th>
            <th v-if="exercise.type === 'reps'">REPS</th>
            <th v-if="exercise.type === 'time'">TIME (s)</th>
            <th v-if="someDone">TIME SPEND (s)</th>
            <th></th>
          </tr>
          </thead>
          <tbody>
          <tr v-for="(set, index) in exercise.sets" :key="index">
            <td>{{ index + 1 }}</td>
            <td v-if="exercise.type === 'reps'">
              <v-text-field :disabled="set.done" hide-details="auto" variant="outlined"
                            v-model="(set as ActivityRepsSet).reps"></v-text-field>
            </td>
            <td v-if="exercise.type === 'time'">
              <v-text-field :disabled="set.done" hide-details="auto" variant="outlined"
                            v-model="(set as ActivityTimeSet).timeInS"></v-text-field>
            </td>
            <td v-if="someDone">
              <span v-if="set.done">{{ set.timeSpendInS }}</span>
            </td>
            <td>
              <v-btn :disabled="set.done" variant="text" @click="removeSet(index)">
                x
              </v-btn>
            </td>
          </tr>
          </tbody>
        </v-table>
        <div class="flex justify-between mt-4" v-if="!exercise.done">
          <v-btn variant="text" append-icon="mdi-plus" @click="addSet">ADD SET</v-btn>
          <v-btn variant="text" append-icon="mdi-plus">DELETE</v-btn>
        </div>
      </div>
    </v-expand-transition>
  </v-card>
</template>

<style scoped>

</style>