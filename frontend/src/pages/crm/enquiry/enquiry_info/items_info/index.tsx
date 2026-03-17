import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "react-query";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { getEnquiryItemById } from "@/lib/api";
import { EnquiryItem } from "@/types/crm_enquiry";

export default function EnquiryItemInfo() {
  const { id: enquiryId, itemId } = useParams<{ id: string; itemId: string }>();
  const navigate = useNavigate();

  const { data: item, isLoading, isError } = useQuery<EnquiryItem>(
    ["enquiryItem", enquiryId, itemId],
    () => getEnquiryItemById(enquiryId!, itemId!),
    { enabled: !!enquiryId && !!itemId }
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading item details...</p>
        </div>
      </div>
    );
  }

  if (isError || !item) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Failed to load item details</p>
        </div>
      </div>
    );
  }

  const itemFields = [
    { label: "Item Description", key: "item_description", icon: "📦" },
    { label: "Quantity", key: "quantity", icon: "📊" },
    { label: "HSN Code", key: "hsn_code", icon: "🔢" },
    { label: "Model Number", key: "model_no", icon: "🏷️" },
    { label: "Specification", key: "specification", icon: "📋", fullWidth: true },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Enquiry Item Information
                </h1>
                <p className="text-gray-600 mt-1">View detailed item information</p>
              </div>
            </div>
            
            <Button 
              onClick={() => navigate(`/crm/enquiry/information/${enquiryId}/item/${itemId}/edit`)}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              <Pencil className="w-4 h-4" /> Edit Item
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Item Details</h2>
                <p className="text-gray-600 text-sm">Complete information about this enquiry item</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {itemFields.map(({ label, key, icon, fullWidth }) => (
                <div 
                  key={key} 
                  className={`space-y-2 ${fullWidth ? 'md:col-span-2' : ''}`}
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-xl">{icon}</span>
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {item[key as keyof EnquiryItem] || "-"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}