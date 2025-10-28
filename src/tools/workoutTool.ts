import {z} from "zod";
import {useWorkoutStore} from "@/stores/workout.ts";
import {tool} from "@langchain/core/tools";

export interface Exercise extends Part{
    name: string;
    type: "reps" | "time";
    sets: Set[];
}

export interface RepsExercise extends Exercise {
    type: "reps";
    sets: RepsSet[];
}

export interface Set {
}

export interface TimeSet extends Set {
    timeInS: number; // in seconds
}

export interface RepsSet extends Set {
    reps: number;
}

export interface TimeExercise extends Exercise {
    type: "time";
    sets: TimeSet[];
}

export interface Part {
    type: "time" | "reps" | "circuit";
}

export interface Workout {
    parts: Part[];
}

export interface Circuit extends Part {
    type: "circuit";
    exercises: Exercise[];
}

// Input schema - accepts the complete routine JSON with explicit exercise types
let timeExercise = z.object({
    name: z.string(),
    type: z.literal("time"),
    sets: z.array(z.object({
        timeInS: z.number().describe("Time in seconds for the exercise set"),
    })),
});
let repsExercise = z.object({
    name: z.string(),
    type: z.literal("reps"),
    sets: z.array(z.object({
        reps: z.number(),
    })),
});

const SaveWorkoutSchema = z.object({
    workout: z.object({
            parts: z.array(z.union([
                z.object({
                    type: z.literal("circuit"),
                    exercises: z.array(z.union([repsExercise, timeExercise])),
                }),
                repsExercise,
                timeExercise
            ]))
    }).describe("Complete workout object to save. Containing circuits, repetition and time based exercises.")
});

export let lastAiSavedWorkout: Workout | null = null

export const saveWorkoutTool = tool(
    (inputs) => {
        useWorkoutStore().workout = inputs.workout;
        lastAiSavedWorkout = structuredClone(inputs.workout);
    },
    {
        name: "save_workout",
        description: "Save a workout. Pass the complete workout JSON object with supersets and exercise.",
        schema: SaveWorkoutSchema
    }
)