import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import EditQuotationItemForm from "@/components/forms/crm_quotation_item_edit";
import { getQuotationItemById, updateQuotationItem } from "@/lib/api";
import { QuotationItem } from "@/types/crm_quotation";

export default function EditQuotationItem() {
  const { id: quotationId, itemId } = useParams<{ id: string; itemId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: itemData, isLoading } = useQuery<QuotationItem>(
    ["quotationItem", quotationId, itemId],
    () => getQuotationItemById(quotationId!, itemId!),
    { enabled: !!quotationId && !!itemId }
  );

  const updateMutation = useMutation(
    (formData: Partial<QuotationItem>) => updateQuotationItem(quotationId!, itemId!, formData),
    {
      onSuccess: () => {
        toast.success("Item updated successfully!");
        queryClient.invalidateQueries(["quotation", quotationId]);
        queryClient.invalidateQueries(["quotationItem", quotationId, itemId]);
        navigate(`/crm/quotation/information/${quotationId}`);
      },
      onError: () => {
        toast.error("Failed to update item.");
      },
    }
  );

  const handleSubmit = (data: Partial<QuotationItem>) => {
    updateMutation.mutate(data);
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Quotation Item
              </h1>
              <p className="text-gray-600 mt-1">Update item details and specifications</p>
            </div>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Item Information</h2>
                <p className="text-gray-600 text-sm">Update the item details and pricing</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {itemData && (
              <EditQuotationItemForm
                onSubmit={handleSubmit}
                defaultValues={itemData}
                isLoading={updateMutation.isLoading}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}