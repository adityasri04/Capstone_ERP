import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceItemById, updateInvoiceItem } from "@/lib/api";
import { toast } from "sonner";
import AddInvoiceItemForm from "@/components/forms/crm_invoice_items";
import { ArrowLeft, Edit3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InvoiceItemEdit() {
  const { id: itemId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (itemId) {
      fetchInvoiceItem();
    }
  }, [itemId]);

  const fetchInvoiceItem = async () => {
    try {
      setLoading(true);
      console.log("Fetching invoice item for editing, ID:", itemId);
      const data = await getInvoiceItemById(itemId!);
      console.log("Invoice item data for editing:", data);
      setItem(data);
    } catch (error) {
      console.error("Error fetching invoice item for editing:", error);
      toast.error("Failed to fetch invoice item details");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      console.log("Updating invoice item with data:", data);
      
      // Add the invoice_id to the data
      const updateData = {
        ...data,
        invoice_id: item.invoice_id
      };
      
      console.log("Final update data:", updateData);
      
      // Update the invoice item
      const response = await updateInvoiceItem(itemId!, updateData);
      console.log("Invoice item updated successfully:", response);
      
      // Show success message
      toast.success("Invoice item updated successfully!");
      
      // Navigate back to invoice info page
      navigate(`/crm/sales-order/invoice/invoice-info/${item.invoice_id}`, { replace: true });
      
    } catch (error: any) {
      console.error("Error updating invoice item:", error);
      toast.error(`Failed to update invoice item: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Invoice Item...</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-semibold text-gray-900">Invoice Item not found</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Prepare default values for the form
  const defaultValues = {
    item_name: item.item_name || "",
    hsn_code: item.hsn_code || "",
    quantity: item.quantity || 1,
    unit: item.unit || "",
    rate: item.rate || 0,
    sgst: item.sgst || 0,
    cgst: item.cgst || 0,
    igst: item.igst || 0
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Edit3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Invoice Item</h1>
                <p className="text-gray-600 mt-1">Update item details for invoice #{item.invoice_id}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Edit3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Item Information</h3>
                  <p className="text-sm text-gray-600">Update the details for this invoice item</p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6">
              <AddInvoiceItemForm
                onSubmit={handleSubmit}
                isLoading={isSubmitting}
                defaultValues={defaultValues}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}