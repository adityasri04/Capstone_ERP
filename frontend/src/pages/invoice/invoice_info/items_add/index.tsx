import AddInvoiceItemForm from "@/components/forms/crm_invoice_items";
import { useParams, useNavigate } from "react-router-dom";
import { createInvoiceItem } from "@/lib/api";
import { toast } from "sonner";

export default function AddInvoiceItems() {
    const { id: invoiceId } = useParams<{ id: string }>();
    const navigate = useNavigate();

    async function handleSubmit(data: { 
        item_name: string; 
        quantity: number; 
        hsn_code: string; 
        rate: number; 
        unit?: string;
        amount?: number; 
        sgst?: number; 
        sgst_amount?: number;
        cgst?: number; 
        cgst_amount?: number;
        igst?: number; 
        igst_amount?: number;
        grand_total?: number; 
    }): Promise<void> {
        try {
            console.log("Submitting invoice item data:", data);
            
            // Add the invoice_id to the data
            const invoiceItemData = {
                ...data,
                invoice_id: Number(invoiceId)
            };
            
            console.log("Final invoice item data:", invoiceItemData);
            
            // Create the invoice item
            const response = await createInvoiceItem(invoiceItemData);
            console.log("Invoice item created successfully:", response);
            
            // Show success message
            toast.success("Invoice item added successfully!");
            
            // Auto-refresh: Navigate back to invoice info page with refresh flag
            navigate(`/invoice/information/${invoiceId}?refresh=true`, { replace: true });
            
        } catch (error: any) {
            console.error("Error creating invoice item:", error);
            toast.error(`Failed to add invoice item: ${error.response?.data?.message || error.message}`);
        }
    }

    return(
        <div className="p-8">
            <h1 className="text-3xl">Add Items</h1>
            <hr className="my-6" />
            <AddInvoiceItemForm
              onSubmit={handleSubmit}
            />
        </div>
    )
}
