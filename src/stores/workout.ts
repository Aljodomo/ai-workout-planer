import {defineStore} from 'pinia'
import type {Workout} from "@/tools/workoutTool.ts";
import {ref} from "vue";

export const useWorkoutStore = defineStore('workout', () => {
    const workout = ref<Workout>()

    // const storeWorkoutJson = localStorage.getItem('workout')
    // if (storeWorkoutJson) {
    //     workout.value = JSON.parse(storeWorkoutJson) as SomeWorkout
    // }

    // watch(workout, () => {
    //     localStorage.setItem('workout', JSON.stringify(workout.value))
    // }, {
    //     deep: true,
    // })

    return {workout}
})
