/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Layers, 
  BarChart2, 
  Users, 
  Laptop, 
  Compass, 
  CheckSquare, 
  Sparkles, 
  HelpCircle, 
  RefreshCw, 
  ChevronRight, 
  ChevronLeft,
  AlertCircle
} from "lucide-react";

import { SalesforceState } from "./types";
import ConsoleDashboard from "./components/ConsoleDashboard";
import CaseManager from "./components/CaseManager";
import CustomerRegistry from "./components/CustomerRegistry";
import ProductCatalog from "./components/ProductCatalog";
import FlowVisualizer from "./components/FlowVisualizer";
import WarrantyApprovalPanel from "./components/WarrantyApprovalPanel";
import AgentforceChat from "./components/AgentforceChat";

export default function App() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [state, setState] = useState<SalesforceState | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isAgentPanelOpen, setIsAgentPanelOpen] = useState<boolean>(true);

  // Fetch full state from backend Express API
  const fetchState = async () => {
    try {
      const res = await fetch("/api/data");
      const data = await res.json();
      setState(data);
    } catch (err) {
      console.error("Failed to fetch state:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // Trigger manual case creation and flow
  const handleCreateCase = async (caseData: {
    contactId: string;
    productId: string;
    subject: string;
    description: string;
    type: string;
    orderNumber?: string;
  }) => {
    try {
      const res = await fetch("/api/case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(caseData),
      });
      const data = await res.json();
      if (data.success) {
        setState(data.data);
      }
    } catch (err) {
      console.error("Error creating case:", err);
    }
  };

  // Trigger case status update
  const handleUpdateCaseStatus = async (caseId: string, status: any) => {
    if (!state) return;
    
    // Optimistic local update
    const updatedCases = state.cases.map(c => {
      if (c.id === caseId) {
        return { 
          ...c, 
          status, 
          closedDate: status === "Closed" ? new Date().toISOString() : undefined 
        };
      }
      return c;
    });

    setState({ ...state, cases: updatedCases });

    // Server-side persistent update
    try {
      // Create a support case status change flow log trace on backend
      const res = await fetch("/api/case", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contactId: state.cases.find(c => c.id === caseId)?.contactId,
          productId: state.cases.find(c => c.id === caseId)?.productId,
          subject: `Status Update Flow Trigger: ${state.cases.find(c => c.id === caseId)?.caseNumber}`,
          description: `Case Status updated to: ${status}. Triggering lifecycle workflows.`,
          type: "General Support",
        }),
      });
      const data = await res.json();
      if (data.success) {
        // Fetch fresh state to keep in sync
        fetchState();
      }
    } catch (err) {
      console.error("Error updating case status:", err);
    }
  };

  // Review a warranty claim (Approve or Reject)
  const handleReviewClaim = async (
    claimId: string, 
    status: 'Approved' | 'Rejected', 
    reviewerName: string, 
    notes: string
  ) => {
    try {
      const res = await fetch("/api/warranty-claim/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ claimId, claimStatus: status, reviewerName, approvalNotes: notes }),
      });
      const data = await res.json();
      if (data.success) {
        setState(data.data);
        setActiveTab("cases"); // Switch to cases to let them see status updates
      }
    } catch (err) {
      console.error("Error reviewing claim:", err);
    }
  };

  // Reset simulated state
  const handleResetData = async () => {
    if (!confirm("Are you sure you want to reset the Salesforce Database to baseline seed values?")) return;
    setLoading(true);
    try {
      const res = await fetch("/api/data/reset", { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setState(data.data);
      }
    } catch (err) {
      console.error("Error resetting data:", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !state) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-8">
        <Sparkles className="w-10 h-10 text-blue-600 animate-spin mb-4" />
        <h2 className="text-lg font-bold text-gray-950">Booting Salesforce Service Cloud Environment</h2>
        <p className="text-xs text-gray-400 mt-1">Spinning up containers, instantiating Einstein AI models...</p>
      </div>
    );
  }

  // Active submitted claim counts
  const activeClaimsCount = state.warrantyClaims.filter(c => c.claimStatus === "Submitted").length;

  // Queues definition metadata to match dashboards
  const activeQueues = [
    { id: "q1", name: "General Queue", developerName: "General_Queue", department: "Customer Support", activeAgentsCount: 8 },
    { id: "q2", name: "Technical Support Queue", developerName: "Technical_Support", department: "Engineering Dept", activeAgentsCount: 5 },
    { id: "q3", name: "Warranty & Returns Queue", developerName: "Warranty_Returns", department: "Claims Dept", activeAgentsCount: 4 },
    { id: "q4", name: "Priority Queue", developerName: "Priority_Queue", department: "Platinum SLA Desk", activeAgentsCount: 3 }
  ];

  return (
    <div id="app-root" className="h-screen w-full bg-slate-100 text-slate-800 font-sans flex flex-col overflow-hidden">
      
      {/* Main split dashboard layout */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side Salesforce Navigation Sidebar - Sleek slate-900 Dark theme */}
        <aside id="sidebar-nav" className="w-64 bg-slate-900 text-slate-300 shrink-0 hidden md:flex flex-col text-left justify-between">
          <div className="space-y-6">
            {/* Branding Header */}
            <div className="p-6 flex items-center gap-3 border-b border-slate-800">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-black tracking-tighter text-white text-lg shadow">
                sf
              </div>
              <div>
                <span className="text-white font-bold text-base tracking-tight block">Apex Console</span>
                <span className="text-[10px] text-blue-400 font-bold uppercase tracking-widest block -mt-1">Service Cloud</span>
              </div>
            </div>

            <div className="px-4 space-y-4">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Standard Workspace</span>
                <ul className="space-y-1">
                  <li>
                    <button
                      id="btn-nav-dashboard"
                      onClick={() => setActiveTab("dashboard")}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "dashboard" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <BarChart2 className="w-4 h-4" />
                      Console Dashboard
                    </button>
                  </li>

                  <li>
                    <button
                      id="btn-nav-cases"
                      onClick={() => setActiveTab("cases")}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "cases" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <Layers className="w-4 h-4" />
                      Cases Manager
                    </button>
                  </li>

                  <li>
                    <button
                      id="btn-nav-contacts"
                      onClick={() => setActiveTab("contacts")}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "contacts" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <Users className="w-4 h-4" />
                      Customer Contacts
                    </button>
                  </li>

                  <li>
                    <button
                      id="btn-nav-products"
                      onClick={() => setActiveTab("products")}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "products" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <Laptop className="w-4 h-4" />
                      Products & Orders
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-2">Flows & Approvals</span>
                <ul className="space-y-1">
                  <li>
                    <button
                      id="btn-nav-flows"
                      onClick={() => setActiveTab("flows")}
                      className={`w-full flex items-center gap-3 px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "flows" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <Compass className="w-4 h-4" />
                      Salesforce Flows
                    </button>
                  </li>

                  <li>
                    <button
                      id="btn-nav-approvals"
                      onClick={() => setActiveTab("approvals")}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-md font-semibold text-sm transition-all ${activeTab === "approvals" ? "bg-blue-700 text-white shadow" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
                    >
                      <span className="flex items-center gap-3">
                        <CheckSquare className="w-4 h-4" />
                        Warranty Approvals
                      </span>
                      {activeClaimsCount > 0 && (
                        <span className="bg-red-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full animate-pulse">
                          {activeClaimsCount}
                        </span>
                      )}
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Connected User HUD */}
          <div className="p-4 border-t border-slate-800 bg-slate-950/20">
            <div className="flex items-center gap-3 px-3">
              <div className="w-8 h-8 rounded-full bg-orange-500 flex items-center justify-center text-xs text-white font-bold shadow-sm">
                JD
              </div>
              <div className="text-sm">
                <p className="text-white font-medium">Julian Drake</p>
                <p className="text-xs text-slate-500 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
                  Service Admin
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          
          {/* Header / Global Search & Action Ribbon */}
          <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 shadow-sm z-10">
            <div className="flex items-center gap-4 flex-1">
              <span className="text-xs text-slate-400 font-bold tracking-wider uppercase bg-slate-100 px-2.5 py-1 rounded">
                Apex Electronics Support Console
              </span>
            </div>

            {/* Global Toolbar */}
            <div className="flex items-center gap-3">
              {/* Salesforce Admin Reset Trigger */}
              <button 
                id="btn-global-reset"
                onClick={handleResetData}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold rounded shadow-sm transition-all"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reset Data
              </button>
              
              {/* Agent Force Toggle Button */}
              <button
                id="btn-toggle-agent"
                onClick={() => setIsAgentPanelOpen(!isAgentPanelOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded text-xs font-bold transition-all border shadow-sm ${isAgentPanelOpen ? "bg-indigo-600 hover:bg-indigo-700 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"}`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {isAgentPanelOpen ? "Hide Agentforce Chat" : "Agentforce Assistant"}
              </button>
            </div>
          </header>

          {/* Inner main scrollable viewport */}
          <main className="flex-1 bg-slate-50 p-8 overflow-y-auto">
            {/* Active component render based on tabs */}
            {activeTab === "dashboard" && (
              <ConsoleDashboard 
                cases={state.cases} 
                queues={activeQueues}
                onSelectTab={(tab) => setActiveTab(tab)} 
              />
            )}

            {activeTab === "cases" && (
              <CaseManager 
                cases={state.cases} 
                contacts={state.contacts} 
                products={state.products}
                onCreateCase={handleCreateCase} 
                onUpdateCaseStatus={handleUpdateCaseStatus}
              />
            )}

            {activeTab === "contacts" && (
              <CustomerRegistry 
                contacts={state.contacts} 
              />
            )}

            {activeTab === "products" && (
              <ProductCatalog 
                products={state.products} 
                orders={state.orders} 
              />
            )}

            {activeTab === "flows" && (
              <FlowVisualizer 
                traceLogs={state.traceLogs} 
              />
            )}

            {activeTab === "approvals" && (
              <WarrantyApprovalPanel 
                claims={state.warrantyClaims} 
                onReviewClaim={handleReviewClaim}
              />
            )}
          </main>

          {/* Footer Status Bar */}
          <div className="flex justify-between items-center bg-white border-t border-slate-200 px-6 py-3 shrink-0">
            <div className="flex gap-6">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[11px] font-semibold text-slate-500">Salesforce Flows: 24/24 Operational</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-[11px] font-semibold text-slate-500">Warranty Engine: Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span className="text-[11px] font-semibold text-slate-500">Queue Latency: 115ms</span>
              </div>
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              System Version: v2.4.1 (Spring '24 Release)
            </div>
          </div>

        </div>

        {/* Persistent Collapsible Right Sidebar: Agentforce AI Service Agent */}
        {isAgentPanelOpen && (
          <aside className="w-96 shrink-0 bg-white border-l border-slate-200 hidden lg:block animate-fade-in relative">
            <AgentforceChat 
              contacts={state.contacts} 
              onCaseCreatedByAI={fetchState} // Reload state if AI logs a case!
            />
          </aside>
        )}

      </div>
    </div>
  );
}
