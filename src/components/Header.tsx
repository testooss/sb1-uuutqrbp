import React from 'react';
import { Music, Settings, Save, FolderOpen, Users } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Music className="h-8 w-8 text-blue-500" />
            <h1 className="text-2xl font-bold text-white">ProDAW</h1>
          </div>
          <span className="text-gray-400 text-sm">Professional Digital Audio Workstation</span>
        </div>
        
        <nav className="flex items-center space-x-6">
          <button className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
            <FolderOpen className="h-4 w-4" />
            <span>Open</span>
          </button>
          <button className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
            <Save className="h-4 w-4" />
            <span>Save</span>
          </button>
          <button className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
            <Users className="h-4 w-4" />
            <span>Collaborate</span>
          </button>
          <button className="flex items-center space-x-2 px-3 py-2 text-gray-300 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
            <Settings className="h-4 w-4" />
            <span>Settings</span>
          </button>
        </nav>
      </div>
    </header>
  );
};