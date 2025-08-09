import React, { useState } from 'react';
import { Save, FolderOpen, Download, Upload, Clock, Users } from 'lucide-react';

export const ProjectManager: React.FC = () => {
  const [projects] = useState([
    {
      id: 1,
      name: 'Untitled Project',
      lastModified: '2025-01-20 15:30',
      duration: '2:45',
      tracks: 4,
      collaborators: ['You']
    },
    {
      id: 2,
      name: 'Summer Beat',
      lastModified: '2025-01-19 22:15',
      duration: '3:20',
      tracks: 8,
      collaborators: ['You', 'Alex', 'Sam']
    }
  ]);

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">Project Manager</h3>

      {/* Current Project */}
      <div className="bg-gray-700 rounded-lg p-4 mb-6">
        <h4 className="font-medium mb-3">Current Project</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-400">Name:</span>
            <span>Untitled Project</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Duration:</span>
            <span>2:45</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Tracks:</span>
            <span>4</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-400">Last Save:</span>
            <span>Auto-saved</span>
          </div>
        </div>

        <div className="flex space-x-2 mt-4">
          <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors">
            <Save className="h-4 w-4" />
            <span>Save</span>
          </button>
          <button className="flex-1 flex items-center justify-center space-x-2 px-3 py-2 bg-gray-600 hover:bg-gray-500 rounded-lg text-sm transition-colors">
            <Download className="h-4 w-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-6">
        <h4 className="font-medium mb-3">Quick Actions</h4>
        <div className="grid grid-cols-2 gap-2">
          <button className="flex items-center space-x-2 p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm">
            <FolderOpen className="h-4 w-4" />
            <span>New</span>
          </button>
          <button className="flex items-center space-x-2 p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-sm">
            <Upload className="h-4 w-4" />
            <span>Import</span>
          </button>
        </div>
      </div>

      {/* Recent Projects */}
      <div>
        <h4 className="font-medium mb-3">Recent Projects</h4>
        <div className="space-y-3">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-gray-700 rounded-lg p-3 hover:bg-gray-600 cursor-pointer transition-colors"
            >
              <div className="flex justify-between items-start mb-2">
                <h5 className="font-medium text-sm">{project.name}</h5>
                <span className="text-xs text-gray-400">{project.tracks} tracks</span>
              </div>
              
              <div className="flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center space-x-2">
                  <Clock className="h-3 w-3" />
                  <span>{project.duration}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Users className="h-3 w-3" />
                  <span>{project.collaborators.length}</span>
                </div>
              </div>
              
              <div className="text-xs text-gray-500 mt-1">
                {project.lastModified}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};