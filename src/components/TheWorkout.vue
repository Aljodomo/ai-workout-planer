<template>
  <div class="flex flex-col flex-1">
    <v-list class="flex-1">
      <template v-for="(part, partIdx) of workoutStore.workout.parts" :key="partIdx">
        <v-list-item v-if="part.type === 'circuit'">
          <div class="pa-4 flex flex-col gap-4" style="border: 1px solid lightgrey">
            <div>Circuit</div>
            <ExerciseCard v-for="(exercise, idx) of (part as Circuit).exercises" :key="exercise.name"
                          v-model="(workoutStore.workout.parts[partIdx] as Circuit).exercises[idx]"/>
          </div>
        </v-list-item>
        <v-list-item v-else>
          <ExerciseCard v-model="workoutStore.workout.parts[partIdx] as Exercise"/>
        </v-list-item>
      </template>
    </v-list>
    <div class="flex justify-center items-center !p-4 !pb-6">
      <v-btn rounded variant="elevated" size="large" color="green"
             @click="activityStore.initActivity(workoutStore.workout)">
        Start Workout
      </v-btn>
    </div>
  </div>
</template>
<script lang="ts" setup>
import ExerciseCard from "@/components/ExerciseCard.vue";
import {useWorkoutStore} from "@/stores/workout.ts";

const workoutStore = useWorkoutStore()
</script>
<style scoped>

.child-flex-1 > * {
  flex: 1 !important;
}

</style>