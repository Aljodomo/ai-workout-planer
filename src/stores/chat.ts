import {ChatAnthropic} from "@langchain/anthropic";
import {lastAiSavedWorkout, saveWorkoutTool} from "@/tools/workoutTool.ts";
import {ref} from "vue";
import {AIMessage, BaseMessage, HumanMessage, SystemMessage} from "@langchain/core/messages";
import {ChatMessageHistory, ConversationSummaryMemory} from "langchain/memory";
import {defineStore} from "pinia";

export const useChatStore = defineStore('chat', () => {

    const llm = new ChatAnthropic({
        model: "claude-3-7-sonnet-latest",
        apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
        temperature: 0.7,
        maxTokens: 1000,
    });

    const llmWithTools = llm.bindTools([saveWorkoutTool]);



    const messages = ref<BaseMessage[]>([]);

    const memory = new ConversationSummaryMemory({
        chatHistory: new ChatMessageHistory([
            new SystemMessage("You are a fitness coach. You help users create and manage their workout. " +
                "You can suggest exercises, circuits, sets, and reps based on user input. " +
                "If the user asks for a workout, you will create one based on their preferences. \n" +
                "- Always add one or more warm up and cool down exercises if not told otherwise. \n" +
                "- Max 3 exercises per circuit. \n" +
                "- Give short and concise answers."),
        ]),
        llm: llm,
    });

    async function chatWithAi(message: string) {
        if (lastAiSavedWorkout && JSON.stringify(workoutStore.workout) !== JSON.stringify(lastAiSavedWorkout)) {
            console.log("SomeWorkout has been edited, updating memory with new workout data");
            const workoutEditedMessage = new HumanMessage({
                name: "application",
                content: "I have have changed the workout use this as the base for further requests: " + JSON.stringify(workoutStore.workout)
            });
            await memory.chatHistory.addMessage(workoutEditedMessage);
        }

        const humanMessage = new HumanMessage(message);
        await memory.chatHistory.addMessage(humanMessage);
        messages.value.push(humanMessage);

        const chatHistory = await memory.chatHistory.getMessages();
        const response = await llmWithTools.invoke(chatHistory);

        await memory.chatHistory.addMessage(response);
        messages.value.push(new AIMessage(response.text));

        if (response.tool_calls && response.tool_calls.length > 0) {
            const toolMessage = await saveWorkoutTool.invoke(response.tool_calls[0]);
            await memory.chatHistory.addMessage(toolMessage);
        }
    }

    return {
        messages,
        chatWithAi,
        memory
    }
})