import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, Filter, Check, X, Shield, AlertTriangle, 
  TrendingUp, Activity, BarChart2, DollarSign, ExternalLink, 
  AlertCircle, FileDown, CheckCircle, HelpCircle
} from 'lucide-react';
import { PurchaseItem, LookUpData, BudgetItem, UserContext } from '../types';

interface DashboardTabProps {
  items: PurchaseItem[];
  lookups: LookUpData;
  budgets: BudgetItem[];
  userContext: UserContext;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
  onMarkPaid: (id: number) => void;
}

export default function DashboardTab({
  items,
  lookups,
  budgets,
  userContext,
  onApprove,
  onReject,
  onMarkPaid
}: DashboardTabProps) {
  // Search & Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedPayStatus, setSelectedPayStatus] = useState('');
  const [selectedStatusType, setSelectedStatusType] = useState('');
  const [selectedPuja, setSelectedPuja] = useState('');

  // Chart calculations
  const chartData = useMemo(() => {
    return budgets.map((b) => {
      const actualPaidSpent = items
        .filter(i => i.category === b.category && i.status === 'Actual' && (i.payStatus === 'Accepted' || i.payStatus === 'Paid'))
        .reduce((sum, i) => sum + i.amount, 0);
      const estimateAcceptedSpent = items
        .filter(i => i.category === b.category && i.status === 'Estimate' && i.payStatus === 'Accepted')
        .reduce((sum, i) => sum + i.amount, 0);
      return {
        category: b.category,
        budget: b.budget,
        actual: actualPaidSpent,
        estimate: estimateAcceptedSpent,
      };
    });
  }, [budgets, items]);

  const maxChartValue = useMemo(() => {
    if (chartData.length === 0) return 100;
    const maxVal = Math.max(...chartData.map(d => Math.max(d.budget, d.actual, d.estimate)));
    return maxVal > 0 ? maxVal * 1.1 : 100; // Give some headroom
  }, [chartData]);

  // 1. Calculate Stats Panel
  const stats = useMemo(() => {
    let totalRequested = 0;
    let totalAccepted = 0;
    let totalPaid = 0;
    let totalPending = 0;
    let totalRejected = 0;
    let countEstimates = 0;
    let countActuals = 0;

    items.forEach(item => {
      if (item.payStatus !== 'Rejected') {
        totalRequested += item.amount;
      }
      
      if (item.payStatus === 'Accepted') {
        totalAccepted += item.amount;
      } else if (item.payStatus === 'Paid') {
        totalPaid += item.amount;
      } else if (item.payStatus === 'New') {
        totalPending += item.amount;
      } else if (item.payStatus === 'Rejected') {
        totalRejected += item.amount;
      }

      if (item.status === 'Estimate') {
        countEstimates++;
      } else if (item.status === 'Actual') {
        countActuals++;
      }
    });

    const totalCount = items.length || 1;
    const estimateRatio = (countEstimates / totalCount) * 100;
    const actualRatio = (countActuals / totalCount) * 100;
    const totalBudget = budgets.reduce((sum, b) => sum + b.budget, 0);

    return {
      totalRequested,
      totalAccepted,
      totalPaid,
      totalPending,
      totalRejected,
      estimateRatio,
      actualRatio,
      countEstimates,
      countActuals,
      totalBudget
    };
  }, [items, budgets]);

  // 2. Filter logic
  const filteredItems = useMemo(() => {
    return items.filter(item => {
      // Search matches: Requester Name, Team Lead Name, Description, Associated Puja
      const matchesSearch = 
        item.requester.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.teamLead.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.puja || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.id.toString().includes(searchTerm);

      // Category filter
      const matchesCategory = selectedCategory ? item.category === selectedCategory : true;

      // Puja filter
      const matchesPuja = selectedPuja ? item.puja === selectedPuja : true;

      // PayStatus filter
      let matchesPayStatus = true;
      if (selectedPayStatus) {
        if (selectedPayStatus === 'New/Pending') {
          matchesPayStatus = item.payStatus === 'New';
        } else if (selectedPayStatus === 'Accepted/Approved') {
          matchesPayStatus = item.payStatus === 'Accepted';
        } else if (selectedPayStatus === 'Rejected/Cancelled') {
          matchesPayStatus = item.payStatus === 'Rejected';
        } else {
          matchesPayStatus = item.payStatus === selectedPayStatus;
        }
      }

      // StatusType filter (Estimate vs Actual)
      const matchesStatusType = selectedStatusType ? item.status === selectedStatusType : true;

      return matchesSearch && matchesCategory && matchesPuja && matchesPayStatus && matchesStatusType;
    }).sort((a, b) => b.id - a.id);
  }, [items, searchTerm, selectedCategory, selectedPuja, selectedPayStatus, selectedStatusType]);

  // Pagination states for Payment Ledger / Expense Ledger
  const [pageSize, setPageSize] = useState<number>(25);
  const [currentPage, setCurrentPage] = useState<number>(1);

  // Reset page to 1 when filters or page size change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedCategory, selectedPayStatus, selectedStatusType, selectedPuja, pageSize]);

  const totalPages = Math.ceil(filteredItems.length / pageSize) || 1;
  const paginatedItems = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return filteredItems.slice(startIdx, startIdx + pageSize);
  }, [filteredItems, currentPage, pageSize]);

  // Export Expense Ledger to CSV
  const handleExportCSV = () => {
    if (filteredItems.length === 0) return;

    const headers = [
      'ID',
      'Date',
      'Requester Name',
      'Requester Email',
      'Requester Phone',
      'Team Lead',
      'Puja Event',
      'Category',
      'Sub Category',
      'Description',
      'Amount ($)',
      'Pay To',
      'Payment Mode',
      'Zelle ID / Payment Instructions',
      'Request Type',
      'Status'
    ];

    const escapeCSV = (val: any) => {
      if (val === null || val === undefined) return '""';
      const str = String(val).replace(/"/g, '""');
      return `"${str}"`;
    };

    const rows = filteredItems.map((item) => [
      item.id,
      item.date,
      item.requester,
      item.reqEmail,
      item.reqPhone || '',
      item.teamLead || '',
      item.puja || '',
      item.category || '',
      item.subCategory || '',
      item.description || '',
      item.amount,
      item.payTo || '',
      item.payMode || '',
      item.zelleId || '',
      item.status || '',
      item.payStatus || ''
    ].map(escapeCSV).join(','));

    const csvString = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Houston_Durgabari_Expense_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Helper for Payment Status pill colors
  const getPayStatusStyle = (status: string) => {
    switch (status) {
      case 'New':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Accepted':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Paid':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6" id="dashboard-tab-container">
      
      {/* Role-Based Announcement Banners */}
      {userContext.isObserver ? (
        /* Secretary Observer warning banner */
        <div 
          className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-xl flex items-start gap-3"
          id="observer-warning-banner"
        >
          <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5 animate-pulse" />
          <div>
            <h4 className="text-xs font-bold text-amber-800 uppercase tracking-wide">
              Logged In as Puja Observer (Secretary)
            </h4>
            <p className="text-xs text-amber-700 mt-1 leading-relaxed">
              As an authorized Executive Observer, you have full read access to view purchase lists, search description terms, and analyze budget allocations. However, transaction state controls (Accept/Reject decision buttons) are disabled.
            </p>
          </div>
        </div>
      ) : (
        /* Chairman / Treasurer Active Administrator banner */
        <div 
          className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-xl flex items-start gap-3"
          id="admin-active-banner"
        >
          <Shield className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wide">
              Executive Administrator Session: {userContext.role} Mode
            </h4>
            <p className="text-xs text-emerald-700 mt-1 leading-relaxed">
              You possess full operational authority. You may evaluate, approve, or reject purchase requests in real-time. Changes are appended to the linked central Google Sheet.
            </p>
          </div>
        </div>
      )}

      {/* 1. Summary Statistics Panel */}
      <div className="space-y-4" id="stats-panel">
        {/* Row 1: Primary Transaction Clearing */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Total Accepted */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">
                Total Accepted
              </span>
              <span className="text-2xl font-display font-bold text-emerald-700 mt-1 block">
                ${stats.totalAccepted.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Approved & awaiting final payment
              </span>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-600">
              <CheckCircle className="h-5 w-5" />
            </div>
          </div>

          {/* Total Paid */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-teal-600 uppercase tracking-wider block">
                Total Paid
              </span>
              <span className="text-2xl font-display font-bold text-teal-700 mt-1 block">
                ${stats.totalPaid.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Cleared & disbursed payments
              </span>
            </div>
            <div className="p-3 bg-teal-50 border border-teal-100 rounded-lg text-teal-600">
              <DollarSign className="h-5 w-5" />
            </div>
          </div>

          {/* Total Pending */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
                Awaiting Approval
              </span>
              <span className="text-2xl font-display font-bold text-amber-700 mt-1 block">
                ${stats.totalPending.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Currently in the queue
              </span>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-100 rounded-lg text-amber-600">
              <Activity className="h-5 w-5" />
            </div>
          </div>

          {/* Total Rejected */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">
                Total Rejected
              </span>
              <span className="text-2xl font-display font-bold text-rose-700 mt-1 block">
                ${stats.totalRejected.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Declined request volume
              </span>
            </div>
            <div className="p-3 bg-rose-50 border border-rose-100 rounded-lg text-rose-600">
              <X className="h-5 w-5" />
            </div>
          </div>

        </div>

        {/* Row 2: Secondary Budget Planning */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

          {/* Total Requested */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                Total Requested
              </span>
              <span className="text-2xl font-display font-bold text-slate-900 mt-1 block">
                ${stats.totalRequested.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Cumulative request volume
              </span>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-slate-500">
              <BarChart2 className="h-5 w-5" />
            </div>
          </div>

          {/* Total Budget */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex items-center justify-between">
            <div>
              <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider block">
                Total Budget
              </span>
              <span className="text-2xl font-display font-bold text-indigo-700 mt-1 block">
                ${stats.totalBudget.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                Pre-approved committee limit
              </span>
            </div>
            <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-lg text-indigo-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>

          {/* Estimates vs Actuals Metrics */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                Cost Status Metrics
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-sm font-semibold text-slate-700">
                  {stats.countEstimates} Estimates
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-sm font-semibold text-slate-700">
                  {stats.countActuals} Actuals
                </span>
              </div>
            </div>
            
            <div className="mt-3 space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                <span>Est Ratio</span>
                <span>Act Ratio</span>
              </div>
              {/* Visual ratio bar */}
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden flex">
                <div 
                  className="bg-amber-400 h-full transition-all duration-300" 
                  style={{ width: `${stats.estimateRatio}%` }} 
                  title={`Estimates: ${stats.estimateRatio.toFixed(0)}%`}
                />
                <div 
                  className="bg-emerald-500 h-full transition-all duration-300" 
                  style={{ width: `${stats.actualRatio}%` }}
                  title={`Actuals: ${stats.actualRatio.toFixed(0)}%`}
                />
              </div>
              <div className="flex justify-between text-[9px] font-mono text-slate-400">
                <span>{stats.estimateRatio.toFixed(0)}%</span>
                <span>{stats.actualRatio.toFixed(0)}%</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* 2. Search & Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="filter-bar">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-4.5 w-4.5 text-slate-500" />
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">
            Multi-Filter & Real-time Search
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          
          {/* Real-time search */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Requester, Lead, Purpose, ID..."
              className="w-full pl-9 pr-4 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-800 font-medium"
            />
          </div>

          {/* Filter Puja Type */}
          <select
            value={selectedPuja}
            onChange={(e) => setSelectedPuja(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-700 font-medium font-sans"
          >
            <option value="">All Pujas</option>
            {(lookups.pujas || []).map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>

          {/* Filter Category */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-700 font-medium"
          >
            <option value="">All Categories</option>
            {lookups.categories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          {/* Filter Payment Status */}
          <select
            value={selectedPayStatus}
            onChange={(e) => setSelectedPayStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-700 font-medium"
          >
            <option value="">All Payment Statuses</option>
            <option value="New/Pending">New / Pending</option>
            <option value="Accepted/Approved">Accepted / Approved</option>
            <option value="Rejected/Cancelled">Rejected / Cancelled</option>
            <option value="Paid">Paid</option>
          </select>

          {/* Filter Status Type */}
          <select
            value={selectedStatusType}
            onChange={(e) => setSelectedStatusType(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 focus:border-amber-500 focus:bg-white rounded-lg focus:outline-hidden transition-all text-slate-700 font-medium"
          >
            <option value="">All Cost Types (Est / Act)</option>
            <option value="Estimate">Estimates Only</option>
            <option value="Actual">Actuals Only</option>
          </select>

        </div>

        {/* Clear Filters Helper */}
        {(searchTerm || selectedCategory || selectedPuja || selectedPayStatus || selectedStatusType) && (
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
            <p className="text-xs text-slate-500">
              Showing <strong>{filteredItems.length}</strong> matching transaction{filteredItems.length !== 1 ? 's' : ''} of {items.length} total.
            </p>
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('');
                setSelectedPuja('');
                setSelectedPayStatus('');
                setSelectedStatusType('');
              }}
              className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline flex items-center gap-1"
            >
              Reset All Filters
            </button>
          </div>
        )}
      </div>

      {/* 3. Items Tabular Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="items-grid-card">
        
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4.5 w-4.5 text-slate-500" />
            <h3 className="text-xs font-bold text-slate-800 tracking-wide uppercase">
              Expense Ledger
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 bg-slate-200/70 px-2.5 py-0.5 rounded-full ml-1">
              {filteredItems.length} records
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs flex-wrap">
            <button
              onClick={handleExportCSV}
              disabled={filteredItems.length === 0}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-semibold text-xs rounded-lg shadow-xs transition-all active:scale-95 disabled:pointer-events-none cursor-pointer"
              title="Export current expense ledger to CSV file"
            >
              <FileDown className="h-4 w-4" />
              Export to CSV
            </button>

            <div className="flex items-center gap-1.5 ml-1">
              <span className="text-slate-500 font-medium">Items per page:</span>
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="bg-white border border-slate-300 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-amber-500/20"
              >
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>
        </div>

        {filteredItems.length === 0 ? (
          /* Empty state */
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <div className="p-4 bg-slate-50 rounded-full text-slate-400 border border-slate-100 mb-3">
              <Search className="h-8 w-8" />
            </div>
            <h4 className="text-sm font-semibold text-slate-800">No Purchase Items Found</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
              No transactions match your search criteria. Try removing some filters or enter a different search term.
            </p>
          </div>
        ) : (
          /* Table View */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id="items-table">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4 text-center">ID</th>
                  <th className="py-3 px-4">Submission</th>
                  <th className="py-3 px-4">Requester / Lead</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4 max-w-xs">Description</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Purchaser / Pay To</th>
                  <th className="py-3 px-4 text-center">Type</th>
                  <th className="py-3 px-4 text-center">Pay Status</th>
                  <th className="py-3 px-4 text-right">Executive Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedItems.map((item) => (
                  <tr 
                    key={item.id} 
                    className="hover:bg-slate-50/70 transition-all duration-100 align-middle"
                    id={`row-${item.id}`}
                  >
                    
                    {/* ID */}
                    <td className="py-3.5 px-4 text-center font-mono text-[10px] font-semibold text-slate-400">
                      #{item.id}
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 font-mono text-slate-500 whitespace-nowrap">
                      {item.date}
                    </td>

                    {/* Requester Profile */}
                    <td className="py-3.5 px-4">
                      <div>
                        <p className="font-semibold text-slate-800">{item.requester}</p>
                        <p className="text-[10px] text-slate-400 font-mono truncate">{item.reqEmail}</p>
                        {item.reqPhone && (
                          <p className="text-[10px] text-slate-500 font-mono">{item.reqPhone}</p>
                        )}
                        {item.teamLead && (
                          <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                            Lead: <span className="font-medium text-slate-700">{item.teamLead}</span>
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4 whitespace-nowrap font-sans">
                      <span className="font-medium text-slate-700 block">
                        {item.category}
                        {item.subCategory && <span className="text-slate-400 font-normal"> / {item.subCategory}</span>}
                      </span>
                      {item.puja && (
                        <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200 mt-1 uppercase tracking-wider font-mono">
                          {item.puja}
                        </span>
                      )}
                    </td>

                    {/* Description */}
                    <td className="py-3.5 px-4 max-w-xs text-slate-600 font-sans leading-relaxed">
                      <p className="line-clamp-2" title={item.description}>
                        {item.description}
                      </p>
                      {item.filename && (
                        <div className="flex flex-wrap gap-2.5 mt-1" id="supporting-docs-list">
                          {item.filename.split(',').map((urlStr, index) => {
                            const trimmedUrl = urlStr.trim();
                            if (!trimmedUrl) return null;
                            
                            let label = "Supporting Doc";
                            try {
                              // Handle either proper URL or file path
                              if (trimmedUrl.startsWith('http://') || trimmedUrl.startsWith('https://')) {
                                const urlObj = new URL(trimmedUrl);
                                const fileNameParam = urlObj.searchParams.get("fileName");
                                if (fileNameParam) {
                                  label = fileNameParam;
                                } else {
                                  const pathParts = urlObj.pathname.split('/');
                                  const lastPart = pathParts[pathParts.length - 1];
                                  if (lastPart && lastPart.includes('.')) {
                                    label = decodeURIComponent(lastPart);
                                  }
                                }
                              } else {
                                label = trimmedUrl;
                              }
                            } catch (e) {
                              label = trimmedUrl;
                            }
                            
                            if (label.length > 25) {
                              label = label.substring(0, 22) + "...";
                            }
                            
                            return (
                              <a 
                                key={index}
                                href={trimmedUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[10px] text-amber-700 hover:text-amber-800 font-bold hover:underline"
                                title={trimmedUrl}
                              >
                                <ExternalLink className="h-2.5 w-2.5" />
                                {label}
                              </a>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    {/* Amount */}
                    <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>

                    {/* Purchaser / Pay To */}
                    <td className="py-3.5 px-4 text-slate-700 leading-snug font-sans">
                      <span className="font-semibold block">{item.purchaser}</span>
                      {item.payTo && item.payTo !== item.purchaser && (
                        <span className="block text-[10px] text-slate-400">Pay To: {item.payTo}</span>
                      )}
                    </td>

                    {/* Cost Type Status (Estimate vs Actual) */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <div className="flex flex-col items-center">
                        <span className={`inline-flex px-1.5 py-0.5 rounded-sm text-[10px] font-semibold ${
                          item.status === 'Actual' 
                            ? 'bg-emerald-100 text-emerald-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {item.status}
                        </span>
                        {item.status === 'Actual' && item.estimateId && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold text-indigo-700 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-200 mt-1" title={`Linked to Estimate #${item.estimateId}`}>
                            Linked Est #{item.estimateId}
                          </span>
                        )}
                        {item.status === 'Estimate' && (() => {
                          const linkedActuals = items.filter(i => i.status === 'Actual' && Number(i.estimateId) === Number(item.id));
                          if (linkedActuals.length === 0) return null;
                          return (
                            <span className="inline-flex items-center gap-0.5 text-[9px] font-mono font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200 mt-1" title={`Linked to Actual Payment #${linkedActuals.map(a => a.id).join(', #')}`}>
                              Linked Actual #{linkedActuals.map(a => a.id).join(', #')}
                            </span>
                          );
                        })()}
                      </div>
                    </td>

                    {/* Payment Status Pill */}
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-bold border ${getPayStatusStyle(item.payStatus)}`}>
                        {item.payStatus}
                      </span>
                    </td>

                    {/* Executive Action Cell */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      
                      {userContext.isObserver ? (
                        /* Read Only Observer View */
                        <span className="text-[10px] text-slate-400 font-semibold uppercase italic select-none">
                          Read Only
                        </span>
                      ) : (
                        /* Executive Control View */
                        <div className="flex items-center justify-end gap-1.5">
                          {item.payStatus === 'New' ? (
                            <>
                              {/* ACCEPT BUTTON */}
                              <button
                                onClick={() => onApprove(item.id)}
                                className="p-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-lg transition-all active:scale-90 hover:scale-105"
                                title="Approve Request"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              
                              {/* REJECT BUTTON */}
                              <button
                                onClick={() => onReject(item.id)}
                                className="p-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 rounded-lg transition-all active:scale-90 hover:scale-105"
                                title="Reject / Cancel"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          ) : item.payStatus === 'Accepted' && item.status === 'Actual' ? (
                            <div className="flex items-center gap-2">
                              {/* Action to transition Accepted -> Paid (Only for Executive Admins) */}
                              <button
                                onClick={() => onMarkPaid(item.id)}
                                className="px-2.5 py-1 text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md transition-all active:scale-90"
                              >
                                Pay Now
                              </button>
                              <span className="text-[10px] px-2 py-0.5 rounded-sm bg-slate-100 text-slate-400 font-semibold uppercase tracking-wider select-none">
                                APPROVED
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] px-2 py-0.5 rounded-sm bg-slate-100 text-slate-400 font-semibold uppercase tracking-wider select-none">
                              PROCESSED
                            </span>
                          )}
                        </div>
                      )}

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Pagination Controls Footer */}
            <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-slate-500 font-medium">Page size:</span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(Number(e.target.value))}
                    className="bg-white border border-slate-300 rounded-lg px-2 py-1 text-xs font-bold text-slate-700 shadow-2xs focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  >
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
                <span className="text-slate-500 font-medium">
                  Showing {filteredItems.length === 0 ? 0 : (currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, filteredItems.length)} of {filteredItems.length} records
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-lg shadow-2xs hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                <span className="font-semibold text-slate-700 text-xs px-2">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage >= totalPages}
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-semibold text-xs rounded-lg shadow-2xs hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* 4. Puja Budgets Tracking Board (Using Budget sheet tab data) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs" id="budgets-board">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-4.5 w-4.5 text-slate-500" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Puja Budget & Spent Allocation
            </h3>
          </div>
          <span className="text-[11px] font-semibold text-slate-400">
            Source: Sheet tab 'Budget'
          </span>
        </div>

        <p className="text-xs text-slate-500 mb-4 -mt-1 leading-relaxed">
          The progress bars track funds actively spent or cleared (status: <strong>Accepted</strong> or <strong>Paid</strong>) against the predefined category limits set in the Budget sheet. Awaiting items are excluded from spend calculations to maintain ledger accuracy.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(() => {
            const linkedEstimateIds = new Set(
              items
                .filter(i => i.status === 'Actual' && i.estimateId && (i.payStatus === 'Accepted' || i.payStatus === 'Paid'))
                .map(i => i.estimateId)
            );
            return budgets.map((budget) => {
              const actualSpent = items.filter(i => i.category === budget.category && (i.payStatus === 'Accepted' || i.payStatus === 'Paid') && i.status === 'Actual').reduce((s, i) => s + i.amount, 0);
              const estimateSpent = items.filter(i => i.category === budget.category && i.payStatus === 'Accepted' && i.status === 'Estimate' && !linkedEstimateIds.has(i.id)).reduce((s, i) => s + i.amount, 0);
              const totalSpent = actualSpent + estimateSpent;

            const actualPct = budget.budget > 0 ? (actualSpent / budget.budget) * 100 : 0;
            const estimatePct = budget.budget > 0 ? (estimateSpent / budget.budget) * 100 : 0;
            const totalPct = budget.budget > 0 ? (totalSpent / budget.budget) * 100 : 0;

            const actualBarWidth = Math.min(actualPct, 100);
            const estimateBarWidth = Math.min(estimatePct, 100);
            const totalBarWidth = Math.min(totalPct, 100);

            const actualIsOver = actualSpent > budget.budget;
            const estimateIsOver = estimateSpent > budget.budget;
            const totalIsOver = totalSpent > budget.budget;

            return (
              <div 
                key={budget.category} 
                className="bg-slate-50/50 border border-slate-150 rounded-xl p-4 flex flex-col justify-between hover:shadow-2xs transition-all"
                id={`budget-card-${budget.category.replace(/\s+/g, '-')}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-2 gap-2">
                    <h4 className="text-xs font-bold text-slate-800 line-clamp-1" title={budget.category}>{budget.category}</h4>
                    <span className="text-[10px] text-slate-500 shrink-0"><span className="font-bold text-slate-600">Budget:</span> <span className="font-bold font-mono text-slate-800">${Math.round(budget.budget).toLocaleString('en-US')}</span></span>
                  </div>
                  
                  <div className="space-y-2.5">
                    {/* Actual Spent Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="font-medium text-slate-500">Actual:</span>
                        <span className="font-mono font-bold text-emerald-600">${Math.round(actualSpent).toLocaleString('en-US')} ({actualPct.toFixed(0)}%)</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${actualIsOver ? 'bg-red-500' : actualPct > 80 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                          style={{ width: `${actualBarWidth}%` }}
                        />
                      </div>
                    </div>

                    {/* Estimate Spent Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="font-medium text-slate-500">Estimate:</span>
                        <span className="font-mono font-bold text-amber-600">${Math.round(estimateSpent).toLocaleString('en-US')} ({estimatePct.toFixed(0)}%)</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${estimateIsOver ? 'bg-red-500' : estimatePct > 80 ? 'bg-amber-500' : 'bg-amber-400'}`} 
                          style={{ width: `${estimateBarWidth}%` }}
                        />
                      </div>
                    </div>

                    {/* Total (Actual + Estimate) Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px]">
                        <span className="font-medium text-slate-500">Total (Actual + Est):</span>
                        <span className={`font-mono font-bold ${totalIsOver ? 'text-red-600' : 'text-indigo-600'}`}>${Math.round(totalSpent).toLocaleString('en-US')} ({totalPct.toFixed(0)}%)</span>
                      </div>
                      <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${totalIsOver ? 'bg-red-500 animate-pulse' : totalPct > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`} 
                          style={{ width: `${totalBarWidth}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          });
        })()}
        </div>

      </div>

      {/* 5. Puja Budgets vs. Actual Spent Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs mt-6" id="budgets-chart-panel">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 mb-4 gap-2">
          <div className="flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-slate-500 shrink-0" />
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Category-Wise Budget vs. Actual Spent Chart
            </h3>
          </div>
          <div className="flex items-center gap-4 text-[10px] font-semibold">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-indigo-500 rounded-sm" />
              <span className="text-slate-600">Budget Limit</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-emerald-500 rounded-sm" />
              <span className="text-slate-600">Actual Spent (Accepted/Paid)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 bg-amber-500 rounded-sm" />
              <span className="text-slate-600">Accepted Estimate</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-6 leading-relaxed">
          This side-by-side bar chart visualizes the allocated budget limit against actual finalized payments (type: <strong>Actual</strong>, status: <strong>Accepted</strong> or <strong>Paid</strong>) and accepted estimates (type: <strong>Estimate</strong>, status: <strong>Accepted</strong>) across all core categories.
        </p>

        {/* Chart Container */}
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[600px] h-[320px] relative mt-4 flex flex-col justify-between">
            {/* Y-Axis Gridlines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none border-l border-b border-slate-200 pl-10 pb-8">
              {[1, 0.75, 0.5, 0.25, 0].map((ratio, idx) => {
                const val = maxChartValue * ratio;
                return (
                  <div key={idx} className="w-full flex items-center relative h-0">
                    <span className="absolute left-0 -translate-x-full pr-2 text-[10px] font-mono text-slate-400 font-bold">
                      ${Math.round(val).toLocaleString('en-US')}
                    </span>
                    {ratio > 0 && <div className="w-full border-t border-dashed border-slate-150" />}
                  </div>
                );
              })}
            </div>

            {/* Bars Area */}
            <div className="flex-1 flex justify-around items-end pl-10 pr-4 pb-8 z-10">
              {chartData.map((d) => {
                const budgetHeightPct = maxChartValue > 0 ? (d.budget / maxChartValue) * 100 : 0;
                const actualHeightPct = maxChartValue > 0 ? (d.actual / maxChartValue) * 100 : 0;
                const estimateHeightPct = maxChartValue > 0 ? (d.estimate / maxChartValue) * 100 : 0;

                return (
                  <div key={d.category} className="flex flex-col items-center group relative w-full px-1">
                    <div className="flex items-end gap-1 h-[200px] justify-center w-full">
                      {/* Budget Bar */}
                      <div 
                        className="w-6 bg-indigo-500 hover:bg-indigo-600 rounded-t-sm transition-all relative group/bar flex items-end justify-center"
                        style={{ height: `${Math.max(budgetHeightPct, 2)}%` }}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-slate-800 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                          Budget: ${Math.round(d.budget).toLocaleString('en-US')}
                        </div>
                      </div>

                      {/* Actual Bar */}
                      <div 
                        className="w-6 bg-emerald-500 hover:bg-emerald-600 rounded-t-sm transition-all relative group/bar flex items-end justify-center"
                        style={{ height: `${Math.max(actualHeightPct, 2)}%` }}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-slate-800 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                          Actual: ${Math.round(d.actual).toLocaleString('en-US')}
                        </div>
                      </div>

                      {/* Estimate Bar */}
                      <div 
                        className="w-6 bg-amber-500 hover:bg-amber-600 rounded-t-sm transition-all relative group/bar flex items-end justify-center"
                        style={{ height: `${Math.max(estimateHeightPct, 2)}%` }}
                      >
                        {/* Tooltip */}
                        <div className="absolute bottom-full mb-1 bg-slate-800 text-white text-[9px] font-mono font-bold px-1.5 py-0.5 rounded shadow-sm opacity-0 group-hover/bar:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
                          Accepted Est: ${Math.round(d.estimate).toLocaleString('en-US')}
                        </div>
                      </div>
                    </div>

                    {/* X-Axis Category Label */}
                    <div className="absolute top-[205px] text-center w-full">
                      <span className="text-[10px] font-bold text-slate-600 block truncate px-1" title={d.category}>
                        {d.category}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 block">
                        {d.actual > d.budget ? (
                          <span className="text-red-500 font-bold">Over Budget</span>
                        ) : d.budget > 0 ? (
                          `${((d.actual / d.budget) * 100).toFixed(0)}% spent`
                        ) : (
                          'No budget'
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        </div>
      </div>

    </div>
  );
}
