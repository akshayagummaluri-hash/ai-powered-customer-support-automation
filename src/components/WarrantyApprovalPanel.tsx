/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  CheckCircle, 
  XCircle, 
  ShieldAlert, 
  FileCheck, 
  Truck, 
  User, 
  Search,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  TrendingUp
} from "lucide-react";
import { WarrantyClaim } from "../types";

interface WarrantyApprovalPanelProps {
  claims: WarrantyClaim[];
  onReviewClaim: (claimId: string, status: 'Approved' | 'Rejected', reviewerName: string, notes: string) => void;
}

export default function WarrantyApprovalPanel({ claims, onReviewClaim }: WarrantyApprovalPanelProps) {
  const [filter, setFilter] = useState<string>("All");
  const [selectedClaim, setSelectedClaim] = useState<WarrantyClaim | null>(claims[0] || null);
  const [notes, setNotes] = useState("");
  const [reviewerName, setReviewerName] = useState("Salesforce Service Manager");

  // Synchronize selection if list updates
  React.useEffect(() => {
    if (claims.length > 0 && (!selectedClaim || !claims.find(c => c.id === selectedClaim.id))) {
      setSelectedClaim(claims[0]);
    }
  }, [claims]);

  const filteredClaims = claims.filter(c => {
    if (filter === "All") return true;
    return c.claimStatus === filter;
  });

  const handleReviewSubmit = (status: 'Approved' | 'Rejected') => {
    if (!selectedClaim) return;
    onReviewClaim(selectedClaim.id, status, reviewerName, notes);
    setNotes(""); // Reset notes form
  };

  const getStatusColor = (status: WarrantyClaim['claimStatus']) => {
    switch (status) {
      case "Approved": return "bg-green-100 text-green-800 border border-green-200";
      case "Rejected": return "bg-red-100 text-red-800 border border-red-200";
      case "Submitted": return "bg-blue-100 text-blue-800 border border-blue-200 animate-pulse";
      case "Under Review": return "bg-yellow-100 text-yellow-800 border border-yellow-200";
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 h-[calc(100vh-180px)] min-h-[600px] text-left">
      
      {/* List Sidebar */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm flex flex-col overflow-hidden h-full">
        <div className="p-4 border-b border-gray-100 space-y-3">
          <h2 className="font-bold text-gray-800 flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-blue-600" />
            Warranty Claims Queue ({filteredClaims.length})
          </h2>

          <div className="flex gap-1 bg-gray-100 p-0.5 rounded text-xs font-semibold">
            {["All", "Submitted", "Approved", "Rejected"].map((opt) => (
              <button
                key={opt}
                onClick={() => setFilter(opt)}
                className={`flex-1 py-1 rounded transition-all ${filter === opt ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        {/* Claims scrollable list */}
        <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
          {filteredClaims.length === 0 ? (
            <div className="p-8 text-center text-gray-400 text-sm">
              No warranty claims match this queue filter.
            </div>
          ) : (
            filteredClaims.map((claim) => (
              <div
                key={claim.id}
                onClick={() => setSelectedClaim(claim)}
                className={`p-4 hover:bg-gray-50 cursor-pointer transition-all space-y-2 ${selectedClaim?.id === claim.id ? "bg-blue-50/50 border-l-4 border-blue-600" : ""}`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 rounded">
                    {claim.id}
                  </span>
                  <span className="text-xs font-bold text-gray-900">${claim.claimAmount}</span>
                </div>
                <h4 className="font-bold text-gray-800 text-sm truncate">{claim.productName}</h4>
                
                <div className="flex justify-between text-xs items-center">
                  <span className="text-gray-400 font-medium">Case Ref: {claim.caseNumber}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${getStatusColor(claim.claimStatus)}`}>
                    {claim.claimStatus}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Detail Pane */}
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm xl:col-span-2 flex flex-col overflow-hidden h-full">
        {selectedClaim ? (
          <div className="flex flex-col h-full overflow-hidden">
            {/* Header */}
            <div className="p-5 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold text-blue-600 uppercase font-mono px-2 py-1 bg-blue-50 rounded">
                  Salesforce Object: Warranty_Claim__c
                </span>
                <h2 className="text-xl font-bold text-gray-900 mt-2">Claim ID: {selectedClaim.id}</h2>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-500 font-semibold">Review Status:</span>
                <span className={`px-2.5 py-1 rounded text-xs font-bold ${getStatusColor(selectedClaim.claimStatus)}`}>
                  {selectedClaim.claimStatus}
                </span>
              </div>
            </div>

            {/* Content Details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              
              {/* Claims Diagnostic stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-gray-50 border border-gray-200 p-4 rounded-lg text-sm text-gray-600">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Related Case</span>
                  <span className="font-mono font-bold text-blue-600 block">{selectedClaim.caseNumber}</span>
                </div>
                
                <div className="space-y-0.5 border-l border-gray-200 pl-4">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Order Reference</span>
                  <span className="font-mono font-bold text-blue-600 block">{selectedClaim.orderNumber}</span>
                </div>

                <div className="space-y-0.5 border-l border-gray-200 pl-4">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Purchase Date</span>
                  <span className="font-semibold text-gray-800 block">{selectedClaim.purchaseDate}</span>
                </div>

                <div className="space-y-0.5 border-l border-gray-200 pl-4">
                  <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-wider">Asset Price</span>
                  <span className="font-bold text-gray-900 block">${selectedClaim.claimAmount}</span>
                </div>
              </div>

              {/* Warranty Coverage Status */}
              <div className="space-y-2">
                <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Warranty Diagnostician Analysis</h3>
                
                {selectedClaim.warrantyStatus === "Active" ? (
                  <div className="flex items-start gap-3 bg-green-50 border border-green-200 p-4 rounded-lg text-sm text-green-800">
                    <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold">Active SLA Coverage Period Verified</h4>
                      <p className="text-xs text-green-700 mt-1 leading-relaxed">
                        Our diagnostics engine verified this asset was purchased within the eligible manufacturer warranty window. 
                        No secondary authorization is required, and automated replacement dispatches are supported for this record.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 p-4 rounded-lg text-sm text-amber-800">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold">Warranty Period Expired</h4>
                      <p className="text-xs text-amber-700 mt-1 leading-relaxed">
                        This claim was submitted past the standard warranty duration. While manager discretion allows override and approval, 
                        automatic claims processing is disabled.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Details table mapping fields */}
              <div className="space-y-2">
                <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wider">Linked Records Details</h3>
                <div className="bg-white border border-gray-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-400 uppercase">Product Name</span>
                    <span className="text-gray-800">{selectedClaim.productName}</span>
                  </div>
                  
                  <div className="flex justify-between border-b border-gray-100 pb-2">
                    <span className="text-gray-400 uppercase">Product_ID__c</span>
                    <span className="text-gray-800 font-mono">{selectedClaim.productId}</span>
                  </div>

                  <div className="flex justify-between border-b border-gray-100 pb-2 sm:border-0 sm:pb-0">
                    <span className="text-gray-400 uppercase">Replacement Sent?</span>
                    <span className={selectedClaim.replacementUnitSent ? "text-green-600 font-bold" : "text-gray-500"}>
                      {selectedClaim.replacementUnitSent ? "Yes (Shipped via ERP)" : "Pending Approval"}
                    </span>
                  </div>

                  <div className="flex justify-between border-b border-gray-100 pb-2 sm:border-0 sm:pb-0">
                    <span className="text-gray-400 uppercase">Reviewer / Manager</span>
                    <span className="text-gray-800 font-mono">{selectedClaim.reviewerName || "Under Review"}</span>
                  </div>
                </div>
              </div>

              {/* Reviewer Action form (Active ONLY when claim is in Submitted state) */}
              {selectedClaim.claimStatus === "Submitted" ? (
                <div className="bg-blue-50/50 border border-blue-200 rounded-lg p-5 space-y-4">
                  <h3 className="font-bold text-blue-950 text-sm uppercase tracking-wider flex items-center gap-1.5">
                    <User className="w-4 h-4 text-blue-600" />
                    Service Manager Approval Board
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Reviewer Name / Title</label>
                      <input
                        type="text"
                        value={reviewerName}
                        onChange={(e) => setReviewerName(e.target.value)}
                        className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      />
                    </div>
                    
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-gray-500 uppercase">Claim Verification Limits</label>
                      <div className="p-2 border border-blue-200 bg-blue-50 text-blue-800 text-xs font-bold rounded">
                        Manager Authorization threshold: &gt;$200. Claim total: ${selectedClaim.claimAmount}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-500 uppercase">Reviewer / Discretionary Notes</label>
                    <textarea
                      rows={2.5}
                      placeholder="Input notes on warranty evaluation (e.g., 'Serial numbers verify, dispatch replacements')"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full text-sm bg-white border border-gray-200 rounded p-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div className="flex gap-2 pt-1.5 font-bold">
                    <button
                      onClick={() => handleReviewSubmit("Approved")}
                      className="flex-1 py-2 bg-green-600 text-white hover:bg-green-700 rounded shadow-sm text-sm flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" /> Approve Claim & Ship Unit
                    </button>
                    
                    <button
                      onClick={() => handleReviewSubmit("Rejected")}
                      className="flex-1 py-2 bg-red-600 text-white hover:bg-red-700 rounded shadow-sm text-sm flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <XCircle className="w-4 h-4" /> Reject Claim
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                  <h4 className="font-bold text-gray-800 text-sm">Manager Decision Log</h4>
                  <p className="text-xs text-gray-600 mt-2 leading-relaxed">
                    This claim was reviewed and **{selectedClaim.claimStatus}** by **{selectedClaim.reviewerName || "System Flow Administrator"}**.
                  </p>
                  {selectedClaim.approvalNotes && (
                    <div className="text-xs text-gray-500 border-l-2 border-gray-300 pl-3 italic mt-2">
                      "{selectedClaim.approvalNotes}"
                    </div>
                  )}
                </div>
              )}

            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-gray-400">
            <HelpCircle className="w-12 h-12 text-gray-300 mb-2" />
            <p>Select a Warranty Claim to review its status.</p>
          </div>
        )}
      </div>

    </div>
  );
}
