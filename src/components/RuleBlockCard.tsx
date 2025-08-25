import React, { useState } from 'react';
import { 
  Settings, 
  Calendar, 
  ChevronDown, 
  ChevronUp,
  AlertTriangle,
  Star,
  TreePine,
  Play,
  Code,
  Link
} from 'lucide-react';
import { Rule, isComplexExpression, isRuleReference } from '../types/bre';
import { StatusBadge } from './StatusBadge';
import { OperatorBadge } from './OperatorBadge';
import { ActionBadge } from './ActionBadge';
import { ExpressionTree } from './ExpressionTree';
import { TreeViewModal } from './TreeViewModal';

interface RuleBlockCardProps {
  rule: Rule;
  index: number;
}

export const RuleBlockCard: React.FC<RuleBlockCardProps> = ({ rule, index }) => {
  const [expanded, setExpanded] = useState(false);
  const [treeViewOpen, setTreeViewOpen] = useState(false);

  const getExpressionSummary = () => {
    if (typeof rule.expression === 'string') {
      return (
        <div className="flex items-center gap-2">
          <Code size={14} className="text-purple-500" />
          <span className="text-sm font-mono text-gray-700 truncate max-w-md">
            {rule.expression}
          </span>
        </div>
      );
    }
    
    if (isRuleReference(rule.expression)) {
      return (
        <div className="flex items-center gap-2">
          <Link size={14} className="text-blue-500" />
          <span className="text-sm text-blue-700">
            References: <span className="font-medium">{rule.expression.ruleRef}</span>
          </span>
        </div>
      );
    }
    
    if (isComplexExpression(rule.expression)) {
      return (
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-700">Expression:</span>
          <OperatorBadge operator={rule.expression.operator} />
          <span className="text-sm text-gray-500">
            ({rule.expression.operands.length} operands)
          </span>
        </div>
      );
    }
    
    return null;
  };

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow duration-200">
        <div className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {rule.name || `Rule ${rule.id || index + 1}`}
                </h3>
                <StatusBadge active={rule.active} />
                {rule.priority && (
                  <div className="flex items-center gap-1 text-amber-600">
                    <Star size={14} />
                    <span className="text-sm font-medium">{rule.priority}</span>
                  </div>
                )}
              </div>
              
              {rule.description && (
                <p className="text-gray-600 text-sm mb-3">{rule.description}</p>
              )}
              
              <div className="flex items-center gap-4 text-sm text-gray-500">
                {rule.lastModified && (
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    <span>Modified {new Date(rule.lastModified).toLocaleDateString()}</span>
                  </div>
                )}
                {rule.id && (
                  <div className="flex items-center gap-1">
                    <Settings size={14} />
                    <span>ID: {rule.id}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="mb-4">
            {getExpressionSummary()}
          </div>

          {rule.action && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Play size={14} className="text-green-600" />
                <span className="text-sm font-medium text-gray-700">Action:</span>
              </div>
              <ActionBadge action={rule.action} />
              {rule.action.fuseType && (
                <div className="mt-2">
                  <span className="inline-block px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full">
                    {rule.action.fuseType}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setTreeViewOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                <TreePine size={16} />
                Tree View
              </button>
            </div>
            
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {expanded ? 'Collapse' : 'Expand'}
              {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
          </div>

          {!rule.active && (
            <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg mt-4">
              <AlertTriangle size={16} className="text-amber-600" />
              <span className="text-sm text-amber-800">
                This rule is currently inactive and will not be executed.
              </span>
            </div>
          )}

          {expanded && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <ExpressionTree 
                expression={rule.expression} 
                basePath={`rules[${index}].expression`}
              />
            </div>
          )}
        </div>
      </div>
      
      <TreeViewModal
        isOpen={treeViewOpen}
        onClose={() => setTreeViewOpen(false)}
        rule={rule}
      />
    </>
  );
};