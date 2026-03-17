// FILE: frontend/src/pages/customers/edit/index.tsx

import { useQuery, useMutation, useQueryClient } from "react-query";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AddCustomerForm from "@/components/forms/customers";
import { getCustomerById, updateCustomer } from "@/lib/api";
import { useEffect, useState } from "react";
import { Customer } from "@/types/customers.d";

export default function EditCustomer() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [sanitizedData, setSanitizedData] = useState<Customer | null>(null);

  const { data: customerData, isLoading: isCustomerLoading } = useQuery(
    ['customers', id],
    () => getCustomerById(id!),
    {
      enabled: !!id,
    }
  );

  useEffect(() => {
    if (customerData) {
      const dataToSanitize = { ...customerData };
      Object.keys(dataToSanitize).forEach(key => {
        if ((dataToSanitize as any)[key] === null) {
          (dataToSanitize as any)[key] = "";
        }
      });
      setSanitizedData(dataToSanitize);
    }
  }, [customerData]);

  const updateMutation = useMutation({
    mutationFn: updateCustomer,
    onSuccess: () => {
      toast.success("Customer updated successfully!");
      queryClient.invalidateQueries("customers");
      queryClient.invalidateQueries(['customers', id]);
      navigate(`/customers/information/${id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update customer.");
    }
  });

  function handleSubmit(formData: any) {
    if (!id) return;

    const firstContact = (formData.contacts && formData.contacts[0]) || {};
    const payload = {
      name: formData.customer_name,
      customer_code: formData.customer_code || undefined,
      gst_no: formData.gst_no || undefined,
      pan_no: formData.pan_no || undefined,
      address: formData.address,
      contact_number: firstContact.contact_no || undefined,
      whatsapp_number: formData.whatsapp_number || undefined,
      email: firstContact.email || undefined,
      customer_type: formData.is_dealer ? "dealer" : "customer",
      contacts: formData.contacts || [],
    };

    updateMutation.mutate({ id, data: payload });
  }

  const isDealer = sanitizedData?.customer_type?.toLowerCase() === "dealer";

  if (isCustomerLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className={`w-12 h-12 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg mx-auto flex items-center justify-center`}>
            <svg className="w-6 h-6 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-lg text-gray-600">Loading customer data...</p>
        </div>
      </div>
    );
  }

  if (!sanitizedData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className={`w-12 h-12 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg mx-auto flex items-center justify-center`}>
            <svg className="w-6 h-6 text-white animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-lg text-gray-600">Preparing form...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className={`w-12 h-12 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg flex items-center justify-center shadow-md`}>
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 capitalize">
                Edit {sanitizedData.customer_type || "Customer"}
              </h1>
              <p className="text-gray-600 mt-1">
                Update the {sanitizedData.customer_type?.toLowerCase() || "customer"} information and details
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className={`bg-gradient-to-r from-gray-50 ${isDealer ? "to-purple-50" : "to-blue-50"} px-8 py-6 border-b border-gray-200`}>
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 ${isDealer ? "bg-purple-600" : "bg-blue-600"} rounded-lg flex items-center justify-center`}>
                {isDealer ? (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900 capitalize">
                  {sanitizedData.customer_type || "Customer"} Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Update the contact details and business information
                </p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <AddCustomerForm 
              onSubmit={handleSubmit} 
              defaultValues={{
                is_dealer: sanitizedData.customer_type?.toLowerCase() === "dealer",
                customer_name: sanitizedData.name || "",
                customer_code: sanitizedData.customer_code || "",
                gst_no: sanitizedData.gst_no || "",
                pan_no: sanitizedData.pan_no || "",
                address: sanitizedData.address || "",
                whatsapp_number: sanitizedData.whatsapp_number || "",
                contacts: (sanitizedData as any).contacts && (sanitizedData as any).contacts.length > 0
                  ? (sanitizedData as any).contacts.map((c: any) => ({
                      contact_name: c.name || "",
                      designation: c.designation || "",
                      email: c.email || "",
                      contact_no: c.contact_number || "",
                    }))
                  : [
                      {
                        contact_name: sanitizedData.name || "",
                        designation: "",
                        email: sanitizedData.email || "",
                        contact_no: sanitizedData.contact_number || "",
                      },
                    ],
              }}
              onCancel={() => navigate(-1)}
              isSubmitting={updateMutation.isLoading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
