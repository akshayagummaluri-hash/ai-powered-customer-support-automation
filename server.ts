/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { Contact, Product, Order, Case, WarrantyClaim, FlowTraceStep } from "./src/types";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// ==========================================
// IN-MEMORY SALESFORCE SIMULATED DATA
// ==========================================

const INITIAL_CONTACTS: Contact[] = [
  { id: "cnt_01", name: "Liam Johansson", email: "liam.j@platinum.se", phone: "+46 8 123 4567", accountName: "Johansson Tech AB", country: "Sweden", slaTier: "Platinum" },
  { id: "cnt_02", name: "Yuki Tanaka", email: "y.tanaka@goldcorp.jp", phone: "+81 3 5555 0192", accountName: "Tanaka Imports", country: "Japan", slaTier: "Gold" },
  { id: "cnt_03", name: "John Doe", email: "john.doe@gmail.com", phone: "+1 555 789 0123", accountName: "Individual Consumer", country: "United States", slaTier: "Standard" },
  { id: "cnt_04", name: "Sophia Martinez", email: "sophia.m@silverltd.es", phone: "+34 91 123 4567", accountName: "Martinez Consultants", country: "Spain", slaTier: "Silver" },
  { id: "cnt_05", name: "Marcus Vance", email: "marcus.vance@ukcorp.co.uk", phone: "+44 20 7946 0192", accountName: "Vance Tech Holdings", country: "United Kingdom", slaTier: "Platinum" }
];

const INITIAL_PRODUCTS: Product[] = [
  { id: "prd_01", name: "Apex Pro Smartphone", sku: "APX-PHN-01", category: "Smartphones", price: 999, warrantyMonths: 24 },
  { id: "prd_02", name: "SoundWave ANC Headphones", sku: "SND-WAV-02", category: "Audio", price: 249, warrantyMonths: 12 },
  { id: "prd_03", name: "Quantum Book Laptop", sku: "QNT-BOK-03", category: "Laptops", price: 1499, warrantyMonths: 24 },
  { id: "prd_04", name: "ChronoFit Smartwatch", sku: "CHR-FIT-04", category: "Wearables", price: 199, warrantyMonths: 12 },
  { id: "prd_05", name: "Aura Smart Hub", sku: "AUR-HUB-05", category: "Smart Home", price: 129, warrantyMonths: 12 }
];

// Set purchase dates relative to the current simulated date 2026-07-11
const INITIAL_ORDERS: Order[] = [
  { id: "ord_1001", orderNumber: "ORD-1001", contactId: "cnt_03", contactName: "John Doe", productId: "prd_02", productName: "SoundWave ANC Headphones", orderDate: "2026-05-10", quantity: 1, totalAmount: 249, deliveryStatus: "Delivered", trackingNumber: "TRK9837284", shippingAddress: "123 Main St, Springfield, IL, USA" },
  { id: "ord_1002", orderNumber: "ORD-1002", contactId: "cnt_02", contactName: "Yuki Tanaka", productId: "prd_01", productName: "Apex Pro Smartphone", orderDate: "2026-07-09", quantity: 1, totalAmount: 999, deliveryStatus: "In Transit", trackingNumber: "TRK7728392", shippingAddress: "Chiyoda-ku, Tokyo, Japan" },
  { id: "ord_1003", orderNumber: "ORD-1003", contactId: "cnt_01", contactName: "Liam Johansson", productId: "prd_03", productName: "Quantum Book Laptop", orderDate: "2025-09-15", quantity: 1, totalAmount: 1499, deliveryStatus: "Delivered", trackingNumber: "TRK5529381", shippingAddress: "Sveavägen 45, Stockholm, Sweden" },
  { id: "ord_1004", orderNumber: "ORD-1004", contactId: "cnt_04", contactName: "Sophia Martinez", productId: "prd_04", productName: "ChronoFit Smartwatch", orderDate: "2025-05-01", quantity: 1, totalAmount: 199, deliveryStatus: "Delivered", trackingNumber: "TRK2283918", shippingAddress: "Gran Via 12, Madrid, Spain" }, // 14 months ago (expired warranty)
  { id: "ord_1005", orderNumber: "ORD-1005", contactId: "cnt_01", contactName: "Liam Johansson", productId: "prd_04", productName: "ChronoFit Smartwatch", orderDate: "2026-06-01", quantity: 2, totalAmount: 398, deliveryStatus: "Delivered", trackingNumber: "TRK3382910", shippingAddress: "Sveavägen 45, Stockholm, Sweden" } // Within warranty
];

const INITIAL_CASES: Case[] = [
  { id: "cs_1001", caseNumber: "CS-1001", subject: "Quantum Book Laptop flickering screen", description: "The screen flickers occasionally on low brightness. This happens on battery and plug-in. Please assist.", contactId: "cnt_01", contactName: "Liam Johansson", productId: "prd_03", productName: "Quantum Book Laptop", type: "Technical Support", priority: "High", status: "Working", queue: "Technical Support Queue", createdDate: "2026-07-10T09:00:00Z", slaStatus: "Within SLA" },
  { id: "cs_1002", caseNumber: "CS-1002", subject: "Inquiry about delivery date", description: "I noticed my Apex Pro phone order ORD-1002 is in transit. Can I get an estimated day of delivery?", contactId: "cnt_02", contactName: "Yuki Tanaka", productId: "prd_01", productName: "Apex Pro Smartphone", type: "General Support", priority: "Medium", status: "New", queue: "General Queue", createdDate: "2026-07-11T14:30:00Z", slaStatus: "Within SLA" },
  { id: "cs_1003", caseNumber: "CS-1003", subject: "Defective SoundWave headphones left speaker", description: "The left speaker is completely silent. Purchased 2 months ago under ORD-1001. Requesting a warranty replacement.", contactId: "cnt_03", contactName: "John Doe", productId: "prd_02", productName: "SoundWave ANC Headphones", type: "Warranty Claims", priority: "Medium", status: "New", queue: "Warranty & Returns Queue", createdDate: "2026-07-11T10:15:00Z", slaStatus: "Within SLA", warrantyClaimId: "claim_2001" }
];

const INITIAL_CLAIMS: WarrantyClaim[] = [
  { id: "claim_2001", caseId: "cs_1003", caseNumber: "CS-1003", orderId: "ord_1001", orderNumber: "ORD-1001", productId: "prd_02", productName: "SoundWave ANC Headphones", purchaseDate: "2026-05-10", warrantyStatus: "Active", claimStatus: "Submitted", claimAmount: 249, replacementUnitSent: false, approvalNotes: "", reviewerName: "" }
];

const INITIAL_TRACE_LOGS: FlowTraceStep[] = [
  { flowName: "Salesforce Support Router Flow", timestamp: "2026-07-11T10:15:05Z", description: "New Case CS-1003 routing initiated. Type detected as 'Warranty Claims'. SLA evaluated.", outcome: "Routed to Warranty & Returns Queue. Case assigned." },
  { flowName: "SLA Tier Matrix Engine", timestamp: "2026-07-11T10:15:05Z", description: "Contact John Doe evaluated. SLA Tier is Standard.", outcome: "SLA Target set to 24-hour response." }
];

const salesforceState = {
  contacts: INITIAL_CONTACTS,
  products: INITIAL_PRODUCTS,
  orders: INITIAL_ORDERS,
  cases: INITIAL_CASES,
  warrantyClaims: INITIAL_CLAIMS,
  traceLogs: INITIAL_TRACE_LOGS
};

// Next auto-incrementing ID counters
let caseCounter = 1004;
let claimCounter = 2002;

// ==========================================
// LAZY INITIALIZATION FOR GEMINI CLIENT
// ==========================================
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "MY_GEMINI_API_KEY") {
      throw new Error("GEMINI_API_KEY environment variable is not configured in Secrets");
    }
    aiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
  }
  return aiClient;
}

// ==========================================
// SALESFORCE AUTOMATION FLOW SIMULATORS
// ==========================================

/**
 * Simulates a Salesforce Record-Triggered Flow for Case Creation:
 * 1. Automatically sets Case Priority based on SLA and Case Type
 * 2. Routes Case to appropriate Queue (Technical Support Queue, Warranty & Returns Queue, Priority Queue, General Queue)
 * 3. Creates Warranty Claim custom object record if Case Type is 'Warranty Claims'
 * 4. Adds Flow Audit Trace Logs
 */
function runSalesforceCaseFlow(newCase: any, contact: any, product: any, orderNumber?: string): any {
  const traces: any[] = [];
  const timestamp = new Date().toISOString();

  traces.push({
    flowName: "Salesforce Support Router Flow",
    timestamp,
    description: `Trigger condition: After Insert Case #${newCase.caseNumber}. User Context: ${contact ? contact.name : "Guest"} (${contact ? contact.slaTier : "Standard"} SLA)`,
    outcome: "Flow activated successfully."
  });

  // 1. SLA Matrix & Priority Assignment
  let priority = newCase.priority || "Medium";
  if (contact && contact.slaTier === "Platinum") {
    priority = "High";
    if (newCase.type === "Technical Support") {
      priority = "Critical";
    }
    traces.push({
      flowName: "Salesforce SLA Escalation Rule",
      timestamp,
      description: `Evaluate SLA Priority Rules: Customer SLA is Platinum, Case Type is ${newCase.type}`,
      outcome: `Case priority auto-escalated to '${priority}'.`
    });
  } else if (contact && contact.slaTier === "Gold" && newCase.type === "Technical Support") {
    priority = "High";
    traces.push({
      flowName: "Salesforce SLA Escalation Rule",
      timestamp,
      description: `Evaluate SLA Priority Rules: Customer SLA is Gold, Case Type is ${newCase.type}`,
      outcome: "Case priority set to 'High'."
    });
  }

  newCase.priority = priority;

  // 2. Queue Assignment Logic (Omni-Channel Routing)
  let queue = "General Queue";
  if (priority === "Critical") {
    queue = "Priority Queue";
  } else if (newCase.type === "Technical Support") {
    queue = "Technical Support Queue";
  } else if (newCase.type === "Returns & Replacements" || newCase.type === "Warranty Claims") {
    queue = "Warranty & Returns Queue";
  }

  newCase.queue = queue;
  traces.push({
    flowName: "Omni-Channel Support Routing Flow",
    timestamp,
    description: `Evaluating Routing Tree: Priority is '${priority}', Type is '${newCase.type}'`,
    outcome: `Case routed to and owned by: '${queue}'.`
  });

  // 3. Warranty Claim Auto-Generation Flow
  if (newCase.type === "Warranty Claims") {
    traces.push({
      flowName: "Warranty Claim Auto-Provisioner Flow",
      timestamp,
      description: "Detecting Warranty Claim requirement. Evaluating order matching...",
      outcome: "Initiating warranty lookup."
    });

    // Try to find a matching order
    let matchedOrder = salesforceState.orders.find(o => o.contactId === newCase.contactId && o.productId === newCase.productId);
    if (orderNumber) {
      const orderSearch = salesforceState.orders.find(o => o.orderNumber.toUpperCase() === orderNumber.toUpperCase());
      if (orderSearch) matchedOrder = orderSearch;
    }

    if (matchedOrder) {
      // Calculate warranty status based on product warranty months and current date 2026-07-11
      const pDate = new Date(matchedOrder.orderDate);
      const currDate = new Date("2026-07-11");
      const diffMonths = (currDate.getFullYear() - pDate.getFullYear()) * 12 + (currDate.getMonth() - pDate.getMonth());
      const isWarrantyActive = diffMonths <= (product ? product.warrantyMonths : 12);

      const claimId = `claim_${claimCounter++}`;
      const newClaim: WarrantyClaim = {
        id: claimId,
        caseId: newCase.id,
        caseNumber: newCase.caseNumber,
        orderId: matchedOrder.id,
        orderNumber: matchedOrder.orderNumber,
        productId: matchedOrder.productId,
        productName: matchedOrder.productName,
        purchaseDate: matchedOrder.orderDate,
        warrantyStatus: isWarrantyActive ? "Active" : "Expired",
        claimStatus: "Submitted",
        claimAmount: matchedOrder.totalAmount,
        replacementUnitSent: false,
        approvalNotes: "",
        reviewerName: ""
      };

      salesforceState.warrantyClaims.push(newClaim);
      newCase.warrantyClaimId = claimId;

      traces.push({
        flowName: "Warranty Claim Auto-Provisioner Flow",
        timestamp,
        description: `Order ${matchedOrder.orderNumber} matched. Warranty duration: ${product ? product.warrantyMonths : 12} months. Calculated duration elapsed: ${diffMonths} months.`,
        outcome: `Created Warranty_Claim__c (${claimId}) with status '${isWarrantyActive ? "Active" : "Expired"}'. Case updated.`
      });
    } else {
      traces.push({
        flowName: "Warranty Claim Auto-Provisioner Flow",
        timestamp,
        description: "No matching order found in database for customer and product.",
        outcome: "Created case without automatic Warranty Claim object linkage. Agent review needed."
      });
    }
  }

  // 4. Send Notifications Flow
  traces.push({
    flowName: "Automated Customer Notification Flow",
    timestamp,
    description: `Trigger notification email and SMS to ${contact ? contact.email : "customer"}`,
    outcome: `Sent confirmation notification. Message: "Your Case #${newCase.caseNumber} has been opened and assigned to ${queue} with priority ${priority}."`
  });

  salesforceState.traceLogs.push(...traces);
  return newCase;
}

// ==========================================
// EXPRSS API ROUTE DEFINITIONS
// ==========================================

// Get complete Salesforce state
app.get("/api/data", (req, res) => {
  res.json(salesforceState);
});

// Reset Salesforce state to initial seed data
app.post("/api/data/reset", (req, res) => {
  salesforceState.contacts = [...INITIAL_CONTACTS];
  salesforceState.products = [...INITIAL_PRODUCTS];
  salesforceState.orders = [...INITIAL_ORDERS];
  salesforceState.cases = [...INITIAL_CASES];
  salesforceState.warrantyClaims = [...INITIAL_CLAIMS];
  salesforceState.traceLogs = [
    { flowName: "Salesforce System Reset", timestamp: new Date().toISOString(), description: "Administrator triggered Salesforce Database & Flows reset.", outcome: "Database seeding successfully reinitialized." }
  ];
  caseCounter = 1004;
  claimCounter = 2002;
  res.json({ success: true, message: "Database re-seeded successfully", data: salesforceState });
});

// Log a Case Manually (From Service Cloud Console or Customer Portal)
app.post("/api/case", (req, res) => {
  const { contactId, productId, subject, description, type, orderNumber } = req.body;

  const contact = salesforceState.contacts.find(c => c.id === contactId) || salesforceState.contacts[2]; // Default to John Doe
  const product = salesforceState.products.find(p => p.id === productId) || salesforceState.products[1]; // Default to headphones

  const newCaseId = `cs_${caseCounter}`;
  const caseNum = `CS-${caseCounter++}`;

  const newCase = {
    id: newCaseId,
    caseNumber: caseNum,
    subject: subject || "Inquiry",
    description: description || "",
    contactId: contact.id,
    contactName: contact.name,
    productId: product.id,
    productName: product.name,
    type: type || "General Support",
    priority: "Medium", // Will be overridden by flow
    status: "New",
    queue: "General Queue", // Will be overridden by flow
    createdDate: new Date().toISOString(),
    slaStatus: "Within SLA"
  };

  // Run Salesforce automated flows!
  const finalCase = runSalesforceCaseFlow(newCase, contact, product, orderNumber);
  salesforceState.cases.unshift(finalCase);

  res.json({ success: true, case: finalCase, data: salesforceState });
});

// Approve or Reject a Warranty Claim (Salesforce Manager/Agent Approval Workflow)
app.post("/api/warranty-claim/review", (req, res) => {
  const { claimId, claimStatus, reviewerName, approvalNotes } = req.body;
  const timestamp = new Date().toISOString();

  const claim = salesforceState.warrantyClaims.find(c => c.id === claimId);
  if (!claim) {
    return res.status(404).json({ success: false, message: "Claim not found" });
  }

  claim.claimStatus = claimStatus; // 'Approved' or 'Rejected'
  claim.reviewerName = reviewerName || "Service Manager";
  claim.approvalNotes = approvalNotes || "";

  // Trigger Approval Post-Actions (Salesforce Approval Process Actions)
  const relatedCase = salesforceState.cases.find(c => c.id === claim.caseId);
  if (relatedCase) {
    relatedCase.status = claimStatus; // Approved or Rejected
    if (claimStatus === "Approved") {
      claim.replacementUnitSent = true;
      relatedCase.status = "Closed";
      relatedCase.closedDate = timestamp;
    }
  }

  const traces = [
    {
      flowName: "Warranty Claims Approval Process",
      timestamp,
      description: `Approval step executed. Reviewer: ${reviewerName}. Status transition: Submitted -> ${claimStatus}. Claims amount: $${claim.claimAmount}`,
      outcome: `Approval action applied. Related Case #${claim.caseNumber} updated to '${claimStatus === "Approved" ? "Closed (Approved)" : "Rejected"}'`
    }
  ];

  if (claimStatus === "Approved") {
    traces.push({
      flowName: "ERP Shipment Trigger Flow",
      timestamp,
      description: `Generating replacement shipment for Order #${claim.orderNumber}. Dispatching product code ${claim.productId}.`,
      outcome: `Replacement unit dispatched. Shipping details sent to customer ${relatedCase ? relatedCase.contactName : ""}.`
    });
  }

  salesforceState.traceLogs.push(...traces);

  res.json({ success: true, claim, data: salesforceState });
});

// Agentforce AI Service Agent Chat Endpoint
app.post("/api/agentforce", async (req, res) => {
  const { messages } = req.body; // Array of { role: 'user' | 'assistant', content: string }
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "Messages are required" });
  }

  const latestMessage = messages[messages.length - 1].content;

  // Build the database context for the AI Agentforce agent
  const contactCtx = JSON.stringify(salesforceState.contacts, null, 2);
  const productCtx = JSON.stringify(salesforceState.products, null, 2);
  const orderCtx = JSON.stringify(salesforceState.orders, null, 2);
  const caseCtx = JSON.stringify(salesforceState.cases.slice(0, 5), null, 2); // Send recent 5 cases for scale

  const systemInstruction = `You are Agentforce AI Service Agent, a high-performance Salesforce autonomous AI agent powered by Service Cloud Einstein.
Your job is to answer customer questions, lookup orders, verify warranty claims eligibility, and help users automatically log cases or initiate returns/replacements.

Current System Date: 2026-07-11

Our customer data (Simulated Salesforce Contacts/Accounts):
${contactCtx}

Our product catalog (Apex Electronics):
${productCtx}

Our orders database:
${orderCtx}

Active Case History (Service Cloud):
${caseCtx}

DIRECTIONS:
1. Always speak professionally and elegantly. Be concise but extremely helpful, matching the tone of Salesforce Service Cloud.
2. If the user asks for order tracking, look it up in the orders list by their order number (e.g. ORD-1001) or their name/email. Detail the item, purchase date, total amount, delivery status, and tracking number.
3. If the user asks for warranty eligibility:
   - Identify their order and purchase date.
   - Cross-reference with the product's "warrantyMonths".
   - If within warranty, let them know they are eligible and offer to file a replacement claim immediately.
   - If outside warranty (expired), explain clearly that the warranty has expired, but offer to open a tech support or repair case.
4. AUTOMATED CASE ACTIONS (CRITICAL):
   If the user asks you to log a case, file a complaint, or initiate a warranty claim, confirm the action in your message. At the absolute end of your response, you MUST output a structured command in this exact format:
   [ACTION: CREATE_CASE | <contact_email> | <order_number_or_none> | <case_subject> | <detailed_description> | <case_type>]
   
   Ensure the bracketed command uses standard vertical bars "|" to separate parameters, and is placed at the very end of your response.
   Choose the appropriate case_type from: "Technical Support", "Warranty Claims", "Returns & Replacements", "General Support".
   Example: [ACTION: CREATE_CASE | john.doe@gmail.com | ORD-1001 | Defective Headphones Replacement | Left speaker is dead. | Warranty Claims]

Keep your responses conversational, accurate, and completely aligned with Service Cloud telemetry. Do not mention system variables or JSON formatting to the user.`;

  try {
    // Attempt real server-side Gemini API call
    const ai = getGeminiClient();

    // Map historical messages to standard chat format
    const chatContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    // In @google/genai, we use generateContent on ai.models
    const chat = ai.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
      history: chatContents.slice(0, -1) // pass history excluding the last prompt
    });

    const response = await chat.sendMessage({ message: latestMessage });
    let text = response.text || "I apologize, I am unable to process that request at the moment.";

    // Process automated action if generated in the AI output!
    let actionTriggered = false;
    let actionDetails = null;

    const actionRegex = /\[ACTION:\s*CREATE_CASE\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|]+)\|\s*([^|\]]+)\]/i;
    const match = text.match(actionRegex);

    if (match) {
      const email = match[1].trim();
      const orderNum = match[2].trim();
      const subject = match[3].trim();
      const desc = match[4].trim();
      const type = match[5].trim() as any;

      // Clean the AI output text to remove the action marker before sending back to UI
      text = text.replace(actionRegex, "").trim();

      // Look up contact by email
      let contact = salesforceState.contacts.find(c => c.email.toLowerCase() === email.toLowerCase());
      if (!contact) {
        // Fallback or create quick contact
        contact = salesforceState.contacts[2]; // John Doe
      }

      // Look up product by order number
      let productId = "prd_02"; // headphones default
      if (orderNum && orderNum.toLowerCase() !== "none") {
        const order = salesforceState.orders.find(o => o.orderNumber.toUpperCase() === orderNum.toUpperCase());
        if (order) productId = order.productId;
      }

      const newCaseId = `cs_${caseCounter}`;
      const caseNum = `CS-${caseCounter++}`;

      const newCase = {
        id: newCaseId,
        caseNumber: caseNum,
        subject,
        description: desc,
        contactId: contact.id,
        contactName: contact.name,
        productId,
        productName: salesforceState.products.find(p => p.id === productId)?.name || "Unknown Product",
        type,
        priority: "Medium",
        status: "New",
        queue: "General Queue",
        createdDate: new Date().toISOString(),
        slaStatus: "Within SLA"
      };

      const finalCase = runSalesforceCaseFlow(newCase, contact, salesforceState.products.find(p => p.id === productId), orderNum);
      salesforceState.cases.unshift(finalCase);

      actionTriggered = true;
      actionDetails = {
        caseNumber: caseNum,
        type,
        queue: finalCase.queue,
        priority: finalCase.priority
      };
    }

    res.json({
      reply: text,
      actionTriggered,
      actionDetails,
      data: salesforceState
    });

  } catch (err: any) {
    // GRACEFUL FALLBACK - Rule-based AI Agentforce Simulation
    console.warn("Gemini API call failed or is unconfigured. Running smart local rule-based simulation instead. Error:", err.message);

    let reply = "I am Agentforce, your virtual assistant. Let me help you with your inquiry.";
    let actionTriggered = false;
    let actionDetails = null;

    const query = latestMessage.toLowerCase();

    if (query.includes("order") || query.includes("track") || query.includes("status")) {
      // Find order matches
      const matchedOrder = salesforceState.orders.find(o => query.includes(o.orderNumber.toLowerCase()) || query.includes(o.contactName.toLowerCase().split(" ")[0]));
      if (matchedOrder) {
        reply = `Hello! I have located Order **${matchedOrder.orderNumber}** in our system. \n\n* **Item:** ${matchedOrder.productName}\n* **Purchase Date:** ${matchedOrder.orderDate}\n* **Total Amount:** $${matchedOrder.totalAmount}\n* **Status:** ${matchedOrder.deliveryStatus}\n* **Tracking Number:** ${matchedOrder.trackingNumber}\n\nIs there anything else I can assist you with?`;
      } else {
        reply = "I'd be happy to check your order status! Could you please provide your Order Number (e.g., ORD-1001) or the email address associated with your purchase?";
      }
    } else if (query.includes("warranty") || query.includes("expired") || query.includes("eligible")) {
      // Find orders
      const matchedOrder = salesforceState.orders.find(o => query.includes(o.orderNumber.toLowerCase()) || query.includes("1001") || query.includes("1003") || query.includes("1004") || query.includes("1005"));
      if (matchedOrder) {
        const product = salesforceState.products.find(p => p.id === matchedOrder.productId);
        const pDate = new Date(matchedOrder.orderDate);
        const currDate = new Date("2026-07-11");
        const diffMonths = (currDate.getFullYear() - pDate.getFullYear()) * 12 + (currDate.getMonth() - pDate.getMonth());
        const isWarrantyActive = diffMonths <= (product ? product.warrantyMonths : 12);

        if (isWarrantyActive) {
          reply = `Great news! I verified that Order **${matchedOrder.orderNumber}** containing the **${matchedOrder.productName}** (purchased on ${matchedOrder.orderDate}) is fully **Active** under our ${product ? product.warrantyMonths : 12}-month warranty program.\n\nWould you like me to initiate a Warranty Claims case and request a free replacement unit for you?`;
        } else {
          reply = `I looked up Order **${matchedOrder.orderNumber}** for the **${matchedOrder.productName}**. This item was purchased on **${matchedOrder.orderDate}**. \n\nSince this is past the ${product ? product.warrantyMonths : 12}-month warranty window, the warranty has unfortunately **Expired**. However, I can still open a Standard Technical Support Case to help you troubleshoot or arrange a paid repair. Would you like me to do that?`;
        }
      } else {
        reply = "I can definitely check your warranty status and eligibility! Please provide your Order Number (like ORD-1001) so I can verify the purchase date against our system metrics.";
      }
    } else if (query.includes("file") || query.includes("log") || query.includes("create") || query.includes("replace") || query.includes("yes, please") || query.includes("initiate")) {
      // Create a mock case for John Doe OR Yuki Tanaka
      const contact = salesforceState.contacts[2]; // John Doe
      const product = salesforceState.products[1]; // Soundwave Headphones
      const orderNum = "ORD-1001";

      const newCaseId = `cs_${caseCounter}`;
      const caseNum = `CS-${caseCounter++}`;

      const newCase = {
        id: newCaseId,
        caseNumber: caseNum,
        subject: query.includes("warranty") || query.includes("replace") ? "Warranty Claim: SoundWave ANC Headphones" : "Assisted Technical Support: Apex Gadget",
        description: `Logged automatically via Agentforce Assistant: ${latestMessage}`,
        contactId: contact.id,
        contactName: contact.name,
        productId: product.id,
        productName: product.name,
        type: query.includes("warranty") || query.includes("replace") ? "Warranty Claims" : "Technical Support",
        priority: "Medium",
        status: "New",
        queue: "General Queue",
        createdDate: new Date().toISOString(),
        slaStatus: "Within SLA"
      };

      const finalCase = runSalesforceCaseFlow(newCase, contact, product, orderNum);
      salesforceState.cases.unshift(finalCase);

      actionTriggered = true;
      actionDetails = {
        caseNumber: caseNum,
        type: newCase.type,
        queue: finalCase.queue,
        priority: finalCase.priority
      };

      reply = `I have successfully initiated Case **${caseNum}** on your behalf in our Salesforce Service Cloud. \n\n* **Case Type:** ${newCase.type}\n* **Assigned Queue:** ${finalCase.queue}\n* **Case Priority:** ${finalCase.priority}\n\nOur service routing automation has assigned this to our specialized team, and a tracking update has been dispatched to your email (${contact.email}). Is there anything else I can do for you?`;
    } else {
      reply = `Hello! I am **Agentforce**, the autonomous customer service assistant for Apex Electronics. I can assist you with:\n\n* **Order Tracking & Delivery Status** (e.g., "Where is my order ORD-1002?")\n* **Warranty Coverage Inspections** (e.g., "Is my headset ORD-1001 covered under warranty?")\n* **Automated Returns, Warranty Replacements & Support Cases**\n\nHow can I help you today?`;
    }

    res.json({
      reply,
      actionTriggered,
      actionDetails,
      data: salesforceState
    });
  }
});

// ==========================================
// VITE INTEGRATION AND SERVER BOOTSTRAP
// ==========================================

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
