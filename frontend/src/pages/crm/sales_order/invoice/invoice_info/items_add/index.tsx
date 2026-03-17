import AddInvoiceItemForm from "@/components/forms/crm_invoice_items";
import { useParams, useNavigate } from "react-router-dom";
import { createInvoiceItem } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, PackagePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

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
            navigate(`/crm/sales-order/invoice/invoice-info/${invoiceId}?refresh=true`, { replace: true });
            
        } catch (error: any) {
            console.error("Error creating invoice item:", error);
            toast.error(`Failed to add invoice item: ${error.response?.data?.message || error.message}`);
        }
    }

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
                            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                                <PackagePlus className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Add Invoice Item</h1>
                                <p className="text-gray-600 mt-1">Add a new item to invoice #{invoiceId}</p>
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
                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900">Item Information</h3>
                                    <p className="text-sm text-gray-600">Fill in the details for the new invoice item</p>
                                </div>
                            </div>
                        </div>

                        {/* Form Content */}
                        <div className="p-6">
                            <AddInvoiceItemForm onSubmit={handleSubmit} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}