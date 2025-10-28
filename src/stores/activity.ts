import {defineStore} from 'pinia'
import type {Workout} from "@/tools/workoutTool.ts";
import {computed, reactive, ref} from "vue";
import dayjs from "dayjs";

export interface Activity {
    done?: boolean,
    parts: ActivityPart[]
}

export interface ActivityPart {
    done?: boolean,
    type: "time" | "reps" | "circuit";
}

export interface ActivityCircuit extends ActivityPart {
    type: "circuit";
    exercises: ActivityExercise[];
}

export interface ActivityExercise extends ActivityPart{
    name: string;
    type: "reps" | "time";
    sets: ActivitySet[]
}

export interface ActivityRepsExercise extends ActivityExercise {
    type: "reps";
    sets: ActivityRepsSet[]
}

export interface ActivityTimeExercise extends ActivityExercise {
    type: "time";
    sets: ActivityTimeSet[]
}

export interface ActivitySet {
    done?: boolean,
    timeSpendInS?: number,
    pausedAfterInS?: number,
}

export interface ActivityRepsSet extends ActivitySet {
    reps: number,
}

export interface ActivityTimeSet extends ActivitySet {
    timeInS: number,
}

export const useActivityStore = defineStore('activities', () => {
    const activity = ref<Activity>()

    const currentCircuit = ref<ActivityCircuit>();
    const currentExercise = ref<ActivityExercise>();
    const currentSet = ref<ActivitySet>();

    const times = reactive<{
        activityStartedAt?: dayjs.Dayjs,
        currentSetStartedAt?: dayjs.Dayjs,
        activePartOfCurrentSetEndedAt?: dayjs.Dayjs
    }>({})

    function startNextSet() {
        if (!activity.value) return

        // If not the first set of the activity, calc paused time
        if (currentSet.value) {
            // Is not the first set of the activity
            currentSet.value.pausedAfterInS = dayjs().diff(times.activePartOfCurrentSetEndedAt, 'second');
        } else {
            // first set of the activity
            times.activityStartedAt = dayjs();
        }

        let foundSet = false
        for (let partIdx = 0; !foundSet && partIdx < activity.value.parts.length; partIdx++) {
            const part = activity.value.parts[partIdx]
            if (part.type === "circuit") {
                const circuit = part as ActivityCircuit;
                let maxNumberOfSets = Math.max(...circuit.exercises.map(it => it.sets.length));
                for (let setIdx = 0; !foundSet && setIdx < maxNumberOfSets; setIdx++) {
                    for (let exerciseIdx = 0; !foundSet && exerciseIdx < circuit.exercises.length; exerciseIdx++) {
                        const exercise = circuit.exercises[exerciseIdx];
                        if(setIdx >= exercise.sets.length) continue;
                        const set = exercise.sets[setIdx];
                        if (!set.done) {
                            currentCircuit.value = circuit;
                            currentExercise.value = exercise;
                            currentSet.value = set;
                            foundSet = true;
                        }
                    }
                }
            } else {
                const exercise = part as ActivityExercise;
                for (let setIdx = 0; !foundSet && setIdx < exercise.sets.length; setIdx++) {
                    const set = exercise.sets[setIdx];
                    if (!set.done) {
                        currentCircuit.value = undefined;
                        currentExercise.value = part as ActivityExercise;
                        currentSet.value = set;
                        foundSet = true;
                    }
                }
            }
        }

        // If found, set times
        if (currentSet.value) {
            // is not the last set of the activity
            times.currentSetStartedAt = dayjs()
            times.activePartOfCurrentSetEndedAt = undefined
        }
    }

    function endActivePart() {
        if (!activity.value || !currentExercise.value || !currentSet.value) return;
        currentSet.value.done = true;
        if (currentExercise.value.sets.every(it => it.done)) {
            currentExercise.value.done = true;
        }
        if (currentCircuit.value && currentCircuit.value.exercises.every(it => it.done)) {
            currentCircuit.value.done = true;
        }
        if (activity.value.parts.every(it => it.done)) {
            activity.value.done = true;
        }

        times.activePartOfCurrentSetEndedAt = dayjs();
        currentSet.value.timeSpendInS = times.activePartOfCurrentSetEndedAt.diff(times.currentSetStartedAt, 'second');
    }

    function next() {
        if (!currentSet.value || currentSet.value.done) {
            startNextSet()
        } else {
            endActivePart()
        }
    }

    function initActivity(routine: Workout) {
        activity.value = JSON.parse(JSON.stringify(routine)) as Workout;
        // activity.value = routine;
        currentSet.value = undefined;
        times.currentSetStartedAt = undefined;
        times.activePartOfCurrentSetEndedAt = undefined;
        setTimer.value = undefined
    }

    const activityTimer = ref(0);
    const setTimer = ref<dayjs.Dayjs>()

    setInterval(() => {
        if (!activity.value) return
        activityTimer.value = dayjs().diff(times.activityStartedAt, 'seconds');
    }, 1000);

    setInterval(() => {
        // Not started yet
        if (!times.currentSetStartedAt && !times.activePartOfCurrentSetEndedAt) return
        switch (state.value) {
            case "active":
                setTimer.value = dayjs(dayjs().diff(times.currentSetStartedAt));
                break;
            case "paused":
                setTimer.value = dayjs(dayjs().diff(times.activePartOfCurrentSetEndedAt));
                break;
            default:
                setTimer.value = undefined
        }
    }, 100);


    const state = computed(() => {
        if (!activity.value || !currentSet.value) return "not_started";
        if (activity.value.done) return "completed";
        if (currentSet.value.done) return "paused";
        return "active";
    })


    return {activity, initActivity, next, currentExercise, currentSet, setTimer, activityTimer, state}
})
