
import { GoogleGenAI, Type, Chat } from "@google/genai";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SCRIPT_PARSER_PROMPT = `
Analyze the following script and break it down into key visual scenes. 
For each scene, provide a detailed, visually descriptive prompt suitable for an image generation AI.
The prompt should describe the setting, characters, actions, and mood in a way that can be translated into a compelling image.
Do not generate more than 8 scenes.
Return the result as a JSON array of objects, where each object has a 'scene' (a number, starting from 1) and 'prompt' (a string) key.
`;

const sceneSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            scene: {
                type: Type.INTEGER,
                description: 'The scene number, starting from 1.',
            },
            prompt: {
                type: Type.STRING,
                description: 'A detailed, visually descriptive prompt for image generation.',
            },
        },
        required: ["scene", "prompt"],
    },
};

export const parseScriptToPrompts = async (script: string): Promise<{ scene: number; prompt: string }[]> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: script,
            config: {
                systemInstruction: SCRIPT_PARSER_PROMPT,
                responseMimeType: "application/json",
                responseSchema: sceneSchema,
            },
        });

        const jsonString = response.text.trim();
        const scenes = JSON.parse(jsonString);
        return scenes;
    } catch (error) {
        console.error("Error parsing script:", error);
        throw new Error("Failed to parse the script into scenes. The AI might not have been able to understand the format.");
    }
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: prompt,
            config: {
                numberOfImages: 1,
                outputMimeType: 'image/png',
                aspectRatio: '16:9',
            },
        });

        const base64ImageBytes = response.generatedImages[0].image.imageBytes;
        return `data:image/png;base64,${base64ImageBytes}`;
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate an image for a scene.");
    }
};

let chatInstance: Chat | null = null;

export const getChatResponse = async (message: string): Promise<string> => {
    if (!chatInstance) {
        chatInstance = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: "You are a friendly and helpful assistant for a storyboard generation application. Answer questions about filmmaking, scriptwriting, or the creative process.",
            },
        });
    }

    try {
        const response = await chatInstance.sendMessage({ message });
        return response.text;
    } catch (error) {
        console.error("Error sending chat message:", error);
        chatInstance = null; // Reset chat on error
        throw new Error("The chatbot is currently unavailable. Please try again later.");
    }
};
