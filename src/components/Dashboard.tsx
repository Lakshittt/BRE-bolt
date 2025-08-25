import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  RotateCcw,
  Database,
  Activity,
  BarChart3,
  Settings,
  Menu,
  Zap
} from 'lucide-react';
import { BREData, Rule } from '../types/bre';
import { RuleBlockCard } from './RuleBlockCard';
import { StatusBadge } from './StatusBadge';

interface DashboardProps {
  data: BREData;
}

type SortOption = 'name' | 'status' | 'priority' | 'modified';
type FilterOption = 'all' | 'active' | 'inactive' | 'hasAction';

export const Dashboard: React.FC<DashboardProps> = ({ data }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('name');
  const [filterBy, setFilterBy] = useState<FilterOption>('all');

  const stats = useMemo(() => {
    const total = data.rules.length;
    const active = data.rules.filter(rule => rule.active).length;
    const inactive = total - active;
    const withActions = data.rules.filter(rule => rule.action).length;
    
    return { total, active, inactive, withActions };
  }, [data.rules]);

  const filteredAndSortedRules = useMemo(() => {
    let filtered = data.rules.filter(rule => {
      const matchesSearch = (rule.name && rule.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           (rule.description && rule.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                           (rule.id && rule.id.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesFilter = filterBy === 'all' || 
                           (filterBy === 'active' && rule.active) ||
                           (filterBy === 'inactive' && !rule.active) ||
                           (filterBy === 'hasAction' && rule.action);
      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'name':
          const nameA = a.name || a.id || '';
          const nameB = b.name || b.id || '';
          return nameA.localeCompare(nameB);
        case 'status':
          return Number(b.active) - Number(a.active);
        case 'priority':
          return (b.priority || 0) - (a.priority || 0);
        case 'modified':
          if (!a.lastModified && !b.lastModified) return 0;
          if (!a.lastModified) return 1;
          if (!b.lastModified) return -1;
          return new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime();
        default:
          return 0;
      }
    });

    return filtered;
  }, [data.rules, searchTerm, sortBy, filterBy]);

  const clearFilters = () => {
    setSearchTerm('');
    setSortBy('name');
    setFilterBy('all');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <BarChart3 size={20} className="text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Business Rules Engine</h1>
              </div>
            </div>
            
            {data.metadata && (
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span>Version: {data.metadata.version}</span>
                {data.metadata.lastUpdated && (
                  <span>Updated: {new Date(data.metadata.lastUpdated).toLocaleDateString()}</span>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Settings size={24} className="text-blue-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.total}</h3>
                <p className="text-gray-600">Total Rules</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Activity size={24} className="text-green-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.active}</h3>
                <p className="text-gray-600">Active Rules</p>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                <Menu size={24} className="text-gray-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.inactive}</h3>
                <p className="text-gray-600">Inactive Rules</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Zap size={24} className="text-purple-600" />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900">{stats.withActions}</h3>
                <p className="text-gray-600">With Actions</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            <div className="flex flex-col sm:flex-row gap-4 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search rules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div className="flex gap-3">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="name">Sort by Name</option>
                  <option value="status">Sort by Status</option>
                  <option value="priority">Sort by Priority</option>
                  <option value="modified">Sort by Modified</option>
                </select>
                
                <select
                  value={filterBy}
                  onChange={(e) => setFilterBy(e.target.value as FilterOption)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Rules</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                  <option value="hasAction">With Actions</option>
                </select>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {(searchTerm || sortBy !== 'name' || filterBy !== 'all') && (
                <button
                  onClick={clearFilters}
                  className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <RotateCcw size={14} />
                  Clear Filters
                </button>
              )}
              
              <div className="text-sm text-gray-600">
                Showing {filteredAndSortedRules.length} of {stats.total} rules
              </div>
            </div>
          </div>
        </div>

        {/* Rule Blocks */}
        <div className="space-y-6">
          {filteredAndSortedRules.map((rule, index) => (
            <RuleBlockCard
              key={rule.id || index}
              rule={rule}
              index={data.rules.indexOf(rule)}
            />
          ))}
        </div>

        {filteredAndSortedRules.length === 0 && (
          <div className="text-center py-12">
            <Settings size={48} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No rules found</h3>
            <p className="text-gray-600">Try adjusting your search or filter criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};