
export interface StoryboardScene {
    scene: number;
    prompt: string;
    imageUrl: string;
}

export interface ChatMessage {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}
