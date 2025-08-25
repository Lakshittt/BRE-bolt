import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Code, Link, FileText, Zap } from 'lucide-react';
import { Expression, Rule, RuleReference, isComplexExpression, isRuleReference, isRule } from '../types/bre';
import { OperatorBadge } from './OperatorBadge';
import { StatusBadge } from './StatusBadge';

interface ExpressionTreeProps {
  expression: Expression;
  basePath: string;
  level?: number;
}

export const ExpressionTree: React.FC<ExpressionTreeProps> = ({ 
  expression, 
  basePath, 
  level = 0 
}) => {
  const [expanded, setExpanded] = useState(level < 2);

  // Handle string expressions (simple conditions)
  if (typeof expression === 'string') {
    return (
      <div className="ml-4 mt-2 flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
        <Code size={14} className="text-purple-500" />
        <span className="text-sm font-mono text-gray-800">{expression}</span>
      </div>
    );
  }

  // Handle rule references
  if (isRuleReference(expression)) {
    return (
      <div className="ml-4 mt-2 flex items-center gap-2 p-2 bg-blue-50 border border-blue-200 rounded-lg hover:border-blue-300 transition-colors">
        <Link size={14} className="text-blue-500" />
        <span className="text-sm text-blue-800">
          References: <span className="font-medium">{expression.ruleRef}</span>
        </span>
      </div>
    );
  }

  // Handle complex expressions
  if (isComplexExpression(expression)) {
    const OperandComponent: React.FC<{ operand: Rule | RuleReference | string; index: number }> = ({ operand, index }) => {
      const operandPath = `${basePath}.operands[${index}]`;
      
      // Handle Rule operands
      if (isRule(operand)) {
        return (
          <div className="ml-4 mt-2">
            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
              <FileText size={14} className="text-gray-500" />
              {operand.name && (
                <span className="font-medium text-gray-800">{operand.name}</span>
              )}
              <StatusBadge active={operand.active} size="sm" />
            </div>
            <ExpressionTree 
              expression={operand.expression} 
              basePath={`${operandPath}.expression`}
              level={level + 1} 
            />
          </div>
        );
      }

      // Handle RuleReference operands
      if (typeof operand === 'object' && 'ruleRef' in operand) {
        return (
          <div className="ml-4 mt-2 flex items-center gap-2 p-2 bg-blue-50 border border-blue-200 rounded-lg hover:border-blue-300 transition-colors">
            <Link size={14} className="text-blue-500" />
            <span className="text-sm text-blue-800">
              References: <span className="font-medium">{operand.ruleRef}</span>
            </span>
          </div>
        );
      }

      // Handle string operands (simple conditions)
      return (
        <div className="ml-4 mt-2 flex items-center gap-2 p-2 bg-white border border-gray-200 rounded-lg hover:border-gray-300 transition-colors">
          <Code size={14} className="text-purple-500" />
          <span className="text-sm font-mono text-gray-800">{operand as string}</span>
        </div>
      );
    };

    return (
      <div className={level > 0 ? 'ml-4 mt-2' : ''}>
        <div 
          className="flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:border-gray-300 transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          {expression.operands.some(op => typeof op === 'object') && (
            expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />
          )}
          <OperatorBadge operator={expression.operator} />
          <span className="text-sm text-gray-600">
            {expression.operands.length} operand{expression.operands.length !== 1 ? 's' : ''}
          </span>
        </div>
        
        {expanded && (
          <div className="mt-2">
            {expression.operands.map((operand, index) => (
              <OperandComponent key={index} operand={operand} index={index} />
            ))}
          </div>
        )}
      </div>
    );
  }

  // Fallback for unknown expression types
  return (
    <div className="ml-4 mt-2 flex items-center gap-2 p-2 bg-red-50 border border-red-200 rounded-lg">
      <Zap size={14} className="text-red-500" />
      <span className="text-sm text-red-800">Unknown expression type</span>
    </div>
  );
};