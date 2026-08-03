import React, { useState, useEffect } from 'react';
import { 
  Sparkles, CheckCircle2, XCircle, AlertTriangle, ShieldCheck, 
  ArrowRight, Heart, RefreshCw 
} from 'lucide-react';
import Header from './components/Header';
import FormTab from './components/FormTab';
import DashboardTab from './components/DashboardTab';
import AdminPanel from './components/AdminPanel';
import { GoogleSheetsSimulator } from './utils/googleSheetsSimulator';
import { PurchaseItem, UserContext, LookUpData, BudgetItem, EmailNotification } from './types';

// Read standalone content files for the Admin Code tabs
import CodeGsRaw from '../Code.gs?raw';
import IndexHtmlRaw from '../Index.html?raw';

export default function App() {
  // Navigation & Settings State
  const [currentTab, setCurrentTab] = useState<string>('input');
  const [simulatedEmail, setSimulatedEmail] = useState<string>('ghosedhdbs@gmail.com'); // Default logged in as Chairman for easy testing
  const [userContext, setUserContext] = useState<UserContext>({
    email: 'ghosedhdbs@gmail.com',
    role: 'Chairman',
    isObserver: false,
    isExecutive: true
  });

  // Database Data States
  const [items, setItems] = useState<PurchaseItem[]>([]);
  const [lookups, setLookups] = useState<LookUpData>({
    categories: [],
    statuses: [],
    payStatuses: [],
    purchasers: [],
    pujas: []
  });
  const [budgets, setBudgets] = useState<BudgetItem[]>([]);
  const [emails, setEmails] = useState<EmailNotification[]>([]);
  const [rbacList, setRbacList] = useState<{ role: string; email: string }[]>([]);

  // Live Sheet Integrations
  const [useRealAppsScript, setUseRealAppsScript] = useState<boolean>(false);
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>('');

  // Chairman quick email action parameter states
  const [quickActionProcessed, setQuickActionProcessed] = useState<{
    processed: boolean;
    success: boolean;
    id: number;
    action: string;
    message: string;
  } | null>(null);

  // Initialize and load simulation data
  useEffect(() => {
    GoogleSheetsSimulator.initialize();
    
    // Load config
    const apiConfig = GoogleSheetsSimulator.getApiConfig();
    setUseRealAppsScript(apiConfig.useRealAppsScript);
    setAppsScriptUrl(apiConfig.appsScriptUrl);

    // Load data
    refreshData();

    // Automatically sync latest lookups and items from live Google Sheet if connected
    if (apiConfig.useRealAppsScript && apiConfig.appsScriptUrl) {
      GoogleSheetsSimulator.fetchAndSyncLiveSheet(apiConfig.appsScriptUrl)
        .then((res) => {
          if (res.success) {
            refreshData();
          }
        })
        .catch(() => {});
    }

    // Check for Chairman quick email actions in URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const actionParam = urlParams.get('action');
    const idParam = urlParams.get('id');

    if (actionParam && idParam) {
      const idNum = parseInt(idParam, 10);
      const targetStatus = (actionParam === 'accept' || actionParam === 'approve') ? 'Accepted' : 'Rejected';
      
      const result = GoogleSheetsSimulator.updateItemStatus(idNum, targetStatus);
      
      setQuickActionProcessed({
        processed: true,
        success: result.success,
        id: idNum,
        action: targetStatus,
        message: result.message
      });

      // Refresh data to show changes
      refreshData();
    }
  }, []);

  // Recalculate context when email changes
  useEffect(() => {
    const context = GoogleSheetsSimulator.getUserRole(simulatedEmail);
    setUserContext(context);
  }, [simulatedEmail]);

  // Sync API config back to simulator storage
  useEffect(() => {
    GoogleSheetsSimulator.saveApiConfig(useRealAppsScript, appsScriptUrl);
  }, [useRealAppsScript, appsScriptUrl]);

  // Check if active user is Netlify project team owner ('ghosed')
  const isProjectOwner = Boolean(
    (simulatedEmail && simulatedEmail.toLowerCase().includes('ghosed')) ||
    (userContext?.email && userContext.email.toLowerCase().includes('ghosed'))
  );

  // Auto-redirect away from developer tab if not project owner
  useEffect(() => {
    if (currentTab === 'developer' && !isProjectOwner) {
      setCurrentTab('input');
    }
  }, [currentTab, isProjectOwner]);

  // Refreshes data state from localStorage
  const refreshData = () => {
    setItems(GoogleSheetsSimulator.getItems());
    setLookups(GoogleSheetsSimulator.getLookup());
    setBudgets(GoogleSheetsSimulator.getBudgets());
    setRbacList(GoogleSheetsSimulator.getRBAC());
    setEmails(GoogleSheetsSimulator.getEmails());
  };

  // Manual sync trigger from AdminPanel
  const handleSyncLiveSheet = async () => {
    const res = await GoogleSheetsSimulator.fetchAndSyncLiveSheet(appsScriptUrl);
    if (res.success) {
      refreshData();
    }
    return { success: res.success, message: res.message };
  };

  // Submit request trigger (FormData)
  const handleFormSubmission = (formData: Omit<PurchaseItem, 'id' | 'date' | 'payStatus' | 'timestamp'>) => {
    // Save to simulator
    GoogleSheetsSimulator.addPurchaseRequest(formData);
    
    // If real Apps Script URL is set, we can asynchronously attempt a fetch request to log to their live spreadsheet!
    if (useRealAppsScript && appsScriptUrl) {
      try {
        fetch(appsScriptUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            action: 'submit',
            data: formData
          })
        }).catch(err => console.error("Live integration sync issue: ", err));
      } catch (err) {
        console.error("Live fetch request error: ", err);
      }
    }

    refreshData();
  };

  // Approval controls
  const handleApprove = (id: number) => {
    GoogleSheetsSimulator.updateItemStatus(id, 'Accepted');
    
    if (useRealAppsScript && appsScriptUrl) {
      fetch(`${appsScriptUrl}?action=accept&id=${id}`, { mode: 'no-cors' })
        .catch(err => console.error("Live update issue:", err));
    }

    refreshData();
  };

  const handleReject = (id: number) => {
    GoogleSheetsSimulator.updateItemStatus(id, 'Rejected');

    if (useRealAppsScript && appsScriptUrl) {
      fetch(`${appsScriptUrl}?action=reject&id=${id}`, { mode: 'no-cors' })
        .catch(err => console.error("Live update issue:", err));
    }

    refreshData();
  };

  const handleMarkPaid = (id: number) => {
    GoogleSheetsSimulator.updateItemStatus(id, 'Paid');

    if (useRealAppsScript && appsScriptUrl) {
      fetch(`${appsScriptUrl}?action=paid&id=${id}`, { mode: 'no-cors' })
        .catch(err => console.error("Live update issue:", err));
    }

    refreshData();
  };

  const handleClearEmails = () => {
    GoogleSheetsSimulator.clearEmails();
    refreshData();
  };

  // Clear query parameters and dismiss Chairman action overlay
  const handleDismissOverlay = () => {
    setQuickActionProcessed(null);
    window.history.replaceState({}, document.title, window.location.pathname);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-amber-500/20 selection:text-amber-900" id="app-root">
      
      {/* 1. Quick Action Interceptor Landing Page (Simulates Apps Script doGet response) */}
      {quickActionProcessed && (
        <div className="fixed inset-0 bg-slate-900/90 backdrop-blur-md z-50 flex items-center justify-center p-4" id="quick-action-interceptor">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Top Amber Accents */}
            <div className="h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 w-full" />
            
            <div className="p-8 text-center space-y-5">
              {quickActionProcessed.success ? (
                <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 border border-emerald-100 rounded-full flex items-center justify-center shadow-xs">
                  <ShieldCheck className="h-8 w-8 text-emerald-600" />
                </div>
              ) : (
                <div className="mx-auto w-16 h-16 bg-rose-50 text-rose-600 border border-rose-100 rounded-full flex items-center justify-center shadow-xs">
                  <AlertTriangle className="h-8 w-8 text-rose-500 animate-bounce" />
                </div>
              )}

              <div className="space-y-1.5">
                <h2 className="text-xl font-display font-bold text-slate-950">
                  {quickActionProcessed.success ? 'Chairman Action Logged' : 'Operation Failed'}
                </h2>
                <p className="text-xs text-slate-500 font-medium tracking-wide uppercase font-mono">
                  Google Apps Script Security URL Callback
                </p>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                {quickActionProcessed.success ? (
                  <>
                    Dear Chairman, the purchase request ID <strong className="font-mono text-slate-950">#{quickActionProcessed.id}</strong> has been successfully processed. The spreadsheet ledger was updated to <strong className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded-sm border border-amber-200">{quickActionProcessed.action}</strong> status.
                  </>
                ) : (
                  <>
                    There was a problem updating the transaction. {quickActionProcessed.message}
                  </>
                )}
              </p>

              <button
                onClick={handleDismissOverlay}
                className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>Continue to Ledger Web App</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Web App Shell Header */}
      <Header 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        userContext={userContext}
        simulatedEmail={simulatedEmail}
        setSimulatedEmail={setSimulatedEmail}
        rbacList={rbacList}
      />

      {/* 3. Main Workspace Area */}
      <main className="flex-grow max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8" id="main-content">
        
        {/* User Input Tab */}
        {currentTab === 'input' && (
          <FormTab 
            lookups={lookups} 
            onSubmit={handleFormSubmission}
            defaultRequesterEmail={simulatedEmail}
          />
        )}

        {/* Items Dashboard Tab (Protected view) */}
        {currentTab === 'dashboard' && userContext.isExecutive && (
          <DashboardTab 
            items={items}
            lookups={lookups}
            budgets={budgets}
            userContext={userContext}
            onApprove={handleApprove}
            onReject={handleReject}
            onMarkPaid={handleMarkPaid}
          />
        )}

        {/* Developer Sandbox Tab - Restricted to project team owner ('ghosed') */}
        {currentTab === 'developer' && isProjectOwner && (
          <AdminPanel 
            emails={emails}
            onClearEmails={handleClearEmails}
            codeGsContent={CodeGsRaw}
            indexHtmlContent={IndexHtmlRaw}
            onRefreshItems={refreshData}
            appsScriptUrl={appsScriptUrl}
            setAppsScriptUrl={setAppsScriptUrl}
            useRealAppsScript={useRealAppsScript}
            setUseRealAppsScript={setUseRealAppsScript}
            onSyncLiveSheet={handleSyncLiveSheet}
          />
        )}

      </main>

      {/* 4. Elegant footer */}
      <footer className="bg-slate-900 text-slate-500 text-center py-6 text-[11px] border-t border-slate-800" id="app-footer">
        <p>&copy; 2026 Houston Durgabari Society. All Rights Reserved. Built as central web portal extension.</p>
      </footer>

    </div>
  );
}
