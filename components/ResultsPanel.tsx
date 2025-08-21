
import React from 'react';
import type { VideoResult } from '../types';
import { Loader } from './Loader';
import { DownloadIcon, InfoIcon, TrashIcon } from './icons';

interface ResultsPanelProps {
  isLoading: boolean;
  loadingMessage: string;
  error: string | null;
  videoHistory: VideoResult[];
  onClearHistory: () => void;
}

const VideoCard: React.FC<{ result: VideoResult }> = ({ result }) => {
    const handleDownload = () => {
        const a = document.createElement('a');
        a.href = result.videoUrl;
        a.download = `veo_video_${result.id.substring(0,8)}.mp4`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    };

    return (
        <div className="bg-gray-800/50 rounded-lg overflow-hidden shadow-xl transform hover:-translate-y-1 transition-transform duration-300">
            <div className="aspect-w-16 aspect-h-9">
                <video src={result.videoUrl} controls autoPlay loop muted className="w-full h-full object-cover" />
            </div>
            <div className="p-4 space-y-3">
                <p className="text-gray-300 text-sm truncate" title={result.prompt}>
                    {result.prompt}
                </p>
                <div className="flex items-center justify-between text-xs text-gray-400">
                    <div className="flex items-center space-x-2">
                        <span className="bg-gray-700 px-2 py-1 rounded">{result.config.model}</span>
                        <span className="bg-gray-700 px-2 py-1 rounded">{result.config.aspectRatio}</span>
                    </div>
                     <button onClick={handleDownload} className="flex items-center space-x-1 hover:text-white transition">
                        <DownloadIcon />
                        <span>Download</span>
                    </button>
                </div>
            </div>
        </div>
    );
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({
  isLoading,
  loadingMessage,
  error,
  videoHistory,
  onClearHistory,
}) => {
  if (isLoading) {
    return <Loader message={loadingMessage} />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-gray-800/50 rounded-lg p-8">
        <h3 className="text-red-500 text-xl font-semibold">Generation Failed</h3>
        <p className="text-gray-300 mt-2 text-center">{error}</p>
      </div>
    );
  }

  if (videoHistory.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center bg-gray-800/50 rounded-lg p-8 border-2 border-dashed border-gray-700">
        <InfoIcon />
        <h3 className="mt-4 text-xl font-semibold text-white">Ready to Create</h3>
        <p className="mt-1 text-gray-400">
          Your generated videos will appear here. Fill out the form to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
       <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">History</h2>
        {videoHistory.length > 0 && (
             <button onClick={onClearHistory} className="flex items-center space-x-2 text-sm text-gray-400 hover:text-red-500 transition">
                <TrashIcon />
                <span>Clear History</span>
            </button>
        )}
       </div>
       <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3 gap-6">
            {videoHistory.map((result) => (
                <VideoCard key={result.id} result={result} />
            ))}
       </div>
    </div>
  );
};
