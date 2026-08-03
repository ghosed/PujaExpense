import React from 'react';
import { Shield, User, Users, ChevronDown, DollarSign } from 'lucide-react';
import { UserContext } from '../types';

interface HeaderProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  userContext: UserContext;
  simulatedEmail: string;
  setSimulatedEmail: (email: string) => void;
  rbacList: { role: string; email: string }[];
}

export default function Header({
  currentTab,
  setCurrentTab,
  userContext,
  simulatedEmail,
  setSimulatedEmail,
  rbacList
}: HeaderProps) {
  const [showIdentityMenu, setShowIdentityMenu] = React.useState(false);

  // Check if current active/simulated user is the Netlify project team owner ('ghosed')
  const isProjectOwner = Boolean(
    (simulatedEmail && simulatedEmail.toLowerCase().includes('ghosed')) ||
    (userContext?.email && userContext.email.toLowerCase().includes('ghosed'))
  );

  // Quick preset emails for the simulation menu
  const presets = [
    { label: 'Chairman (Full Admin)', email: 'ghosedhdbs@gmail.com', role: 'Chairman' },
    { label: 'Treasurer (Full Admin)', email: 'treasurer@durgabari.org', role: 'Treasurer' },
    { label: 'Secretary (Observer)', email: 'secretary@durgabari.org', role: 'Secretary' },
    { label: 'General Member (Unauthorized)', email: 'subhra@durgabari.org', role: 'General' },
    { label: 'Logged Out', email: '', role: 'None' }
  ];

  return (
    <header className="bg-white border-b border-slate-200 shadow-xs relative" id="app-header">
      {/* Warm Amber Accent Bar */}
      <div className="h-1.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 w-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Title & Brand */}
          <div className="flex items-start gap-3">
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-600 shadow-xs mt-1">
              <DollarSign className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-slate-900 flex items-center gap-2">
                Houston Durgabari
              </h1>
              <p className="text-sm font-sans font-medium text-slate-500 mt-0.5">
                Puja Purchase Request & Approval Tracker
              </p>
            </div>
          </div>

          {/* Logged In Status & Identity Simulator */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 self-end md:self-center">
            
            {/* Logged In status bar */}
            <div 
              className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-700 text-xs font-medium"
              id="logged-in-status"
            >
              <div className={`w-1.5 h-1.5 ${simulatedEmail ? 'bg-emerald-500 animate-ping' : 'bg-slate-300'} rounded-full`} />
              <span className="text-slate-400">Logged In As:</span>
              <span className="font-mono text-slate-900 font-semibold">{simulatedEmail || 'Guest / Anonymous'}</span>
              <span className="px-1.5 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 border border-amber-200/50">
                {userContext.role}
              </span>
            </div>

            {/* Simulation Controller Dropdown */}
            <div className="relative">
              <button
                onClick={() => setShowIdentityMenu(!showIdentityMenu)}
                className="flex items-center justify-between gap-2 px-3.5 py-2 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg text-amber-800 text-xs font-semibold shadow-2xs hover:shadow-xs transition-all active:scale-95 text-left w-full sm:w-auto"
                id="simulator-selector-btn"
              >
                <div className="flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Simulate Identity</span>
                </div>
                <ChevronDown className={`h-3 w-3 transition-transform ${showIdentityMenu ? 'rotate-180' : ''}`} />
              </button>

              {showIdentityMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-10" 
                    onClick={() => setShowIdentityMenu(false)} 
                  />
                  <div className="absolute right-0 mt-1.5 w-72 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-20 animate-in fade-in slide-in-from-top-1 duration-100">
                    <div className="px-3.5 py-2 border-b border-slate-100">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Role-Based Access Sandbox
                      </span>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Test app layout & actions by simulating different executive or member log-ins.
                      </p>
                    </div>
                    
                    <div className="p-1 space-y-0.5">
                      {presets.map((preset) => (
                        <button
                          key={preset.label}
                          onClick={() => {
                            setSimulatedEmail(preset.email);
                            setShowIdentityMenu(false);
                            const isNewOwner = preset.email.toLowerCase().includes('ghosed');
                            // If switching away from owner while on developer tab, reset tab
                            if (!isNewOwner && currentTab === 'developer') {
                              setCurrentTab('input');
                            }
                            // If switching to general/logout, force tab back to input
                            if (preset.role === 'General' || preset.role === 'None') {
                              setCurrentTab('input');
                            }
                          }}
                          className={`w-full flex items-center justify-between px-2.5 py-2 text-xs rounded-lg text-left transition-all ${
                            simulatedEmail === preset.email
                              ? 'bg-amber-500 text-white font-semibold'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            {preset.role === 'Chairman' || preset.role === 'President' || preset.role === 'Treasurer' ? (
                              <Shield className="h-3.5 w-3.5" />
                            ) : preset.role === 'Secretary' ? (
                              <Users className="h-3.5 w-3.5" />
                            ) : (
                              <User className="h-3.5 w-3.5" />
                            )}
                            <div>
                              <p className="font-medium">{preset.label}</p>
                              {preset.email && (
                                <p className={`text-[10px] ${simulatedEmail === preset.email ? 'text-amber-100' : 'text-slate-400'} font-mono`}>
                                  {preset.email}
                                </p>
                              )}
                            </div>
                          </div>
                          {simulatedEmail === preset.email && (
                            <span className="h-1.5 w-1.5 rounded-full bg-white" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4" id="navigation-tabs">
          <button
            onClick={() => setCurrentTab('input')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-150 active:scale-95 ${
              currentTab === 'input'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
            id="tab-user-input"
          >
            User Input Form
          </button>

          {/* Items Dashboard Tab - Only Visible to Executive Roles (Chairman, President, Treasurer, Secretary) */}
          {userContext.isExecutive && (
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-150 active:scale-95 flex items-center gap-1.5 ${
                currentTab === 'dashboard'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="tab-items-dashboard"
            >
              <Shield className="h-4 w-4" />
              Admin Dashboard
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-amber-500 text-white leading-none scale-90">
                Exec
              </span>
            </button>
          )}

          {/* Apps Script & Sandbox Tab - Restricted to Netlify project team owner ('ghosed') */}
          {isProjectOwner && (
            <button
              onClick={() => setCurrentTab('developer')}
              className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all duration-150 active:scale-95 flex items-center gap-1.5 ${
                currentTab === 'developer'
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
              id="tab-developer-tools"
            >
              <Shield className="h-4 w-4 text-purple-500" />
              Apps Script & Sandbox
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-sm bg-purple-600 text-white leading-none scale-90">
                Owner
              </span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
