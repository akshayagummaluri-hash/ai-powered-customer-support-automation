/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  BarChart2, 
  Clock, 
  ShieldCheck, 
  AlertTriangle, 
  Layers, 
  Activity, 
  CheckCircle2, 
  XCircle, 
  UserCheck 
} from "lucide-react";
import { Case, SupportQueue } from "../types";

interface ConsoleDashboardProps {
  cases: Case[];
  queues: SupportQueue[];
  onSelectTab: (tab: string) => void;
}

export default function ConsoleDashboard({ cases, queues, onSelectTab }: ConsoleDashboardProps) {
  // Metric Calculations
  const totalCases = cases.length;
  const activeCases = cases.filter(c => c.status !== "Closed" && c.status !== "Approved").length;
  const closedCases = cases.filter(c => c.status === "Closed" || c.status === "Approved").length;
  
  const highPriorityCount = cases.filter(c => c.priority === "High" || c.priority === "Critical").length;
  const breachedCount = cases.filter(c => c.slaStatus === "Breached").length;
  const warningCount = cases.filter(c => c.slaStatus === "Warning").length;
  const inSlaCount = cases.filter(c => c.slaStatus === "Within SLA").length;

  const slaComplianceRate = totalCases > 0 
    ? Math.round(((totalCases - breachedCount) / totalCases) * 100) 
    : 100;

  // Queue Workload Distribution
  const queueCounts = {
    "General Queue": cases.filter(c => c.queue === "General Queue" && c.status !== "Closed").length,
    "Technical Support Queue": cases.filter(c => c.queue === "Technical Support Queue" && c.status !== "Closed").length,
    "Warranty & Returns Queue": cases.filter(c => c.queue === "Warranty & Returns Queue" && c.status !== "Closed").length,
    "Priority Queue": cases.filter(c => c.queue === "Priority Queue" && c.status !== "Closed").length,
  };

  // Case Status Counts
  const statusCounts = {
    New: cases.filter(c => c.status === "New").length,
    Working: cases.filter(c => c.status === "Working").length,
    Escalated: cases.filter(c => c.status === "Escalated").length,
    Approved: cases.filter(c => c.status === "Approved" || (c.status === "Closed" && c.type === "Warranty Claims")).length,
    Closed: cases.filter(c => c.status === "Closed" && c.type !== "Warranty Claims").length,
  };

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Service Cloud Operations Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">Real-time telemetry and Agentforce AI service execution metrics</p>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200 font-semibold shadow-sm">
          <span className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></span>
          Live Salesforce Sync Active
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Active Cases */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-start justify-between transition-all hover:shadow-md">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Backlog</span>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{activeCases} Cases</h3>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-slate-500">
              <span className="font-semibold text-blue-600">{statusCounts.New} New</span>
              <span>•</span>
              <span className="font-semibold text-amber-600">{statusCounts.Working} Working</span>
            </div>
          </div>
          <div className="p-3 bg-blue-50 text-blue-600 rounded-lg border border-blue-100/50">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2: SLA Compliance */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-start justify-between transition-all hover:shadow-md">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SLA Compliance</span>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">{slaComplianceRate}%</h3>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-green-600 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Target: &gt;95% (Standard)</span>
            </div>
          </div>
          <div className={`p-3 rounded-lg border ${slaComplianceRate >= 95 ? "bg-green-50 text-green-600 border-green-100" : "bg-amber-50 text-amber-600 border-amber-100"}`}>
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3: SLA Warnings & Breaches */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-start justify-between transition-all hover:shadow-md">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SLA Risk Assessment</span>
            <h3 className="text-2xl font-extrabold text-red-600 mt-1">{breachedCount} Breached</h3>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-amber-600 font-semibold">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>{warningCount} Warning thresholds met</span>
            </div>
          </div>
          <div className="p-3 bg-red-50 text-red-600 rounded-lg border border-red-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4: Average Response Time */}
        <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex items-start justify-between transition-all hover:shadow-md">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Avg. Resolution</span>
            <h3 className="text-2xl font-extrabold text-slate-900 mt-1">2.4 Hours</h3>
            <div className="flex items-center gap-1.5 mt-2 text-xs text-green-600 font-semibold">
              <Clock className="w-3.5 h-3.5" />
              <span>SLA Target: 4.0 Hrs</span>
            </div>
          </div>
          <div className="p-3 bg-green-50 text-green-600 rounded-lg border border-green-100">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Charts & Workloads Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Support Queue Workloads */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-800 flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-blue-600" />
              Active Queue Routing Workloads
            </h3>
            <span className="text-xs text-slate-400">Calculated by routing rules</span>
          </div>

          <div className="space-y-4">
            {queues.map((q) => {
              const count = queueCounts[q.name as keyof typeof queueCounts] || 0;
              const maxVal = Math.max(...Object.values(queueCounts), 1);
              const percentage = Math.min(Math.round((count / maxVal) * 100), 100);
              
              let barColor = "bg-blue-600";
              if (q.developerName === "Priority_Queue") barColor = "bg-red-500";
              if (q.developerName === "Technical_Support") barColor = "bg-purple-600";
              if (q.developerName === "Warranty_Returns") barColor = "bg-emerald-600";

              return (
                <div key={q.id} className="space-y-1">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-700">{q.name}</span>
                      <span className="text-xs text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded font-semibold border border-slate-200">
                        {q.department}
                      </span>
                    </div>
                    <span className="font-bold text-slate-900">{count} Cases</span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200/50">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                    <span>SLA Threshold: 2 hrs</span>
                    <span>{q.activeAgentsCount} Agents assigned</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
            <span>Flow Rule: Case Type =&gt; Support Department Queue Routing Rule</span>
            <button 
              onClick={() => onSelectTab("flows")} 
              className="text-blue-600 hover:text-blue-800 hover:underline font-bold"
            >
              Configure Flow Rules →
            </button>
          </div>
        </div>

        {/* Case Status & SLA Status */}
        <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-800 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-600" />
            Case Lifespan Tracking
          </h3>

          {/* SLA Donut representation (Pure Tailwind/HTML) */}
          <div className="bg-slate-50 p-4 rounded-lg flex items-center justify-between border border-slate-200">
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 uppercase block">SLA Protection Status</span>
              <span className="text-lg font-bold text-slate-900">{inSlaCount} On Target</span>
              <div className="space-y-0.5 text-xs text-slate-500 mt-1 font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  <span>Within SLA: {inSlaCount}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                  <span>Warning Threshold: {warningCount}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500"></span>
                  <span>Breached: {breachedCount}</span>
                </div>
              </div>
            </div>
            
            {/* SLA Circular representation */}
            <div className="relative w-20 h-20 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="40" cy="40" r="32" stroke="#e2e8f0" strokeWidth="6" fill="transparent" />
                <circle cx="40" cy="40" r="32" stroke="#10b981" strokeWidth="6" fill="transparent"
                  strokeDasharray={`${2 * Math.PI * 32}`}
                  strokeDashoffset={`${2 * Math.PI * 32 * (1 - inSlaCount / Math.max(totalCases, 1))}`}
                  className="transition-all duration-500"
                />
              </svg>
              <div className="absolute text-sm font-bold text-slate-700">
                {Math.round((inSlaCount / Math.max(totalCases, 1)) * 100)}%
              </div>
            </div>
          </div>

          {/* Quick Stats list */}
          <div className="space-y-3.5 font-semibold text-slate-600">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> New Backlog
              </span>
              <span className="font-bold text-slate-800">{statusCounts.New}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Working / Investigating
              </span>
              <span className="font-bold text-slate-800">{statusCounts.Working}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Escalated to Engineering
              </span>
              <span className="font-bold text-slate-800">{statusCounts.Escalated}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Closed / Resolved
              </span>
              <span className="font-bold text-slate-800">{closedCases}</span>
            </div>
          </div>
        </div>
      </div>

      {/* SLA Policy Context Cards */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-5 flex flex-col md:flex-row items-start gap-4">
        <div className="p-2.5 bg-blue-600 text-white rounded-lg border border-blue-500/20 shadow-sm">
          <UserCheck className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-blue-950">Active Salesforce Omni-Channel & SLA Policy Rules</h4>
          <p className="text-sm text-blue-800 leading-relaxed font-semibold">
            Case routing and response deadlines are automatically set according to the Contact's SLA Tier:
            <span className="font-bold text-blue-950"> Platinum (1 Hour Response)</span>,
            <span className="font-bold text-blue-950"> Gold (4 Hour Response)</span>,
            <span className="font-bold text-blue-950"> Silver (8 Hour Response)</span>, and 
            <span className="font-bold text-blue-950"> Standard (24 Hour Response)</span>. Warranty Claim custom objects trigger an automated manager approval workflow if the claim value exceeds $200.
          </p>
        </div>
      </div>
    </div>
  );
}
