import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceItemById, updateInvoiceItem } from "@/lib/api";
import { toast } from "sonner";
import AddInvoiceItemForm from "@/components/forms/crm_invoice_items";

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
      navigate(`/invoice/information/${item.invoice_id}`, { replace: true });
      
    } catch (error: any) {
      console.error("Error updating invoice item:", error);
      toast.error(`Failed to update invoice item: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
            ← Back
          </button>
          <h1 className="text-2xl font-semibold">Loading Invoice Item...</h1>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
            ← Back
          </button>
          <h1 className="text-2xl font-semibold">Invoice Item not found</h1>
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
    <div className="p-8">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
          ← Back
        </button>
        <h1 className="text-3xl">Edit Invoice Item</h1>
      </div>
      <hr className="my-6" />
      <AddInvoiceItemForm
        onSubmit={handleSubmit}
        isLoading={isSubmitting}
        defaultValues={defaultValues}
      />
    </div>
  );
}
