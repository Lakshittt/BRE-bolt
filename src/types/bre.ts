// Updated BRE Schema Types
export interface Rule {
  name?: string;
  active: boolean;
  expression: Expression | string | RuleReference;
  action?: Action;
  id?: string; // For internal tracking
  description?: string; // For UI purposes
  lastModified?: string; // For UI purposes
  priority?: number; // For UI purposes
}

export interface ComplexExpression {
  operator: 'AND' | 'OR' | 'NOT' | 'UNTIL_TRUE';
  operands: (Rule | RuleReference | string)[];
}

export interface RuleReference {
  ruleRef: string;
}

export interface Action {
  name: string;
  method: 'POST' | 'PUT' | 'DELETE';
  url: string;
  body?: Record<string, any>;
  fuseType?: string;
}

// Union type for expressions
export type Expression = ComplexExpression | string | RuleReference;

// Helper type guards
export const isComplexExpression = (expr: Expression): expr is ComplexExpression => {
  return typeof expr === 'object' && 'operator' in expr && 'operands' in expr;
};

export const isRuleReference = (expr: Expression): expr is RuleReference => {
  return typeof expr === 'object' && 'ruleRef' in expr;
};

export const isRule = (operand: Rule | RuleReference | string): operand is Rule => {
  return typeof operand === 'object' && 'active' in operand;
};

// Main BRE Data structure
export interface BREData {
  rules: Rule[];
  metadata?: {
    version?: string;
    lastUpdated?: string;
    totalRules?: number;
  };
}

// Tree node for visualization
export interface TreeNode {
  key: string;
  value: any;
  path: string;
  level: number;
  type: 'object' | 'array' | 'primitive' | 'boolean' | 'rule' | 'expression' | 'action';
  children?: TreeNode[];
}