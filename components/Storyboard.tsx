
import React from 'react';
import { StoryboardScene } from '../types';

interface StoryboardProps {
    scenes: StoryboardScene[];
}

const Storyboard: React.FC<StoryboardProps> = ({ scenes }) => {
    return (
        <div className="mt-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-200">Your Storyboard</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {scenes.map((scene) => (
                    <div key={scene.scene} className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 shadow-lg transform transition-transform duration-300 hover:scale-105 hover:shadow-cyan-500/20">
                        <img src={scene.imageUrl} alt={`Scene ${scene.scene}`} className="w-full h-auto object-cover aspect-video" />
                        <div className="p-4">
                            <h3 className="font-bold text-lg text-cyan-400">Scene {scene.scene}</h3>
                            <p className="text-gray-300 mt-2 text-sm">{scene.prompt}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Storyboard;
