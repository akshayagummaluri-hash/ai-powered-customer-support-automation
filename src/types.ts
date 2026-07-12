/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Salesforce Equivalent Standard and Custom Object Fields
export interface Contact {
  id: string;               // Salesforce ID
  name: string;             // Name
  email: string;            // Email
  phone: string;            // Phone
  accountName: string;      // Account.Name
  country: string;          // MailingCountry
  slaTier: 'Platinum' | 'Gold' | 'Silver' | 'Standard'; // SLA_Tier__c
}

export interface Product {
  id: string;               // Salesforce ID
  name: string;             // Name
  sku: string;              // ProductCode (SKU)
  category: 'Smartphones' | 'Audio' | 'Laptops' | 'Wearables' | 'Smart Home'; // Category__c
  price: number;            // Price__c
  warrantyMonths: number;   // Warranty_Months__c
}

export interface Order {
  id: string;               // Salesforce ID
  orderNumber: string;      // OrderNumber (Standard)
  contactId: string;        // BillToContactId
  contactName: string;      // Contact.Name
  productId: string;        // Product__c
  productName: string;      // Product__r.Name
  orderDate: string;        // EffectiveDate
  quantity: number;         // Quantity__c
  totalAmount: number;      // TotalAmount
  deliveryStatus: 'Pending' | 'Shipped' | 'In Transit' | 'Delivered'; // Delivery_Status__c
  trackingNumber: string;   // Tracking_Number__c
  shippingAddress: string;  // ShippingAddress
}

export interface Case {
  id: string;               // Salesforce ID
  caseNumber: string;       // CaseNumber (Standard)
  subject: string;          // Subject
  description: string;      // Description
  contactId: string;        // ContactId (Standard)
  contactName: string;      // Contact.Name
  productId: string;        // Product__c
  productName: string;      // Product__r.Name
  type: 'Technical Support' | 'Returns & Replacements' | 'Warranty Claims' | 'General Support'; // Type (Standard)
  priority: 'Critical' | 'High' | 'Medium' | 'Low'; // Priority (Standard)
  status: 'New' | 'Working' | 'Escalated' | 'Approved' | 'Rejected' | 'Closed'; // Status (Standard)
  queue: 'General Queue' | 'Technical Support Queue' | 'Warranty & Returns Queue' | 'Priority Queue'; // Owner / Support Queue
  createdDate: string;      // CreatedDate
  closedDate?: string;      // ClosedDate
  escalatedReason?: string; // Escalated_Reason__c
  slaStatus: 'Within SLA' | 'Warning' | 'Breached'; // SLA_Status__c
  warrantyClaimId?: string; // Warranty_Claim__c
}

export interface WarrantyClaim {
  id: string;               // Custom Object: Warranty_Claim__c
  caseId: string;           // Case__c Lookup
  caseNumber: string;       // Case__r.CaseNumber
  orderId: string;          // Order__c Lookup
  orderNumber: string;      // Order__r.OrderNumber
  productId: string;        // Product__c Lookup
  productName: string;      // Product__r.Name
  purchaseDate: string;     // Purchase_Date__c
  warrantyStatus: 'Active' | 'Expired'; // Warranty_Status__c
  claimStatus: 'Submitted' | 'Under Review' | 'Approved' | 'Rejected'; // Claim_Status__c
  claimAmount: number;      // Claim_Amount__c
  replacementUnitSent: boolean; // Replacement_Unit_Sent__c
  approvalNotes?: string;   // Approval_Notes__c
  reviewerName?: string;    // Reviewer_Name__c
}

// Support Queues metadata
export interface SupportQueue {
  id: string;
  name: string;
  developerName: string;
  department: string;
  activeAgentsCount: number;
}

// Flow Audit Logs for tracing simulation
export interface FlowTraceStep {
  flowName: string;
  timestamp: string;
  description: string;
  outcome: string;
}

export interface SalesforceState {
  contacts: Contact[];
  products: Product[];
  orders: Order[];
  cases: Case[];
  warrantyClaims: WarrantyClaim[];
  traceLogs: FlowTraceStep[];
}
