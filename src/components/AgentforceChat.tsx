/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  Send, 
  User, 
  RefreshCw, 
  Workflow, 
  CheckCircle,
  HelpCircle,
  Activity,
  UserCheck
} from "lucide-react";
import { Contact } from "../types";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AgentforceChatProps {
  contacts: Contact[];
  onCaseCreatedByAI: () => void; // Trigger a state refresh in parent when AI logs a case
}

export default function AgentforceChat({ contacts, onCaseCreatedByAI }: AgentforceChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hello! I am **Agentforce**, your automated service assistant powered by Salesforce Service Cloud. \n\nI can track your orders, verify warranty coverage timelines, and help you submit cases or returns automatically. How can I help you today?"
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedPersonaId, setSelectedPersonaId] = useState(contacts[2]?.id || "cnt_03"); // Default to John Doe
  
  // Animation/Alert states when AI automates a Salesforce Case
  const [lastActionDetails, setLastActionDetails] = useState<any | null>(null);
  const [showActionAlert, setShowActionAlert] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const activePersona = contacts.find(c => c.id === selectedPersonaId) || contacts[2];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMsgText = input.trim();
    const newMessages = [...messages, { role: "user" as const, content: userMsgText }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/agentforce", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map(m => ({
            role: m.role,
            content: m.role === "user" 
              ? `[CUSTOMER CONTEXT: Name: ${activePersona.name}, Email: ${activePersona.email}, SLA: ${activePersona.slaTier}] ${m.content}`
              : m.content
          }))
        })
      });

      const result = await res.json();
      
      setMessages(prev => [...prev, { role: "assistant", content: result.reply }]);

      if (result.actionTriggered) {
        setLastActionDetails(result.actionDetails);
        setShowActionAlert(true);
        onCaseCreatedByAI(); // Trigger data reload in main App
        
        // Auto-dismiss alert after 6 seconds
        setTimeout(() => {
          setShowActionAlert(false);
        }, 6000);
      }
    } catch (err) {
      console.error("Agentforce chat error:", err);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I apologize, I encountered a communication timeout with the Salesforce Service Cloud servers. Please ensure the dev server is active and try again." 
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        role: "assistant",
        content: `Hello ${activePersona ? activePersona.name : "there"}! I am **Agentforce**, the AI Service Agent assigned to your portal. \n\nHow can I help you today? Ask me about your order status or warranty eligibility!`
      }
    ]);
    setShowActionAlert(false);
  };

  return (
    <div className="bg-white border-l border-slate-200 flex flex-col h-full overflow-hidden text-left relative">
      
      {/* Widget Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-900 text-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-1.5 bg-blue-600 rounded-lg text-white">
            <Sparkles className="w-4 h-4 fill-white/20 animate-pulse" />
          </div>
          <div>
            <h2 className="font-bold text-sm tracking-wide">Agentforce AI Service Agent</h2>
            <p className="text-[10px] text-blue-400 font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>
              Autonomous Einstein Agent Active
            </p>
          </div>
        </div>
        
        <button 
          onClick={handleResetChat} 
          title="Reset Chat history"
          className="p-1.5 text-slate-400 hover:text-white rounded hover:bg-slate-800 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Persona Selector HUD */}
      <div className="bg-slate-50 border-b border-slate-200 p-3 flex flex-col gap-2 text-xs">
        <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase tracking-wider text-[10px]">
          <UserCheck className="w-4 h-4 text-blue-600" />
          <span>Simulation User Context</span>
        </div>
        <select
          value={selectedPersonaId}
          onChange={(e) => {
            setSelectedPersonaId(e.target.value);
            // reset chat with new persona
            const newPersona = contacts.find(c => c.id === e.target.value);
            if (newPersona) {
              setMessages([
                {
                  role: "assistant",
                  content: `Hello **${newPersona.name}**! I see you are logged in under **${newPersona.accountName}** with a **${newPersona.slaTier} SLA**. \n\nHow can I help you today? Ask me to track your orders or check product technical issues.`
                }
              ]);
            }
          }}
          className="w-full bg-white border border-slate-200 rounded px-2.5 py-1.5 text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 font-semibold cursor-pointer shadow-sm"
        >
          {contacts.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name} ({c.slaTier} SLA)
            </option>
          ))}
        </select>
      </div>

      {/* Floating Action Event Alert banner */}
      {showActionAlert && lastActionDetails && (
        <div className="absolute top-28 left-4 right-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 shadow-md z-10 animate-fade-in flex items-start gap-3">
          <Workflow className="w-6 h-6 text-blue-600 shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] uppercase font-bold text-blue-800 bg-blue-100 px-2 py-0.5 rounded">
                Salesforce Action Triggered
              </span>
              <span className="text-xs text-slate-400 font-bold font-mono">FLOW_ACTIVE</span>
            </div>
            <h4 className="font-bold text-slate-900 text-sm">
              Flow Created Case #{lastActionDetails.caseNumber}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              Agentforce auto-generated a **{lastActionDetails.type}** case. Case-Triggered Flows routed it to the **{lastActionDetails.queue}** queue with **{lastActionDetails.priority}** priority.
            </p>
          </div>
        </div>
      )}

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
        {messages.map((m, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-2.5 ${m.role === "user" ? "flex-row-reverse" : "flex-row"}`}
          >
            {/* Avatar */}
            <div className={`p-2 rounded-full shrink-0 shadow-sm ${m.role === "user" ? "bg-slate-800 text-white" : "bg-blue-600 text-white"}`}>
              {m.role === "user" ? (
                <User className="w-4 h-4" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
            </div>

            {/* Bubble */}
            <div className={`p-3.5 rounded-lg max-w-[85%] text-sm leading-relaxed shadow-sm space-y-2 whitespace-pre-wrap ${m.role === "user" ? "bg-slate-800 text-white rounded-tr-none" : "bg-white border border-slate-100 text-slate-800 rounded-tl-none"}`}>
              {/* Parse bolding and lists simply for clean markdown presentation */}
              {m.content.split("\n\n").map((para, i) => {
                // If it's a list item starting with *
                if (para.startsWith("* ")) {
                  return (
                    <ul key={i} className="list-disc list-inside space-y-1">
                      {para.split("\n").map((item, j) => {
                        const cleanItem = item.replace(/^\*\s*/, "");
                        return <li key={j} dangerouslySetInnerHTML={{ __html: formatBoldText(cleanItem) }}></li>;
                      })}
                    </ul>
                  );
                }
                return <p key={i} dangerouslySetInnerHTML={{ __html: formatBoldText(para) }}></p>;
              })}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="p-2 rounded-full bg-blue-600 text-white shrink-0 shadow-sm">
              <Sparkles className="w-4 h-4 animate-spin" />
            </div>
            <div className="bg-white border border-slate-100 text-slate-500 p-3.5 rounded-lg text-xs font-semibold rounded-tl-none shadow-sm flex items-center gap-1.5">
              <span>Agentforce is retrieving Salesforce metadata...</span>
              <span className="flex gap-0.5">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-200"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce delay-300"></span>
              </span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input box */}
      <form onSubmit={handleSend} className="p-3 border-t border-slate-200 flex gap-2 bg-white z-10 shadow-sm">
        <input
          type="text"
          placeholder={`Type message as ${activePersona ? activePersona.name : "customer"} (e.g. "Track order ORD-1001")...`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 border border-slate-200 rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-slate-50"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-2.5 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 shrink-0 transition-colors shadow-sm"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>

      {/* Suggested actions prompt HUD */}
      <div className="bg-slate-50 border-t border-slate-200 p-2.5 flex flex-wrap gap-1.5 justify-center text-[10px] font-bold text-slate-500 shrink-0">
        <span>Quick Sandbox Queries:</span>
        <button 
          onClick={() => setInput(`Where is my order ORD-1002?`)}
          className="bg-white hover:bg-slate-100 border border-slate-200 px-2 py-0.5 rounded shadow-sm text-blue-600 transition-colors"
        >
          "Where is ORD-1002?"
        </button>
        <button 
          onClick={() => setInput(`Check warranty coverage on my SoundWave headphones ORD-1001`)}
          className="bg-white hover:bg-slate-100 border border-slate-200 px-2 py-0.5 rounded shadow-sm text-blue-600 transition-colors"
        >
          "Is ORD-1001 covered?"
        </button>
        <button 
          onClick={() => setInput(`Please file a warranty claim for ORD-1001 because the headset left speaker is broken`)}
          className="bg-white hover:bg-slate-100 border border-slate-200 px-2 py-0.5 rounded shadow-sm text-blue-600 transition-colors"
        >
          "File claim for ORD-1001"
        </button>
      </div>

    </div>
  );
}

// Simple HTML text bold formatter **text** => <strong>text</strong>
function formatBoldText(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
}
