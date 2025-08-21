
import React from 'react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800/30 backdrop-blur-sm p-4 shadow-lg border-b border-gray-700/50 sticky top-0 z-10">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.55a2.5 2.5 0 010 4.01L15 18M5 4v16m10-12v8" />
                </svg>
            </div>
          <h1 className="text-2xl font-bold text-white tracking-wider">
            VEO Video Generator
          </h1>
        </div>
      </div>
    </header>
  );
};
