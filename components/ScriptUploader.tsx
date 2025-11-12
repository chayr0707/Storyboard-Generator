
import React, { useState, useCallback } from 'react';
import { UploadIcon } from './icons/UploadIcon';

interface ScriptUploaderProps {
    onGenerate: (script: string) => void;
    isLoading: boolean;
}

const ScriptUploader: React.FC<ScriptUploaderProps> = ({ onGenerate, isLoading }) => {
    const [scriptContent, setScriptContent] = useState<string>('');
    const [fileName, setFileName] = useState<string>('');
    const [error, setError] = useState<string>('');

    const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            if (file.type === "text/plain" || file.name.endsWith('.txt')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    const text = e.target?.result as string;
                    setScriptContent(text);
                    setFileName(file.name);
                    setError('');
                };
                reader.onerror = () => {
                    setError("Failed to read the file.");
                };
                reader.readAsText(file);
            } else {
                setError("Please upload a valid .txt file.");
                setFileName('');
                setScriptContent('');
            }
        }
    }, []);

    const handleSubmit = useCallback((event: React.FormEvent) => {
        event.preventDefault();
        if (scriptContent && !isLoading) {
            onGenerate(scriptContent);
        } else if (!scriptContent) {
            setError("Please upload a script first.")
        }
    }, [scriptContent, isLoading, onGenerate]);
    
    return (
        <div className="bg-gray-800/60 p-6 rounded-xl border border-gray-700 shadow-lg backdrop-blur-md">
            <form onSubmit={handleSubmit}>
                <label htmlFor="file-upload" className="relative cursor-pointer bg-gray-700 rounded-lg p-8 flex flex-col justify-center items-center border-2 border-dashed border-gray-600 hover:border-cyan-400 transition-colors">
                    <div className="flex flex-col items-center">
                        <UploadIcon className="w-12 h-12 text-gray-500 mb-3" />
                        <span className="font-semibold text-cyan-400">
                           {fileName ? 'Replace script' : 'Click to upload script'}
                        </span>
                        <p className="text-sm text-gray-400">{fileName || '(.txt file)'}</p>
                    </div>
                    <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".txt" />
                </label>
                {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
                
                <div className="mt-6 text-center">
                    <button 
                        type="submit" 
                        disabled={isLoading || !scriptContent}
                        className="bg-cyan-500 text-white font-bold py-3 px-8 rounded-full hover:bg-cyan-600 transition-all transform hover:scale-105 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:scale-100 focus:outline-none focus:ring-4 focus:ring-cyan-500/50"
                    >
                        {isLoading ? 'Generating...' : 'Generate Storyboard'}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ScriptUploader;
