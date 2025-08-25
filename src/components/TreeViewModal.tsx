import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronDown, 
  Copy, 
  Check,
  Database,
  Hash,
  Type,
  Calendar,
  ToggleLeft,
  ToggleRight,
  Zap,
  GitBranch,
  Plus,
  Equal,
  EqualNot as NotEqual,
  ChevronUp,
  ChevronDownIcon,
  Ban,
  RotateCcw,
  Send,
  Edit,
  Trash2,
  Code,
  Link,
  FileText,
  Play
} from 'lucide-react';
import { Rule } from '../types/bre';

interface TreeViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  rule: Rule;
}

interface TreeNode {
  key: string;
  value: any;
  path: string;
  level: number;
  type: 'object' | 'array' | 'primitive' | 'boolean' | 'rule' | 'expression' | 'action';
  children?: TreeNode[];
}

export const TreeViewModal: React.FC<TreeViewModalProps> = ({ isOpen, onClose, rule }) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set(['root']));
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  if (!isOpen) return null;

  const buildTreeNode = (obj: any, key: string, currentPath: string, level: number = 0): TreeNode => {
    let type: TreeNode['type'] = 'primitive';
    
    if (Array.isArray(obj)) {
      type = 'array';
    } else if (typeof obj === 'boolean') {
      type = 'boolean';
    } else if (typeof obj === 'object' && obj !== null) {
      // Determine specific object types
      if (key === 'action' || (obj.name && obj.method && obj.url)) {
        type = 'action';
      } else if (key === 'expression' || obj.operator) {
        type = 'expression';
      } else if (obj.active !== undefined && obj.expression !== undefined) {
        type = 'rule';
      } else {
        type = 'object';
      }
    }
    
    const node: TreeNode = {
      key,
      value: obj,
      path: currentPath,
      level,
      type,
    };

    if (type === 'object' || type === 'array' || type === 'rule' || type === 'expression' || type === 'action') {
      node.children = Object.entries(obj).map(([childKey, childValue]) => 
        buildTreeNode(childValue, childKey, currentPath ? `${currentPath}.${childKey}` : childKey, level + 1)
      );
    }

    return node;
  };

  const toggleNode = (path: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpandedNodes(newExpanded);
  };

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 2000);
  };

  const getValueIcon = (node: TreeNode) => {
    if (node.type === 'boolean') {
      return node.value ? (
        <ToggleRight size={16} className="text-green-500" />
      ) : (
        <ToggleLeft size={16} className="text-gray-400" />
      );
    }
    
    if (node.key === 'operator') {
      const operatorIcons: Record<string, React.ReactNode> = {
        'AND': <Plus size={16} className="text-blue-500" />,
        'OR': <GitBranch size={16} className="text-purple-500" />,
        'NOT': <Ban size={16} className="text-red-500" />,
        'UNTIL_TRUE': <RotateCcw size={16} className="text-amber-500" />,
        'EQUALS': <Equal size={16} className="text-green-500" />,
        'NOT_EQUALS': <NotEqual size={16} className="text-red-500" />,
        'GREATER_THAN': <ChevronUp size={16} className="text-orange-500" />,
        'LESS_THAN': <ChevronDownIcon size={16} className="text-yellow-500" />,
      };
      return operatorIcons[node.value] || <Zap size={16} className="text-gray-500" />;
    }

    if (node.key === 'method') {
      const methodIcons: Record<string, React.ReactNode> = {
        'POST': <Send size={16} className="text-green-500" />,
        'PUT': <Edit size={16} className="text-blue-500" />,
        'DELETE': <Trash2 size={16} className="text-red-500" />,
      };
      return methodIcons[node.value] || <Zap size={16} className="text-gray-500" />;
    }

    if (node.key === 'ruleRef') {
      return <Link size={16} className="text-blue-500" />;
    }

    switch (node.type) {
      case 'rule': return <FileText size={16} className="text-indigo-500" />;
      case 'expression': return <Code size={16} className="text-purple-500" />;
      case 'action': return <Play size={16} className="text-green-500" />;
      case 'object': return <Database size={16} className="text-blue-500" />;
      case 'array': return <GitBranch size={16} className="text-purple-500" />;
      case 'primitive':
        if (typeof node.value === 'number') return <Hash size={16} className="text-green-500" />;
        if (typeof node.value === 'string' && node.key.includes('date')) return <Calendar size={16} className="text-blue-500" />;
        return <Type size={16} className="text-purple-500" />;
      default: return <Database size={16} className="text-gray-500" />;
    }
  };

  const getValueDisplay = (node: TreeNode) => {
    if (node.type === 'primitive') {
      if (typeof node.value === 'string') {
        return `"${node.value}"`;
      }
      return String(node.value);
    }
    if (node.type === 'boolean') {
      return node.value ? 'true' : 'false';
    }
    if (node.type === 'array') {
      return `[${node.value.length} items]`;
    }
    if (node.type === 'object' || node.type === 'rule' || node.type === 'expression' || node.type === 'action') {
      const keys = Object.keys(node.value);
      return `{${keys.length} properties}`;
    }
    return '';
  };

  const getKeyColor = (key: string, type: TreeNode['type']) => {
    const keyColors: Record<string, string> = {
      'name': 'text-blue-600',
      'active': 'text-green-600',
      'operator': 'text-purple-600',
      'operands': 'text-orange-600',
      'expression': 'text-indigo-600',
      'action': 'text-green-600',
      'method': 'text-emerald-600',
      'url': 'text-cyan-600',
      'body': 'text-teal-600',
      'fuseType': 'text-pink-600',
      'ruleRef': 'text-blue-600',
      'id': 'text-gray-600',
      'description': 'text-teal-600',
      'priority': 'text-amber-600',
      'lastModified': 'text-pink-600',
    };
    
    // Type-based colors
    if (type === 'rule') return 'text-indigo-700';
    if (type === 'expression') return 'text-purple-700';
    if (type === 'action') return 'text-green-700';
    
    return keyColors[key] || 'text-gray-700';
  };

  const TreeNodeComponent: React.FC<{ node: TreeNode }> = ({ node }) => {
    const isExpanded = expandedNodes.has(node.path);
    const hasChildren = node.children && node.children.length > 0;
    const indent = node.level * 24;

    return (
      <div className="select-none">
        <div 
          className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-50 cursor-pointer group transition-colors"
          style={{ paddingLeft: `${12 + indent}px` }}
          onClick={() => hasChildren && toggleNode(node.path)}
        >
          <div className="flex items-center gap-2 flex-1 min-w-0">
            {hasChildren ? (
              <button className="p-0.5 hover:bg-gray-200 rounded transition-colors">
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </button>
            ) : (
              <div className="w-5" />
            )}
            
            {getValueIcon(node)}
            
            <span className={`font-medium ${getKeyColor(node.key, node.type)}`}>
              {node.key}
            </span>
            
            {!hasChildren && (
              <>
                <span className="text-gray-400">:</span>
                <span className="text-gray-800 font-mono text-sm">
                  {getValueDisplay(node)}
                </span>
              </>
            )}
            
            {hasChildren && (
              <span className="text-gray-500 text-sm ml-2">
                {getValueDisplay(node)}
              </span>
            )}
          </div>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopyPath(node.path);
            }}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-gray-200 rounded"
            title="Copy JSON path"
          >
            {copiedPath === node.path ? (
              <Check size={12} className="text-green-600" />
            ) : (
              <Copy size={12} className="text-gray-500" />
            )}
          </button>
        </div>
        
        {isExpanded && hasChildren && (
          <div className="border-l-2 border-gray-100 ml-6">
            {node.children!.map((child, index) => (
              <TreeNodeComponent key={`${child.path}-${index}`} node={child} />
            ))}
          </div>
        )}
      </div>
    );
  };

  const rootNode = buildTreeNode(rule, 'rule', 'rule');

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Rule Structure</h2>
            <p className="text-gray-600 mt-1">{rule.name || `Rule ${rule.id}`}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {/* Tree Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="bg-gray-50 rounded-xl p-4 font-mono text-sm">
            <div className="mb-4 flex items-center gap-2 text-gray-600">
              <Database size={16} />
              <span>Interactive Rule Structure</span>
            </div>
            <TreeNodeComponent node={rootNode} />
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <ChevronRight size={14} />
                <span>Click to expand/collapse nodes</span>
              </div>
              <div className="flex items-center gap-2">
                <Copy size={14} />
                <span>Hover to copy JSON paths</span>
              </div>
            </div>
            <div className="text-xs">
              Rule ID: {rule.id || 'N/A'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};