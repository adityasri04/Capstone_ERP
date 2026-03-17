// --- Step 1: Imports ---
import { useQuery } from "react-query";
import { useNavigate, useParams } from "react-router-dom";
import { updateCustomerSummary, getCustomerById, getEndCustomersByDealer, getDealerAnalytics } from "@/lib/api";
import React from "react";


export default function CustomersInfo() {
  // --- Step 2: Setup ---
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  React.useEffect(() => {
    async function updateSummary() {
      try {
        await updateCustomerSummary();
        console.log("Customer summary updated successfully.");
      } catch (error) {
        console.error("Failed to update customer summary:", error);
      }
    }
    updateSummary();
  }, []);
  console.log("Customer component rendered with ID:", id);
  const { data: customer, isLoading, error } = useQuery(
    ['customers', id], 
    () => getCustomerById(id!),
    {
      enabled: !!id, // Only run the query if the id exists
    }
  );

  const isDealer = customer?.customer_type?.toLowerCase() === "dealer";

  // Fetch end customers for dealers
  const { data: endCustomers = [] } = useQuery(
    ['endCustomers', customer?.name],
    () => getEndCustomersByDealer(customer!.name),
    {
      enabled: !!customer && isDealer,
    }
  );

  // Fetch dealer analytics with end customer split
  const { data: dealerAnalytics } = useQuery(
    ['dealerAnalytics', id],
    () => getDealerAnalytics(id!),
    {
      enabled: !!id && isDealer,
    }
  );

  const handleEdit = () => {
    if (!id) return;
    navigate(`/customers/edit/${id}`);
  };

  // --- Step 4: Render Logic ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-lg text-gray-600">Loading customer details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <svg className="w-12 h-12 text-red-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
          <p className="text-lg text-red-600">Error loading customer details</p>
        </div>
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <svg className="w-12 h-12 text-gray-600 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <p className="text-lg text-gray-600">Customer not found</p>
        </div>
      </div>
    );
  }

  const generalFields = [
    { label: "Customer Code", value: customer.customer_code },
    { label: "Name", value: customer.name },
    { label: "Address", value: customer.address },
    { label: "City", value: customer.city },
    { label: "State", value: customer.state },
    { label: "Pin Code", value: customer.pin_code },
    { label: "GST No.", value: customer.gst_no },
    { label: "PAN No.", value: customer.pan_no }
  ];

  const additionalFields = isDealer ? [
    { label: "Total Invoice Amount", value: dealerAnalytics?.total_invoice_amount || customer.total_invoice_amount },
    { label: "Total Orders", value: dealerAnalytics?.total_orders || customer.closed_order_count }
  ] : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg flex items-center justify-center shadow-md`}>
                {isDealer ? (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                ) : (
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 capitalize">
                  {customer.customer_type} Details
                </h1>
                <p className="text-gray-600 mt-1">View and manage {customer.customer_type?.toLowerCase()} information</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span>Download PDF</span>
              </button>
              <button 
                onClick={handleEdit} 
                className={`px-4 py-2 bg-gradient-to-r ${isDealer ? "from-purple-500 to-indigo-600" : "from-blue-500 to-indigo-600"} text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className={`bg-gradient-to-r from-gray-50 ${isDealer ? "to-purple-50" : "to-blue-50"} px-8 py-6 border-b border-gray-200`}>
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg flex items-center justify-center`}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Basic contact and location details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalFields.map(({ label, value }, index) => (
                <div className="space-y-2" key={index}>
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 ${isDealer ? "bg-purple-500" : "bg-blue-500"} rounded-full`}></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {value || "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* End Customers List (Only for Dealers) */}
        {isDealer && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-purple-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">End Customers List</h2>
                  <p className="text-gray-600 text-sm">List of end customers associated with this dealer</p>
                </div>
              </div>
            </div>
            <div className="p-8">
              {endCustomers.length > 0 ? (
                <div className="space-y-3">
                  {endCustomers.map((ec: any, index: number) => (
                    <div key={ec.id || index} className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg border border-purple-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-lg font-semibold text-gray-900">{ec.end_customer_name}</p>
                          <p className="text-sm text-gray-600">Added: {new Date(ec.created_at).toLocaleDateString()}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <svg className="w-12 h-12 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <p>No end customers found. End customers will be added automatically when sales orders are created.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Additional Information Card (Only for Dealers) */}
        {isDealer && additionalFields.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-purple-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Dealer Analytics</h2>
                  <p className="text-gray-600 text-sm">Business performance and order statistics</p>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {additionalFields.map(({ label, value }, index) => (
                  <div className="space-y-2" key={index}>
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-purple-50 px-4 py-3 rounded-lg border border-purple-200">
                      {typeof value === 'number' && label.includes('Amount') 
                        ? `₹${(value || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` 
                        : label.includes('Orders') 
                          ? `${value || 0} Orders`
                          : value || "-"}
                    </p>
                  </div>
                ))}
              </div>
              
              {/* End Customer Wise Split */}
              {dealerAnalytics?.end_customer_analytics && dealerAnalytics.end_customer_analytics.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">End Customer Wise Split</h3>
                  <div className="space-y-3">
                    {dealerAnalytics.end_customer_analytics.map((ecAnalytics: any, index: number) => (
                      <div key={index} className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <p className="text-lg font-semibold text-gray-900">
                              {ecAnalytics.end_customer_name} (End Customer)
                            </p>
                          </div>
                          <div className="flex items-center space-x-8">
                            <div className="text-right">
                              <p className="text-sm text-gray-600">Orders</p>
                              <p className="text-lg font-semibold text-indigo-900">
                                {ecAnalytics.order_count || 0} Orders
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-600">Invoice Amount</p>
                              <p className="text-lg font-semibold text-indigo-900">
                                ₹{(ecAnalytics.invoice_amount || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Contact Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className={`bg-gradient-to-r from-gray-50 ${isDealer ? "to-purple-50" : "to-blue-50"} px-8 py-6 border-b border-gray-200`}>
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg flex items-center justify-center`}>
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Contact Information</h2>
                <p className="text-gray-600 text-sm">Primary and contact details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="space-y-6">
              {/* Primary Email and WhatsApp */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 ${isDealer ? "bg-purple-500" : "bg-blue-500"} rounded-full`}></span>
                    <h3 className="text-sm font-semibold text-gray-700">Primary Email</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {customer.email || "-"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 ${isDealer ? "bg-purple-500" : "bg-blue-500"} rounded-full`}></span>
                    <h3 className="text-sm font-semibold text-gray-700">WhatsApp Number</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border font-mono">
                    {customer.whatsapp_number || "-"}
                  </p>
                </div>
              </div>

              {/* Dynamic Contacts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Contact Persons</h3>
                {customer.contacts && customer.contacts.length > 0 ? (
                  customer.contacts.map((contact: any, index: number) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-6 space-y-4 bg-gray-50">
                      <div className="flex items-center gap-2 mb-4">
                        <div className={`w-6 h-6 ${isDealer ? "bg-purple-100 text-purple-600" : "bg-blue-100 text-blue-600"} rounded-full flex items-center justify-center text-sm font-medium`}>
                          {index + 1}
                        </div>
                        <h4 className="text-md font-semibold text-gray-800">Contact Person {index + 1}</h4>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Name</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.name || "-"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Email</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.email || "-"}
                          </p>
                        </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Contact Number</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border font-mono">
                            {contact.contact_number || "-"}
                          </p>
                  </div>
                        <div className="space-y-2">
                          <h5 className="text-sm font-semibold text-gray-700">Designation</h5>
                          <p className="text-base font-medium text-gray-900 bg-white px-4 py-3 rounded-lg border">
                            {contact.designation || "-"}
                          </p>
                  </div>
                </div>
              </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No contact persons added
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
