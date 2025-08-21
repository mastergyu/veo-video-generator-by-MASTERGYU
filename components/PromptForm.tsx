import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { VideoConfig } from '../types';
import { ClearIcon, UploadIcon, ResetIcon } from './icons';

interface PromptFormProps {
  apiKey: string;
  setApiKey: (key: string) => void;
  prompt: string;
  setPrompt: (prompt: string) => void;
  imageFile: File | null;
  setImageFile: (file: File | null) => void;
  config: VideoConfig;
  setConfig: (config: VideoConfig) => void;
  isLoading: boolean;
  onGenerate: () => void;
}

export const PromptForm: React.FC<PromptFormProps> = ({
  apiKey,
  setApiKey,
  prompt,
  setPrompt,
  imageFile,
  setImageFile,
  config,
  setConfig,
  isLoading,
  onGenerate,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isKeySaved, setIsKeySaved] = useState<boolean>(false);
  
  useEffect(() => {
    if (!imageFile) {
      setImagePreview(null);
      return;
    }
    const objectUrl = URL.createObjectURL(imageFile);
    setImagePreview(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [imageFile]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImageFile(e.target.files[0]);
    }
  };

  const handleSaveApiKey = () => {
    if (apiKey) {
      localStorage.setItem('gemini-api-key', apiKey);
      setIsKeySaved(true);
      setTimeout(() => setIsKeySaved(false), 2000); // Hide message after 2s
    }
  };

  const handleResetImage = () => {
    setImageFile(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };
  
  const handleClearPrompt = () => {
    setPrompt('');
  };

  const handleConfigChange = useCallback(<K extends keyof VideoConfig>(key: K, value: VideoConfig[K]) => {
    setConfig({ ...config, [key]: value });
  }, [config, setConfig]);

  const triggerFileSelect = () => fileInputRef.current?.click();

  return (
    <div className="space-y-6">
      <div>
        <label htmlFor="apiKey" className="block text-sm font-medium text-gray-300 mb-2">
          API Key
        </label>
        <div className="flex items-center gap-2">
            <input
              id="apiKey"
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Google Gemini API Key"
              className="flex-grow bg-gray-900/50 border border-gray-700 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition"
              disabled={isLoading}
              aria-required="true"
            />
            <button
                onClick={handleSaveApiKey}
                className="flex-shrink-0 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-4 rounded-md shadow-sm transition duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 focus:ring-offset-gray-900 disabled:bg-gray-500 disabled:cursor-not-allowed"
                disabled={!apiKey || isLoading}
                aria-label="Save API Key locally"
            >
                Save Key
            </button>
        </div>
        <div className="mt-2 h-5">
            {isKeySaved && <span className="text-sm text-green-400 animate-pulse">Saved to browser!</span>}
        </div>
      </div>
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-2">
          Prompt
        </label>
        <div className="relative">
          <textarea
            id="prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="A neon hologram of a cat driving at top speed..."
            className="w-full h-36 bg-gray-900/50 border border-gray-700 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition resize-none"
            disabled={isLoading}
          />
           {prompt && (
             <button onClick={handleClearPrompt} className="absolute top-2 right-2 text-gray-500 hover:text-white transition" aria-label="Clear prompt">
                <ClearIcon />
            </button>
           )}
        </div>
      </div>
      
      <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">Reference Image (Optional)</label>
          <div 
            onClick={triggerFileSelect} 
            className="mt-1 flex justify-center items-center px-6 pt-5 pb-6 border-2 border-gray-600 border-dashed rounded-md cursor-pointer hover:border-purple-500 transition bg-gray-900/30"
          >
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
            {imagePreview ? (
                <div className="relative group">
                    <img src={imagePreview} alt="Preview" className="max-h-32 rounded-md"/>
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                       <p className="text-white text-sm">Change Image</p> 
                    </div>
                </div>
            ) : (
                <div className="space-y-1 text-center">
                    <UploadIcon />
                    <p className="text-sm text-gray-400">
                        Click to upload
                    </p>
                </div>
            )}
          </div>
          {imageFile && (
            <div className="mt-2 flex justify-end">
                <button onClick={handleResetImage} className="flex items-center text-sm text-gray-400 hover:text-red-400 transition" disabled={isLoading} aria-label="Reset reference image">
                    <ResetIcon />
                    <span className="ml-1">Reset Image</span>
                </button>
            </div>
          )}
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
            <label htmlFor="model" className="block text-sm font-medium text-gray-300">Model</label>
            <select id="model" value={config.model} onChange={e => handleConfigChange('model', e.target.value as VideoConfig['model'])} className="mt-1 block w-full pl-3 pr-10 py-2 bg-gray-900/50 border border-gray-700 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm">
                <option>veo-2.0-generate-001</option>
                <option>veo-3.0-generate-001</option>
                <option>veo-3.0-fast-generate-preview</option>
            </select>
        </div>
        <div>
            <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-300">Aspect Ratio</label>
            <select id="aspectRatio" value={config.aspectRatio} onChange={e => handleConfigChange('aspectRatio', e.target.value as VideoConfig['aspectRatio'])} className="mt-1 block w-full pl-3 pr-10 py-2 bg-gray-900/50 border border-gray-700 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm">
                <option>16:9</option>
                <option>9:16</option>
            </select>
        </div>
        <div>
            <label htmlFor="results" className="block text-sm font-medium text-gray-300">Number of results</label>
            <input type="number" id="results" value={config.numberOfVideos} min="1" max="4" onChange={e => handleConfigChange('numberOfVideos', parseInt(e.target.value, 10))} className="mt-1 block w-full pl-3 py-2 bg-gray-900/50 border border-gray-700 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
        </div>
         <div>
            <label htmlFor="resolution" className="block text-sm font-medium text-gray-300">Resolution <span className="text-gray-500">(UI)</span></label>
            <select id="resolution" value={config.resolution} onChange={e => handleConfigChange('resolution', e.target.value as VideoConfig['resolution'])} className="mt-1 block w-full pl-3 pr-10 py-2 bg-gray-900/50 border border-gray-700 rounded-md focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm">
                <option>1080p</option>
                <option>720p</option>
            </select>
        </div>
      </div>
      
      <div className="flex items-center space-x-4">
        <div className="flex items-center">
            <input id="sound" type="checkbox" checked={config.enableSound} onChange={e => handleConfigChange('enableSound', e.target.checked)} className="h-4 w-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"/>
            <label htmlFor="sound" className="ml-2 block text-sm text-gray-300">Enabled Sound <span className="text-gray-500">(UI)</span></label>
        </div>
        <div className="flex items-center">
            <input id="all-age" type="checkbox" checked={config.allowAllAge} onChange={e => handleConfigChange('allowAllAge', e.target.checked)} className="h-4 w-4 text-purple-600 bg-gray-700 border-gray-600 rounded focus:ring-purple-500"/>
            <label htmlFor="all-age" className="ml-2 block text-sm text-gray-300">Allow All Age <span className="text-gray-500">(UI)</span></label>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isLoading || !prompt || !apiKey}
        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 focus:ring-offset-gray-900 disabled:bg-gray-600 disabled:cursor-not-allowed transition"
      >
        {isLoading ? 'Generating...' : 'Generate Video'}
      </button>
    </div>
  );
};