/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { User, Mail, Phone, Globe, Shield } from "lucide-react";
import { Contact } from "../types";

interface CustomerRegistryProps {
  contacts: Contact[];
}

export default function CustomerRegistry({ contacts }: CustomerRegistryProps) {
  const getSlaBadge = (tier: Contact['slaTier']) => {
    switch (tier) {
      case "Platinum":
        return "bg-purple-100 text-purple-800 border border-purple-200 font-bold";
      case "Gold":
        return "bg-yellow-100 text-yellow-800 border border-yellow-200 font-bold";
      case "Silver":
        return "bg-slate-100 text-slate-800 border border-slate-200 font-semibold";
      case "Standard":
        return "bg-gray-100 text-gray-700 border border-gray-200";
    }
  };

  return (
    <div className="space-y-6 text-left">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">Customer & Contact Management</h1>
        <p className="text-sm text-slate-500 mt-1">Standard Contact and Account lookup registry for international gadgets clients</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contacts.map((contact) => (
          <div 
            key={contact.id} 
            className="bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md transition-all overflow-hidden"
          >
            {/* Contact Card Header */}
            <div className="bg-slate-50 border-b border-slate-100 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-full border border-blue-100/50">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{contact.name}</h3>
                  <span className="font-mono text-[10px] text-slate-400 font-bold uppercase">{contact.id}</span>
                </div>
              </div>
              <span className={`px-2.5 py-0.5 rounded text-xs inline-flex items-center gap-1 ${getSlaBadge(contact.slaTier)}`}>
                <Shield className="w-3 h-3" />
                {contact.slaTier}
              </span>
            </div>

            {/* Contact Details */}
            <div className="p-4 space-y-3.5 text-sm">
              <div className="flex items-center gap-2.5 text-slate-600">
                <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-xs text-slate-400 block font-bold uppercase tracking-wider text-[9px]">Account / Company</span>
                  <span className="font-semibold text-slate-800">{contact.accountName}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-slate-600">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-xs text-slate-400 block font-bold uppercase tracking-wider text-[9px]">Email Address</span>
                  <span className="font-medium text-slate-800 select-all">{contact.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-slate-600">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-xs text-slate-400 block font-bold uppercase tracking-wider text-[9px]">Direct Line</span>
                  <span className="font-medium text-slate-800">{contact.phone}</span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 text-slate-600">
                <Globe className="w-4 h-4 text-slate-400 shrink-0" />
                <div>
                  <span className="text-xs text-slate-400 block font-bold uppercase tracking-wider text-[9px]">Mailing Country</span>
                  <span className="font-semibold text-slate-800">{contact.country}</span>
                </div>
              </div>
            </div>

            {/* Footer context */}
            <div className="bg-blue-50/40 p-3 px-4 border-t border-slate-100 text-xs text-blue-700 flex justify-between items-center font-semibold">
              <span>SLA Target Limit:</span>
              <span className="font-bold text-blue-900">
                {contact.slaTier === "Platinum" ? "1 Hour Response" : 
                 contact.slaTier === "Gold" ? "4 Hours Response" :
                 contact.slaTier === "Silver" ? "8 Hours Response" : "24 Hours SLA Response"}
              </span>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}
