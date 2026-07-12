/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  Tag, 
  Clock, 
  User, 
  Laptop, 
  Activity, 
  AlertCircle,
  FileText,
  Workflow
} from "lucide-react";
import { Case, Contact, Product } from "../types";

interface CaseManagerProps {
  cases: Case[];
  contacts: Contact[];
  products: Product[];
  onCreateCase: (caseData: {
    contactId: string;
    productId: string;
    subject: string;
    description: string;
    type: string;
    orderNumber?: string;
  }) => void;
  onUpdateCaseStatus: (caseId: string, status: Case['status']) => void;
}

export default function CaseManager({ cases, contacts, products, onCreateCase, onUpdateCaseStatus }: CaseManagerProps) {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [filterPriority, setFilterPriority] = useState<string>("All");
  const [selectedCase, setSelectedCase] = useState<Case | null>(cases[0] || null);
  
  // Create Case Form States
  const [isNewCaseModalOpen, setIsNewCaseModalOpen] = useState(false);
  const [newContactId, setNewContactId] = useState("");
  const [newProductId, setNewProductId] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newType, setNewType] = useState("Technical Support");
  const [newOrderNum, setNewOrderNum] = useState("");

  // Default dropdown selections on load
  React.useEffect(() => {
    if (contacts.length > 0 && !newContactId) setNewContactId(contacts[0].id);
    if (products.length > 0 && !newProductId) setNewProductId(products[0].id);
  }, [contacts, products]);

  // Synchronize selection if list changes
  React.useEffect(() => {
    if (cases.length > 0 && (!selectedCase || !cases.find(c => c.id === selectedCase.id))) {
      setSelectedCase(cases[0]);
    }
  }, [cases]);

  const filteredCases = cases.filter(c => {
    const matchesSearch = c.subject.toLowerCase().includes(search.toLowerCase()) || 
                          c.caseNumber.toLowerCase().includes(search.toLowerCase()) ||
                          c.contactName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "All" || c.status === filterStatus;
    const matchesPriority = filterPriority === "All" || c.priority === filterPriority;
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const handleSubmitNewCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim()) return;

    onCreateCase({
      contactId: newContactId,
      productId: newProductId,
      subject: newSubject,
      description: newDescription,
      type: newType,
      orderNumber: newOrderNum || undefined
    });

    // Reset Form & Close Modal
    setNewSubject("");
    setNewDescription("");
    setNewOrderNum("");
    setIsNewCaseModalOpen(false);
  };

  const getPriorityBadge = (priority: Case['priority']) => {
    const base = "px-2 py-0.5 rounded text-xs font-semibold inline-flex items-center gap-1";
    switch (priority) {
      case "Critical": return `${base} bg-red-100 text-red-800 border border-red-200`;
      case "High": return `${base} bg-orange-100 text-orange-800 border border-orange-200`;
      case "Medium": return `${base} bg-blue-100 text-blue-800 border border-blue-200`;
      case "Low": return `${base} bg-gray-100 text-gray-800 border border-gray-200`;
    }
  };

  const getStatusBadge = (status: Case['status']) => {
    const base = "px-2.5 py-0.5 rounded-full text-xs font-semibold inline-flex items-center gap-1";
    switch (status) {
      case "New": return `${base} bg-blue-100 text-blue-800`;
      case "Working": return `${base} bg-yellow-100 text-yellow-800`;
      case "Escalated": return `${base} bg-purple-100 text-purple-800`;
      case "Approved": return `${base} bg-green-100 text-green-800`;
      case "Rejected": return `${base} bg-red-100 text-red-800`;
      case "Closed": return `${base} bg-gray-100 text-gray-800`;
    }
  };

  const getSlaBadge = (status: Case['slaStatus']) => {
    const base = "px-2.5 py-0.5 rounded-full text-xs font-semibold inline-flex items-center gap-1";
    switch (status) {
      case "Within SLA": return `${base} bg-green-50 text-green-700 border border-green-200`;
      case "Warning": return `${base} bg-yellow-50 text-yellow-700 border border-yellow-200`;
      case "Breached": return `${base} bg-red-50 text-red-700 border border-red-200 animate-pulse`;
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-180px)] min-h-[600px]">
      
      {/* Cases List Sidebar - Span 1 on XL */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col overflow-hidden h-full">
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-100 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-800 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Cases List ({filteredCases.length})
            </h2>
            <button 
              onClick={() => setIsNewCaseModalOpen(true)}
              className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1 text-xs font-medium transition-colors"
            >
              <Plus className="w-3.5 h-3.5" /> New Case
            </button>
          </div>

          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
            <input 
              type="text" 
              placeholder="Search Case#, Subject, Contact..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-sm pl-9 pr-3 py-1.5 bg-gray-50 border border-gray-200 rounded focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Filtering row */}
          <div className="flex gap-2 text-xs">
            <div className="flex-1 flex items-center gap-1 bg-gray-50 border border-gray-200 rounded px-2 py-1">
              <Filter className="w-3 h-3 text-gray-400" />
              <select 
                value={filterStatus} 
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-gray-600"
              >
                <option value="All">All Statuses</option>
                <option value="New">New</option>
                <option value="Working">Working</option>
                <option value="Escalated">Escalated</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
            
            <div className="flex-1 flex items-center gap-1 bg-gray-50 border border-gray-200 rounded px-2 py-1">
              <Tag className="w-3 h-3 text-gray-400" />
              <select 
                value={filterPriority} 
                onChange={(e) => setFilterPriority(e.target.value)}
                className="w-full bg-transparent focus:outline-none text-gray-600"
              >
                <option value="All">All Priorities</option>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Scrollable List */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {filteredCases.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No cases match your filters.
            </div>
          ) : (
            filteredCases.map((c) => (
              <div 
                key={c.id}
                onClick={() => setSelectedCase(c)}
                className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors space-y-2 text-left ${selectedCase?.id === c.id ? "bg-blue-50/50 border-l-4 border-blue-600" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-gray-500">{c.caseNumber}</span>
                  <span className="text-[10px] text-gray-400">
                    {new Date(c.createdDate).toLocaleDateString()}
                  </span>
                </div>
                <h4 className="font-semibold text-gray-900 text-sm truncate">{c.subject}</h4>
                
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500 truncate max-w-[120px]">{c.contactName}</span>
                  <div className="flex items-center gap-1.5">
                    {getPriorityBadge(c.priority)}
                    {getStatusBadge(c.status)}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Case Details View - Span 2 on XL */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm lg:col-span-2 flex flex-col overflow-hidden h-full">
        {selectedCase ? (
          <div className="flex flex-col h-full overflow-hidden text-left">
            
            {/* Detail Pane Header */}
            <div className="p-5 border-b border-gray-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gray-50/50">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-2 py-0.5 bg-gray-200 text-gray-700 rounded">
                    Case Layout: Case__c
                  </span>
                  <h3 className="font-mono font-extrabold text-blue-600 text-lg">{selectedCase.caseNumber}</h3>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mt-1">{selectedCase.subject}</h2>
              </div>
              
              {/* Actions Header */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs text-gray-500 font-medium">Update Status:</span>
                <select 
                  value={selectedCase.status}
                  onChange={(e) => onUpdateCaseStatus(selectedCase.id, e.target.value as any)}
                  className="text-xs bg-white border border-gray-200 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold"
                >
                  <option value="New">New</option>
                  <option value="Working">Working</option>
                  <option value="Escalated">Escalated</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Scrollable details panel */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Top Banner Status Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-blue-50/40 p-4 border border-blue-100 rounded-lg">
                <div className="space-y-1">
                  <span className="text-[10px] font-semibold text-blue-800 uppercase tracking-wider block">Owner Queue</span>
                  <div className="flex items-center gap-1 text-sm font-bold text-gray-900">
                    <Workflow className="w-4 h-4 text-blue-500" />
                    {selectedCase.queue}
                  </div>
                </div>
                
                <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-blue-200/60 sm:pl-4">
                  <span className="text-[10px] font-semibold text-blue-800 uppercase tracking-wider block">Priority</span>
                  <div className="text-sm font-bold text-gray-900">
                    {getPriorityBadge(selectedCase.priority)}
                  </div>
                </div>

                <div className="space-y-1 border-t sm:border-t-0 sm:border-l border-blue-200/60 sm:pl-4">
                  <span className="text-[10px] font-semibold text-blue-800 uppercase tracking-wider block">SLA Protection Status</span>
                  <div className="text-sm font-bold">
                    {getSlaBadge(selectedCase.slaStatus)}
                  </div>
                </div>
              </div>

              {/* Description Section */}
              <div className="space-y-2">
                <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-gray-400" />
                  Description / Logs
                </h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed">
                  {selectedCase.description || "No description provided."}
                </div>
              </div>

              {/* Salesforce Standard Layout - Two-Column Field Mapping */}
              <div className="space-y-3">
                <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-gray-400" />
                  Case Record Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-y-4 gap-x-6 bg-white border border-gray-200 rounded-lg p-5 text-sm">
                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Contact Name (Lookup)</span>
                    <span className="font-semibold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                      <User className="w-3.5 h-3.5" />
                      {selectedCase.contactName}
                    </span>
                  </div>
                  
                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Product Code (Lookup)</span>
                    <span className="font-semibold text-blue-600 hover:underline cursor-pointer flex items-center gap-1">
                      <Laptop className="w-3.5 h-3.5" />
                      {selectedCase.productName}
                    </span>
                  </div>

                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Case Type</span>
                    <span className="text-gray-800 font-medium">{selectedCase.type}</span>
                  </div>

                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Case Status</span>
                    <div>{getStatusBadge(selectedCase.status)}</div>
                  </div>

                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Created Date</span>
                    <span className="text-gray-800 font-medium flex items-center gap-1 text-xs">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {new Date(selectedCase.createdDate).toLocaleString()}
                    </span>
                  </div>

                  <div className="flex justify-between md:flex-col border-b md:border-b-0 border-gray-100 py-1.5 md:py-0">
                    <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider md:mb-1">Warranty_Claim__c ID</span>
                    {selectedCase.warrantyClaimId ? (
                      <span className="font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded text-xs w-max">
                        {selectedCase.warrantyClaimId}
                      </span>
                    ) : (
                      <span className="text-gray-400 italic">None generated</span>
                    )}
                  </div>
                </div>
              </div>

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-gray-400">
            <AlertCircle className="w-12 h-12 text-gray-300 mb-2" />
            <p>Select a Case from the list to view Salesforce Record Details.</p>
          </div>
        )}
      </div>

      {/* NEW CASE MODAL DIALOG */}
      {isNewCaseModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-w-lg w-full overflow-hidden text-left">
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-blue-50/50">
              <h3 className="font-bold text-gray-900 text-lg flex items-center gap-2">
                <Workflow className="w-5 h-5 text-blue-600" />
                Trigger flow: Log New Support Case
              </h3>
              <button 
                onClick={() => setIsNewCaseModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmitNewCase} className="p-5 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                {/* Contact Lookup */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Contact Lookup</label>
                  <select
                    value={newContactId}
                    onChange={(e) => setNewContactId(e.target.value)}
                    className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {contacts.map(c => (
                      <option key={c.id} value={c.id}>{c.name} ({c.slaTier})</option>
                    ))}
                  </select>
                </div>

                {/* Product Lookup */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Product Lookup</label>
                  <select
                    value={newProductId}
                    onChange={(e) => setNewProductId(e.target.value)}
                    className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (${p.price})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {/* Case Type */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase">Case Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="Technical Support">Technical Support</option>
                    <option value="Returns & Replacements">Returns & Replacements</option>
                    <option value="Warranty Claims">Warranty Claims</option>
                    <option value="General Support">General Support</option>
                  </select>
                </div>

                {/* Associated Order (Optional) */}
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-gray-500 uppercase flex items-center gap-1">
                    Order # <span className="text-[9px] text-blue-600 font-normal">(Auto-claim match)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. ORD-1001"
                    value={newOrderNum}
                    onChange={(e) => setNewOrderNum(e.target.value)}
                    className="w-full text-sm border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Case Subject */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Subject</label>
                <input
                  type="text"
                  placeholder="Summary of the issue..."
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Case Description */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-500 uppercase">Detailed Description</label>
                <textarea
                  rows={3}
                  placeholder="Provide precise details of technical fault, return reasons..."
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full text-sm border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setIsNewCaseModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 rounded text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-1.5"
                >
                  <Workflow className="w-4 h-4" /> Save Record & Run Flow
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}
