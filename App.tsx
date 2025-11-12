
import React, { useState, useCallback } from 'react';
import { parseScriptToPrompts, generateImage } from './services/geminiService';
import { StoryboardScene } from './types';
import ScriptUploader from './components/ScriptUploader';
import Storyboard from './components/Storyboard';
import Chatbot from './components/Chatbot';
import { BotIcon } from './components/icons/BotIcon';

const App: React.FC = () => {
    const [scenes, setScenes] = useState<StoryboardScene[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [loadingMessage, setLoadingMessage] = useState<string>('');
    const [error, setError] = useState<string | null>(null);
    const [isChatOpen, setIsChatOpen] = useState<boolean>(false);

    const handleGenerateStoryboard = useCallback(async (script: string) => {
        setIsLoading(true);
        setError(null);
        setScenes([]);

        try {
            setLoadingMessage('Analyzing your script and creating scene prompts...');
            const prompts = await parseScriptToPrompts(script);

            if (!prompts || prompts.length === 0) {
                throw new Error("Could not generate any scenes from the script. Please try a different script.");
            }

            const generatedScenes: StoryboardScene[] = [];
            for (let i = 0; i < prompts.length; i++) {
                const scenePrompt = prompts[i];
                setLoadingMessage(`Generating image for scene ${scenePrompt.scene} of ${prompts.length}...`);
                
                // Add a small delay between image generations to avoid hitting rate limits too quickly.
                if (i > 0) {
                    await new Promise(resolve => setTimeout(resolve, 1000));
                }

                const imageUrl = await generateImage(scenePrompt.prompt);
                const newScene = { ...scenePrompt, imageUrl };
                generatedScenes.push(newScene);
                setScenes([...generatedScenes]);
            }
        } catch (err) {
            console.error(err);
            setError(err instanceof Error ? err.message : 'An unknown error occurred during generation.');
        } finally {
            setIsLoading(false);
            setLoadingMessage('');
        }
    }, []);

    return (
        <div className="min-h-screen bg-gray-900 text-gray-100 font-sans">
            <header className="bg-gray-800/50 backdrop-blur-sm p-4 sticky top-0 z-10 border-b border-gray-700">
                <div className="container mx-auto flex justify-between items-center">
                    <h1 className="text-2xl font-bold text-cyan-400 tracking-wider">스토리보드 AI</h1>
                    <button
                        onClick={() => setIsChatOpen(prev => !prev)}
                        className="p-2 rounded-full hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-400"
                        aria-label="Toggle Chatbot"
                    >
                        <BotIcon className="w-6 h-6" />
                    </button>
                </div>
            </header>

            <main className="container mx-auto p-4 md:p-8">
                <ScriptUploader onGenerate={handleGenerateStoryboard} isLoading={isLoading} />

                {isLoading && (
                    <div className="text-center my-12">
                        <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-400"></div>
                        <p className="mt-4 text-lg text-gray-300">{loadingMessage}</p>
                    </div>
                )}

                {error && (
                    <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg relative my-8" role="alert">
                        <strong className="font-bold">Error: </strong>
                        <span className="block sm:inline">{error}</span>
                    </div>
                )}

                {scenes.length > 0 && <Storyboard scenes={scenes} />}

                {!isLoading && scenes.length === 0 && !error && (
                    <div className="text-center text-gray-500 mt-16">
                        <p className="text-xl">Your storyboard will appear here.</p>
                        <p>Upload a script and click "Generate" to start.</p>
                    </div>
                )}
            </main>

            <Chatbot isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />
        </div>
    );
};

export default App;
