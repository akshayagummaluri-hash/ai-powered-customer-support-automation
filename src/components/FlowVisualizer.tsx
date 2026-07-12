/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Workflow, 
  GitCommit, 
  CornerRightDown, 
  Clock, 
  Terminal, 
  Play, 
  Activity, 
  Compass, 
  Database,
  ArrowRight,
  Sparkles
} from "lucide-react";
import { FlowTraceStep } from "../types";

interface FlowVisualizerProps {
  traceLogs: FlowTraceStep[];
}

export default function FlowVisualizer({ traceLogs }: FlowVisualizerProps) {
  const [activeFlowTab, setActiveFlowTab] = useState<"routing" | "warranty" | "notification">("routing");

  return (
    <div className="space-y-6 text-left">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 font-sans tracking-tight">Salesforce Flow Architect & Execution Traces</h1>
        <p className="text-sm text-gray-500 mt-1">Visually design and monitor Salesforce record-triggered automation pathways and execution telemetry</p>
      </div>

      {/* Visual Flow diagram selector tabs */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-6">
        <div className="flex border-b border-gray-100 gap-2">
          <button
            onClick={() => setActiveFlowTab("routing")}
            className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${activeFlowTab === "routing" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            <Workflow className="w-4 h-4" />
            Case Routing Flow
          </button>
          
          <button
            onClick={() => setActiveFlowTab("warranty")}
            className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${activeFlowTab === "warranty" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            <Compass className="w-4 h-4" />
            Warranty Claim Approval Flow
          </button>

          <button
            onClick={() => setActiveFlowTab("notification")}
            className={`pb-3 px-4 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors ${activeFlowTab === "notification" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-700"}`}
          >
            <Activity className="w-4 h-4" />
            Customer Notification Flow
          </button>
        </div>

        {/* Visualized Flow Chart Schema representation */}
        {activeFlowTab === "routing" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Record-Triggered Flow Schema: After Case Created</h3>
            
            {/* Visual Node Chain */}
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50 p-6 border border-gray-200 rounded-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 text-[8px] uppercase bg-blue-100 text-blue-700 font-bold px-2.5 py-1 rounded-bl">
                Record-Triggered
              </div>
              
              {/* Node 1: Trigger */}
              <div className="bg-blue-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-200">Start (Case Created)</span>
                <p className="text-xs font-semibold leading-relaxed">Object: Case__c</p>
                <p className="text-[9px] text-blue-100">Evaluates every insert</p>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 2: Decision Matrix */}
              <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg shadow w-full md:w-60 text-center space-y-1 relative">
                <span className="text-[10px] uppercase font-bold text-yellow-700">Decision Tree</span>
                <p className="text-xs font-bold text-yellow-950">Evaluate SLA level & Type</p>
                <div className="text-[9px] text-left text-yellow-800 space-y-0.5 mt-2 bg-yellow-100/50 p-1.5 rounded">
                  <div>• SLA is Platinum? =&gt; High/Critical</div>
                  <div>• Case type is tech support?</div>
                </div>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 3: Router */}
              <div className="bg-purple-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-purple-200">Omni-Channel Routing</span>
                <p className="text-xs font-semibold">Queue Distribution</p>
                <p className="text-[9px] text-purple-100">Tech Support / Returns / Priority Queue</p>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 4: Target Object */}
              <div className="bg-emerald-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-200">End Action</span>
                <p className="text-xs font-semibold">Assign Owner & Notify</p>
                <p className="text-[9px] text-emerald-100">Dispatches triggers in ERP</p>
              </div>

            </div>
          </div>
        )}

        {activeFlowTab === "warranty" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Salesforce Approval Process: Warranty claims evaluation</h3>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50 p-6 border border-gray-200 rounded-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 text-[8px] uppercase bg-emerald-100 text-emerald-700 font-bold px-2.5 py-1 rounded-bl">
                Approval Process
              </div>

              {/* Node 1 */}
              <div className="bg-blue-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-200">Submit Warranty claim</span>
                <p className="text-xs font-semibold">Custom Claim generated</p>
                <p className="text-[9px] text-blue-100">Link to Order Number</p>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 2: Decision */}
              <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg shadow w-full md:w-60 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-yellow-700">Approval Threshold</span>
                <p className="text-xs font-bold text-yellow-950">Claim Amount &gt; $200?</p>
                <div className="text-[9px] text-left text-yellow-800 space-y-0.5 mt-2 bg-yellow-100/50 p-1.5 rounded">
                  <div>• Yes =&gt; Route to manager approval</div>
                  <div>• No =&gt; Auto-Approve replacement</div>
                </div>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 3: Action */}
              <div className="bg-indigo-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-indigo-200">Post-Approval Actions</span>
                <p className="text-xs font-semibold">ERP replacement dispatch</p>
                <p className="text-[9px] text-indigo-100">Updates Case status to 'Closed'</p>
              </div>
            </div>
          </div>
        )}

        {activeFlowTab === "notification" && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-gray-500">Automated Notification Routing Subflow</h3>
            
            <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-gray-50 p-6 border border-gray-200 rounded-xl relative overflow-hidden">
              <div className="absolute right-0 top-0 text-[8px] uppercase bg-purple-100 text-purple-700 font-bold px-2.5 py-1 rounded-bl">
                Subflow
              </div>

              {/* Node 1 */}
              <div className="bg-blue-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-blue-200">Incoming Event Trigger</span>
                <p className="text-xs font-semibold">Status or priority modified</p>
                <p className="text-[9px] text-blue-100">Fired in related object actions</p>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 2 */}
              <div className="bg-gray-800 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-gray-300">Notification Engine</span>
                <p className="text-xs font-semibold">Compile Templates</p>
                <p className="text-[9px] text-gray-400">Inserts Case Number and details</p>
              </div>

              <ArrowRight className="w-5 h-5 text-gray-400 rotate-90 md:rotate-0" />

              {/* Node 3 */}
              <div className="bg-emerald-600 text-white p-4 rounded-lg shadow w-full md:w-56 text-center space-y-1">
                <span className="text-[10px] uppercase font-bold text-emerald-200">Dispatched Triggers</span>
                <p className="text-xs font-semibold">SMS / Email Sendout</p>
                <p className="text-[9px] text-emerald-100">Logs interaction in Case Feed</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Flow Trace Log Chronology */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-gray-800 flex items-center gap-2">
            <Terminal className="w-5 h-5 text-gray-500 animate-pulse" />
            Live Salesforce Flow Execution Trace Logs
          </h3>
          <span className="text-xs text-gray-400 font-mono">Telemetry stream</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                <th className="p-3 pl-4">Flow/Process Name</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Automation Step Description</th>
                <th className="p-3 pr-4">Execution Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 font-mono text-xs">
              {traceLogs.map((log, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                  <td className="p-3 pl-4 font-bold text-blue-600 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    {log.flowName}
                  </td>
                  <td className="p-3 text-gray-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-3 text-gray-700 leading-relaxed font-sans">{log.description}</td>
                  <td className="p-3 pr-4 font-bold text-emerald-700 font-sans">{log.outcome}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
