import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceItemById } from "@/lib/api";
import { toast } from "sonner";
import LabelItem from "@/components/labelItem";

export default function InvoiceItemView() {
  const { id: itemId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (itemId) {
      fetchInvoiceItem();
    }
  }, [itemId]);

  const fetchInvoiceItem = async () => {
    try {
      setLoading(true);
      console.log("Fetching invoice item with ID:", itemId);
      const data = await getInvoiceItemById(itemId!);
      console.log("Invoice item data received:", data);
      setItem(data);
    } catch (error) {
      console.error("Error fetching invoice item:", error);
      toast.error("Failed to fetch invoice item details");
      navigate(-1);
    } finally {
      setLoading(false);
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

  return (
    <div className="p-8">
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-800 flex items-center gap-2">
          ← Back
        </button>
        <h1 className="text-2xl font-semibold">Invoice Item Details</h1>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <LabelItem label="Item ID">{item.id}</LabelItem>
        <LabelItem label="Invoice ID">{item.invoice_id}</LabelItem>
        <LabelItem label="Item Name">{item.item_name}</LabelItem>
        <LabelItem label="HSN Code">{item.hsn_code}</LabelItem>
        <LabelItem label="Quantity">{item.quantity}</LabelItem>
        <LabelItem label="Unit">{item.unit}</LabelItem>
        <LabelItem label="Rate">{item.rate}</LabelItem>
        <LabelItem label="Amount">{item.amount}</LabelItem>
        <LabelItem label="SGST (%)">{item.sgst}</LabelItem>
        <LabelItem label="SGST Amount">{item.sgst_amount}</LabelItem>
        <LabelItem label="CGST (%)">{item.cgst}</LabelItem>
        <LabelItem label="CGST Amount">{item.cgst_amount}</LabelItem>
        <LabelItem label="IGST (%)">{item.igst}</LabelItem>
        <LabelItem label="IGST Amount">{item.igst_amount}</LabelItem>
        <LabelItem label="Grand Total">{item.grand_total}</LabelItem>
      </div>
    </div>
  );
}
