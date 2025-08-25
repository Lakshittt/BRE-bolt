import React from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface StatusBadgeProps {
  active: boolean;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ active, size = 'md', showIcon = true }) => {
  const sizeClasses = {
    sm: 'text-xs px-2 py-1',
    md: 'text-sm px-3 py-1.5',
    lg: 'text-base px-4 py-2'
  };

  const iconSize = {
    sm: 12,
    md: 16,
    lg: 20
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium ${
        active
          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          : 'bg-gray-100 text-gray-600 border border-gray-200'
      } ${sizeClasses[size]}`}
    >
      {showIcon && (
        active ? (
          <CheckCircle size={iconSize[size]} className="text-emerald-600" />
        ) : (
          <XCircle size={iconSize[size]} className="text-gray-500" />
        )
      )}
      {active ? 'Active' : 'Inactive'}
    </span>
  );
};