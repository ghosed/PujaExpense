import React, { useState } from 'react';
import { 
  FileCode, Terminal, Mail, Settings, Check, Copy, 
  Sparkles, List, Info, Database, HelpCircle, RefreshCw, Trash2 
} from 'lucide-react';
import { EmailNotification } from '../types';

interface AdminPanelProps {
  emails: EmailNotification[];
  onClearEmails: () => void;
  codeGsContent: string;
  indexHtmlContent: string;
  onRefreshItems: () => void;
  appsScriptUrl: string;
  setAppsScriptUrl: (url: string) => void;
  useRealAppsScript: boolean;
  setUseRealAppsScript: (val: boolean) => void;
  onSyncLiveSheet: () => Promise<{ success: boolean; message: string }>;
}

export default function AdminPanel({
  emails,
  onClearEmails,
  codeGsContent,
  indexHtmlContent,
  onRefreshItems,
  appsScriptUrl,
  setAppsScriptUrl,
  useRealAppsScript,
  setUseRealAppsScript,
  onSyncLiveSheet
}: AdminPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<'inbox' | 'code-gs' | 'index-html' | 'guide'>('guide');
  const [selectedEmail, setSelectedEmail] = useState<EmailNotification | null>(null);
  const [copiedGs, setCopiedGs] = useState(false);
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{ success?: boolean; message?: string } | null>(null);

  // Set default selected email if there is one on load
  React.useEffect(() => {
    if (emails.length > 0 && !selectedEmail) {
      setSelectedEmail(emails[0]);
    }
  }, [emails]);

  // Handle Copy to Clipboard
  const copyToClipboard = (text: string, type: 'gs' | 'html') => {
    navigator.clipboard.writeText(text);
    if (type === 'gs') {
      setCopiedGs(true);
      setTimeout(() => setCopiedGs(false), 2000);
    } else {
      setCopiedHtml(true);
      setTimeout(() => setCopiedHtml(false), 2000);
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden" id="admin-panel-container">
      
      {/* Tab select Header */}
      <div className="border-b border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-2">
          <Terminal className="h-5 w-5 text-slate-500" />
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Apps Script Developer Console</h3>
            <p className="text-[11px] text-slate-500 font-medium mt-0.5">
              Simulate inbox notifications, inspect generated scripts, and configure Live integrations.
            </p>
          </div>
        </div>

        {/* Action sub tabs */}
        <div className="flex flex-wrap items-center gap-1">
          <button
            onClick={() => setActiveSubTab('inbox')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeSubTab === 'inbox' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5" />
              <span>Simulated Inbox ({emails.length})</span>
            </div>
          </button>

          <button
            onClick={() => setActiveSubTab('code-gs')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeSubTab === 'code-gs' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <FileCode className="h-3.5 w-3.5" />
              <span>Code.gs</span>
            </div>
          </button>

          <button
            onClick={() => setActiveSubTab('index-html')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeSubTab === 'index-html' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <FileCode className="h-3.5 w-3.5" />
              <span>Index.html</span>
            </div>
          </button>

          <button
            onClick={() => setActiveSubTab('guide')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              activeSubTab === 'guide' 
                ? 'bg-slate-900 text-white shadow-sm' 
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
            }`}
          >
            <div className="flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5" />
              <span>Setup Guide</span>
            </div>
          </button>
        </div>
      </div>

      {/* Persistent Live Google Sheets Bridge Configuration (always visible across all sub-tabs) */}
      <div className="px-6 pt-6">
        <div className="border-2 border-amber-300 rounded-xl p-5 bg-amber-50/40 shadow-xs">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2 mb-3">
            <Database className="h-4 w-4 text-amber-600" />
            Live Google Sheets Bridge Configuration
          </h4>
          
          <div className="space-y-4 text-xs">
            <p className="text-slate-600 leading-relaxed">
              By default, this web app runs in a fully functional local-sandbox mode utilizing a <strong>Google Sheets localStorage Simulator</strong>. You can connect it directly to your real live spreadsheet by deploying the script from the <strong>Code.gs</strong> tab and providing your Web App URL below!
            </p>

            <div className="flex items-center gap-5 mt-4 border-t border-amber-200/60 pt-3">
              <label className="flex items-center gap-2 cursor-pointer group font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={useRealAppsScript}
                  onChange={(e) => setUseRealAppsScript(e.target.checked)}
                  className="h-4.5 w-4.5 text-amber-500 rounded border-slate-300 focus:ring-amber-500"
                />
                <span>Connect Live Google Sheet (Apps Script Integration)</span>
              </label>
            </div>

            {useRealAppsScript && (
              <div className="p-4 bg-white border border-slate-200 rounded-lg space-y-3 mt-2 animate-in slide-in-from-top-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1" htmlFor="script-url">
                    Google Apps Script Deployed Web App URL
                  </label>
                  <input
                    type="url"
                    id="script-url"
                    value={appsScriptUrl}
                    onChange={(e) => setAppsScriptUrl(e.target.value)}
                    placeholder="https://script.google.com/macros/s/AKfycb..._your_deployed_id_.../exec"
                    className="w-full px-3 py-2 border border-slate-200 rounded-md focus:border-amber-500 focus:outline-hidden text-xs font-mono text-slate-800 bg-slate-50/50"
                  />
                  <p className="text-[10px] text-slate-400 font-medium mt-1">
                    Ensure the Apps Script is deployed under 'Deploy as Web App' with 'Execute as: Me' and 'Who has access: Anyone'.
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsSyncing(true);
                      setSyncStatus(null);
                      try {
                        const result = await onSyncLiveSheet();
                        setSyncStatus(result);
                      } catch (e: any) {
                        setSyncStatus({ success: false, message: e.message || 'Error syncing data.' });
                      } finally {
                        setIsSyncing(false);
                      }
                    }}
                    disabled={isSyncing || !appsScriptUrl.trim()}
                    className="px-4 py-2 bg-amber-600 hover:bg-amber-700 disabled:bg-slate-300 text-white font-semibold rounded-lg text-xs flex items-center gap-2 shadow-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className={`h-4 w-4 ${isSyncing ? 'animate-spin' : ''}`} />
                    <span>{isSyncing ? 'Syncing with Google Sheet...' : 'Save & Sync Live Spreadsheet Data'}</span>
                  </button>
                  <span className="text-[11px] text-slate-500">
                    Click to import all Expense Categories, Budgets, and Items from your Google Sheet.
                  </span>
                </div>

                {syncStatus && (
                  <div className={`p-3 rounded-lg text-xs font-medium flex items-start gap-2 ${
                    syncStatus.success 
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}>
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <div>{syncStatus.message}</div>
                      {!syncStatus.success && (
                        <div className="text-[10px] mt-1 text-amber-700">
                          Tip: Ensure you deployed the latest <code>Code.gs</code> as a New Version in Google Apps Script.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Body per Sub-Tab */}
      <div className="p-6">
        
        {/* Sub-Tab 1: Simulated Inbox */}
        {activeSubTab === 'inbox' && (
          <div className="space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-amber-50/40 border border-amber-200/60 p-4 rounded-xl">
              <div>
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
                  Committee Workflow Tester
                </h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  Every submission triggers 4 automated HTML notification emails (Requester, Team Lead, Treasurer Audit, and Chairman Decision). You can preview them below, open attachments, and click the decision links to test approvals instantly!
                </p>
              </div>
              {emails.length > 0 && (
                <button
                  onClick={onClearEmails}
                  className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 bg-rose-50 border border-rose-200 rounded-lg hover:bg-rose-100 transition-all shrink-0 flex items-center gap-1"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear Logs
                </button>
              )}
            </div>

            {emails.length === 0 ? (
              <div className="text-center p-12 border border-dashed border-slate-200 rounded-xl bg-slate-50/30">
                <Mail className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <h5 className="text-xs font-bold text-slate-700">No Emails Simulated Yet</h5>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                  Submit a purchase request from the <strong className="underline">User Input Form</strong> tab above to dispatch emails into this developer inbox.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch min-h-[450px]">
                
                {/* Email Index column */}
                <div className="lg:col-span-5 border border-slate-200 rounded-xl overflow-hidden flex flex-col max-h-[500px]">
                  <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 font-semibold text-slate-700 text-xs">
                    Inboxes Queue
                  </div>
                  <div className="overflow-y-auto divide-y divide-slate-100 flex-1">
                    {emails.map((email) => (
                      <button
                        key={email.id}
                        onClick={() => setSelectedEmail(email)}
                        className={`w-full text-left p-3.5 transition-all flex flex-col gap-1.5 relative ${
                          selectedEmail?.id === email.id 
                            ? 'bg-amber-500/10 border-l-4 border-amber-500' 
                            : 'hover:bg-slate-50 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[10px]">
                          <span className="font-bold text-slate-400 uppercase tracking-wider">
                            To: {email.recipient.split('@')[0]}
                          </span>
                          <span className="font-mono text-slate-400">{email.sentAt}</span>
                        </div>
                        
                        <h6 className="text-xs font-bold text-slate-800 line-clamp-1">
                          {email.subject}
                        </h6>

                        <p className="text-[11px] text-slate-400 font-mono line-clamp-1">
                          {email.recipient}
                        </p>

                        <div className="flex items-center justify-between mt-1">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-xs ${
                            (email.type === 'Chairman' || email.type === 'President') ? 'bg-amber-100 text-amber-800 border border-amber-200/50' :
                            email.type === 'Treasurer' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200/50' :
                            email.type === 'TeamLead' ? 'bg-blue-100 text-blue-800 border border-blue-200/50' :
                            'bg-slate-100 text-slate-800 border border-slate-200'
                          }`}>
                            {email.type}
                          </span>
                          <span className="text-[10px] text-amber-800 underline font-semibold">
                            View Message &rarr;
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Email Viewer column */}
                <div className="lg:col-span-7 border border-slate-200 rounded-xl flex flex-col max-h-[500px]">
                  {selectedEmail ? (
                    <div className="flex flex-col h-full overflow-hidden">
                      {/* Email Header */}
                      <div className="p-4 border-b border-slate-200 bg-slate-50/70 text-xs">
                        <div className="grid grid-cols-1 gap-1">
                          <div>
                            <span className="font-bold text-slate-400 uppercase">Subject: </span>
                            <span className="font-bold text-slate-800 text-sm">{selectedEmail.subject}</span>
                          </div>
                          <div className="mt-1">
                            <span className="font-bold text-slate-400 uppercase">To: </span>
                            <span className="font-mono font-semibold text-slate-700">{selectedEmail.recipient}</span>
                          </div>
                          <div>
                            <span className="font-bold text-slate-400 uppercase">Dispatched: </span>
                            <span className="text-slate-500">{selectedEmail.sentAt}</span>
                          </div>
                        </div>
                      </div>

                      {/* Rendered HTML Container */}
                      <div className="p-4 flex-1 overflow-y-auto bg-slate-100/50">
                        {/* Sandboxed rendering of mock emails */}
                        <div 
                          className="bg-white rounded-xl shadow-xs p-6 border border-slate-200 mx-auto max-w-[550px] overflow-hidden"
                          dangerouslySetInnerHTML={{ __html: selectedEmail.body }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center p-12 text-slate-400 text-xs">
                      <Mail className="h-6 w-6 mb-1 text-slate-300" />
                      Select an email on the left to read its contents
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        )}

        {/* Sub-Tab 2: Code.gs Viewer */}
        {activeSubTab === 'code-gs' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Google Apps Script Core Backend Code (Code.gs)</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Place this file inside Google Sheets Script editor (Extensions &gt; Apps Script).
                </p>
              </div>
              
              <button
                onClick={() => copyToClipboard(codeGsContent, 'gs')}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
              >
                {copiedGs ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedGs ? 'Copied Code!' : 'Copy Script'}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200">
              <pre className="bg-slate-900 text-slate-300 font-mono text-[11px] p-5 overflow-auto max-h-[450px] leading-relaxed">
                <code>{codeGsContent}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Sub-Tab 3: Index.html Viewer */}
        {activeSubTab === 'index-html' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Google Apps Script Frontend Code (Index.html)</h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Create a new HTML file called 'Index.html' inside your Apps Script project and paste this code.
                </p>
              </div>
              
              <button
                onClick={() => copyToClipboard(indexHtmlContent, 'html')}
                className="px-4 py-2 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg flex items-center gap-1.5 transition-all active:scale-95 shadow-sm"
              >
                {copiedHtml ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedHtml ? 'Copied HTML!' : 'Copy Index.html'}</span>
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-slate-200">
              <pre className="bg-slate-900 text-slate-300 font-mono text-[11px] p-5 overflow-auto max-h-[450px] leading-relaxed">
                <code>{indexHtmlContent}</code>
              </pre>
            </div>
          </div>
        )}

        {/* Sub-Tab 4: Setup Guide */}
        {activeSubTab === 'guide' && (
          <div className="space-y-6 max-w-4xl">
            
            {/* General step-by-step guidelines */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-slate-900">How to Setup Google Sheets & Deploy:</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                
                {/* Step 1 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white font-bold font-mono">
                    1
                  </span>
                  <h5 className="font-bold text-slate-800">Create Google Spreadsheet</h5>
                  <p className="text-slate-500 leading-relaxed">
                    Create a new Google Sheet (ID: <code>1VrL5X7mUztutFNTiZNNunK3sv0ug8BovzTlE9LklpNY</code>) and rename or initialize the four required sheets with exact columns:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600 font-medium">
                    <li><strong>Items:</strong> ID, Date, Requester, ReqEmail, TeamLead, TLEmail, Category, Description, Amount, Purchaser, PayStatus, Status, Timestamp, Filename, ReqPhone</li>
                    <li><strong>LookUp:</strong> ExpenseCategory, Status, PayStatus, Purchaser</li>
                    <li><strong>RBAC:</strong> Role, Email</li>
                    <li><strong>Budget:</strong> ExpenseCategory, Budget</li>
                  </ul>
                </div>

                {/* Step 2 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white font-bold font-mono">
                    2
                  </span>
                  <h5 className="font-bold text-slate-800">Open Apps Script Editor</h5>
                  <p className="text-slate-500 leading-relaxed">
                    Open your Google Sheet, click <strong>Extensions</strong> from the main toolbar, and select <strong>Apps Script</strong>. This opens the browser-based code workspace.
                  </p>
                  <p className="text-[11px] text-slate-600 font-medium bg-slate-50 p-2 rounded border border-slate-200/50">
                    Replace the default code in <code>Code.gs</code> with the script copied from the <strong>Code.gs</strong> sub-tab above, and save.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white font-bold font-mono">
                    3
                  </span>
                  <h5 className="font-bold text-slate-800">Add Index.html File</h5>
                  <p className="text-slate-500 leading-relaxed">
                    In the Apps Script sidebar, click the <strong>+</strong> button next to 'Files', select <strong>HTML</strong>, name the file <strong>Index</strong> (Apps Script adds '.html' suffix automatically), and save.
                  </p>
                  <p className="text-[11px] text-slate-600 font-medium bg-slate-50 p-2 rounded border border-slate-200/50">
                    Paste the entire HTML codebase copied from the <strong>Index.html</strong> tab into your new script file.
                  </p>
                </div>

                {/* Step 4 */}
                <div className="border border-slate-200 rounded-xl p-4 bg-white shadow-2xs space-y-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-amber-500 text-white font-bold font-mono">
                    4
                  </span>
                  <h5 className="font-bold text-slate-800">Deploy as Web App</h5>
                  <p className="text-slate-500 leading-relaxed">
                    Click <strong>Deploy &gt; New Deployment</strong> at the top right of the editor. Click the Gear icon and choose <strong>Web App</strong>. Set configuration exactly as:
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-[11px] text-slate-600 font-medium">
                    <li><strong>Execute as:</strong> Me (your email)</li>
                    <li><strong>Who has access:</strong> Anyone</li>
                  </ul>
                  <p className="text-[11px] text-slate-500">
                    Authorize requested Google Drive/Sheets permissions on deployment, and copy the provided <strong>Web App URL</strong>.
                  </p>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>

    </div>
  );
}
