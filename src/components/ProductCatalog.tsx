/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Laptop, ShoppingCart, Tag, Compass, Calendar, CheckCircle2, AlertTriangle } from "lucide-react";
import { Product, Order } from "../types";

interface ProductCatalogProps {
  products: Product[];
  orders: Order[];
}

export default function ProductCatalog({ products, orders }: ProductCatalogProps) {
  
  // Helper to calculate warranty coverage relative to simulated system date 2026-07-11
  const getWarrantyCoverage = (order: Order, product?: Product) => {
    if (!product) return { status: "Unknown", remainingMonths: 0 };
    
    const purchaseDate = new Date(order.orderDate);
    const systemDate = new Date("2026-07-11");
    
    const diffYears = systemDate.getFullYear() - purchaseDate.getFullYear();
    const diffMonths = (diffYears * 12) + (systemDate.getMonth() - purchaseDate.getMonth());
    
    const remaining = product.warrantyMonths - diffMonths;
    const isActive = remaining >= 0;

    return {
      status: isActive ? "Active" : "Expired",
      monthsElapsed: diffMonths,
      monthsRemainingOrExpired: Math.abs(remaining),
      isActive
    };
  };

  const getDeliveryBadge = (status: Order['deliveryStatus']) => {
    switch (status) {
      case "Delivered":
        return "bg-green-100 text-green-800 font-semibold text-xs px-2.5 py-0.5 rounded-full";
      case "In Transit":
        return "bg-blue-100 text-blue-800 font-semibold text-xs px-2.5 py-0.5 rounded-full animate-pulse";
      case "Shipped":
        return "bg-indigo-100 text-indigo-800 font-semibold text-xs px-2.5 py-0.5 rounded-full";
      case "Pending":
        return "bg-yellow-100 text-yellow-800 font-semibold text-xs px-2.5 py-0.5 rounded-full";
    }
  };

  return (
    <div className="space-y-10 text-left">
      
      {/* Product Catalog Section */}
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Product & Asset Management</h1>
          <p className="text-sm text-gray-500 mt-1">Enterprise standard product definitions (`Product2` custom layout)</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p.id} className="bg-white border border-gray-200 rounded-lg p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded uppercase tracking-wider">
                    {p.category}
                  </span>
                  <h3 className="font-bold text-gray-900 mt-1.5 text-base">{p.name}</h3>
                  <span className="font-mono text-xs text-gray-400 font-semibold uppercase">{p.sku}</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-extrabold text-gray-900 block">${p.price}</span>
                  <span className="text-[10px] text-gray-400 font-semibold block">Retail List Price</span>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-xs text-gray-500">
                <span className="flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5" /> SKU Match Available
                </span>
                <span className="font-bold text-gray-700 bg-gray-50 border border-gray-100 px-2 py-1 rounded">
                  {p.warrantyMonths} Months Warranty
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Orders Tracking Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Order Shipment & Warranty Diagnostics</h2>
          <p className="text-sm text-gray-500 mt-1">Standard Orders and Delivery Status trackers integrated with Service Cloud</p>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100 text-xs font-bold text-gray-500 uppercase">
                  <th className="p-4 pl-6">Order Number</th>
                  <th className="p-4">Customer Account</th>
                  <th className="p-4">Asset Purchased</th>
                  <th className="p-4">Purchase Date</th>
                  <th className="p-4">Total Amount</th>
                  <th className="p-4">Delivery Status</th>
                  <th className="p-4 pr-6">Warranty Diagnostics</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {orders.map((o) => {
                  const product = products.find(p => p.id === o.productId);
                  const diag = getWarrantyCoverage(o, product);
                  
                  return (
                    <tr key={o.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="p-4 pl-6 font-mono font-bold text-blue-600">{o.orderNumber}</td>
                      <td className="p-4">
                        <span className="font-semibold text-gray-900 block">{o.contactName}</span>
                        <span className="font-mono text-[10px] text-gray-400 uppercase">{o.contactId}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-medium text-gray-800 block">{o.productName}</span>
                        <span className="text-xs text-gray-400 block font-mono uppercase">{product?.sku}</span>
                      </td>
                      <td className="p-4 text-gray-600">
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <Calendar className="w-3.5 h-3.5 text-gray-400" />
                          {o.orderDate}
                        </div>
                      </td>
                      <td className="p-4 font-bold text-gray-900">${o.totalAmount}</td>
                      <td className="p-4">{getDeliveryBadge(o.deliveryStatus)}</td>
                      <td className="p-4 pr-6">
                        {diag.isActive ? (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-1 rounded w-max">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Active ({diag.monthsRemainingOrExpired}m left)</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded w-max">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Expired ({diag.monthsRemainingOrExpired}m ago)</span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </div>
  );
}
