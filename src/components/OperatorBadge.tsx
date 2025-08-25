import React from 'react';
import { Plus, Minus, Equal, EqualNot as NotEqual, ChevronUp, ChevronDown, Zap, GitBranch, RotateCcw, Ban } from 'lucide-react';

interface OperatorBadgeProps {
  operator: string;
  size?: 'sm' | 'md';
}

export const OperatorBadge: React.FC<OperatorBadgeProps> = ({ operator, size = 'md' }) => {
  const getOperatorConfig = (op: string) => {
    const configs: Record<string, { icon: React.ReactNode; color: string; label: string }> = {
      'AND': { icon: <Plus size={14} />, color: 'bg-blue-100 text-blue-800 border-blue-200', label: 'AND' },
      'OR': { icon: <GitBranch size={14} />, color: 'bg-purple-100 text-purple-800 border-purple-200', label: 'OR' },
      'NOT': { icon: <Ban size={14} />, color: 'bg-red-100 text-red-800 border-red-200', label: 'NOT' },
      'UNTIL_TRUE': { icon: <RotateCcw size={14} />, color: 'bg-amber-100 text-amber-800 border-amber-200', label: 'UNTIL TRUE' },
      'EQUALS': { icon: <Equal size={14} />, color: 'bg-green-100 text-green-800 border-green-200', label: 'EQUALS' },
      'NOT_EQUALS': { icon: <NotEqual size={14} />, color: 'bg-red-100 text-red-800 border-red-200', label: 'NOT EQUALS' },
      'GREATER_THAN': { icon: <ChevronUp size={14} />, color: 'bg-orange-100 text-orange-800 border-orange-200', label: 'GREATER THAN' },
      'LESS_THAN': { icon: <ChevronDown size={14} />, color: 'bg-yellow-100 text-yellow-800 border-yellow-200', label: 'LESS THAN' },
    };
    
    return configs[op.toUpperCase()] || { 
      icon: <Zap size={14} />, 
      color: 'bg-gray-100 text-gray-800 border-gray-200', 
      label: op 
    };
  };

  const config = getOperatorConfig(operator);
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-1' : 'text-sm px-3 py-1.5';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg font-medium border ${config.color} ${sizeClass}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
};