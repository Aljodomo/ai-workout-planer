<template>
  <v-card title="Activity Tracker" class="basis-1/3 d-flex flex-column">
    <v-card-text class="d-flex flex-column flex-1 overflow-scroll gap-8">
      <template v-if="activityStore.activity">
        <v-tabs v-model="tab" align-tabs="center">
          <v-tab :value="1">Live Session</v-tab>
          <v-tab :value="2">Exercises</v-tab>
        </v-tabs>
        <v-tabs-window v-model="tab" class="overflow-auto flex-1">
          <v-tabs-window-item :value="1" class="flex-1">
            <div v-if="activityStore.state === 'completed'"
                 class="text-3xl flex items-center justify-center h-full">
              <div>Workout finished! Good Job!</div>
            </div>
            <template v-else-if="activityStore.state === 'paused' || activityStore.state === 'active'">
              <div class="flex items-center justify-center py-8 flex-1" :class="getStateColorClass()"
                   style="color: var(--state-color)">
                <div
                    class="flex flex-col items-center justify-center rounded-full w-60 h-60 border-2 border-solid"
                    style="border-color: var(--state-color)">
                  <div class="text-lg font-extrabold">
                    <template v-if="activityStore.state === 'active'">ACTIVE</template>
                    <template v-if="activityStore.state === 'paused'">PAUSE</template>
                  </div>
                  <div class="text-5xl">
                    {{ activityStore.setTimer?.format("mm:ss") }}
                  </div>
                </div>
              </div>
              <v-card flat variant="outlined" class="d-flex flex-column">
                <v-card-title class="border-white border border-solid">{{
                    activityStore.currentExercise?.name
                  }}
                </v-card-title>
                <v-card-text class="d-flex flex-grow-1 items-stretch">
                  <div class="flex-shrink-1 flex-1 flex items-center justify-center">
                    <div>Set 1/{{ activityStore.currentExercise?.sets.length }}</div>
                  </div>
                  <v-divider vertical></v-divider>
                  <div v-if="activityStore.currentExercise?.type === 'reps'"
                       class="flex-shrink-1 flex-1 flex items-center justify-center">
                    <div>{{ (activityStore.currentSet as ActivityRepsSet).reps }} Reps</div>
                  </div>
                  <div v-if="activityStore.currentExercise?.type === 'time'"
                       class="flex-shrink-1 flex-1 flex items-center justify-center">
                    <div>{{ (activityStore.currentSet as ActivityTimeSet).timeInS }} Seconds</div>
                  </div>
                </v-card-text>
              </v-card>
            </template>
            <div v-else-if="activityStore.state === 'not_started'">Ready to get Started</div>
          </v-tabs-window-item>
          <v-tabs-window-item :value="2">
            <v-list>
              <template v-for="(part, partIdx) of activityStore.activity.parts"
                        :key="part.type + partIdx + part.done">
                <v-list-item v-if="part.type === 'circuit'">
                  <div class="pa-4 flex flex-col gap-4" style="border: 1px solid lightgrey">
                    <div>Circuit</div>
                    <SomeExerciseCard v-for="(exercise, idx) of (part as Circuit).exercises" :key="exercise.name"
                                      v-model="(activityStore.activity.parts[partIdx] as ActivityCircuit).exercises[idx]"/>
                  </div>
                </v-list-item>
                <v-list-item v-else>
                  <SomeExerciseCard v-model="activityStore.activity.parts[partIdx] as ActivityExercise"/>
                </v-list-item>
              </template>
            </v-list>
          </v-tabs-window-item>
        </v-tabs-window>
        <template v-if="activityStore.state === 'not_started'">
          <div class="flex-1"></div>
        </template>

      </template>
      <div v-else class="flex-1"></div>
    </v-card-text>
    <v-card-actions>
      <v-btn v-if="activityStore.activity && activityStore.state !== 'completed'" variant="outlined"
             size="large" class="flex-1 flex-shrink-1"
             @click="activityStore.next()">
        <template v-if="activityStore.state === 'not_started'">Start First Set</template>
        <template v-if="activityStore.state === 'active'">End Set</template>
        <template v-if="activityStore.state === 'paused'">Start Set</template>
      </v-btn>
    </v-card-actions>
  </v-card>
</template>

<script lang="ts" setup>
import {useActivityStore} from "@/stores/activity.ts";
import SomeExerciseCard from "@/components/ExerciseCard.vue";
import {ref} from "vue";

const activityStore = useActivityStore();


function getStateColorClass() {
  if (activityStore.state === "paused") {
    return "state-grey";
  } else if (activityStore.state === "active") {
    return "state-green";
  } else {
    return "";
  }
}

const tab = ref<any>(null)

</script>

<style scoped>

.child-flex-1 > * {
  flex: 1 !important;
}

.state-grey {
  --state-color: inherit;
}

.state-green {
  --state-color: var(--color-green-500);
}
</style>