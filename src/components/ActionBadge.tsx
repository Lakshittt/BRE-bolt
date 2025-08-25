import React from 'react';
import { Send, Edit, Trash2, Zap } from 'lucide-react';
import { Action } from '../types/bre';

interface ActionBadgeProps {
  action: Action;
  size?: 'sm' | 'md' | 'lg';
}

export const ActionBadge: React.FC<ActionBadgeProps> = ({ action, size = 'md' }) => {
  const getMethodConfig = (method: string) => {
    const configs: Record<string, { icon: React.ReactNode; color: string }> = {
      'POST': { icon: <Send size={14} />, color: 'bg-green-100 text-green-800 border-green-200' },
      'PUT': { icon: <Edit size={14} />, color: 'bg-blue-100 text-blue-800 border-blue-200' },
      'DELETE': { icon: <Trash2 size={14} />, color: 'bg-red-100 text-red-800 border-red-200' },
    };
    
    return configs[method] || { 
      icon: <Zap size={14} />, 
      color: 'bg-gray-100 text-gray-800 border-gray-200' 
    };
  };

  const config = getMethodConfig(action.method);
  
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 rounded-lg font-medium border ${config.color} ${sizeClasses[size]}`}
      >
        {config.icon}
        {action.method}
      </span>
      <span className="text-sm text-gray-600 truncate max-w-xs" title={action.name}>
        {action.name}
      </span>
    </div>
  );
};