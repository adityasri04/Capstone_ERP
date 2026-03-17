
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner'; // or your toast library
import  AddPurchaseOrderForm  from '@/components/forms/po_add';
import { createPurchaseOrder } from '@/lib/api'; // adjust import path

// Define the interface that matches what the form provides
interface PurchaseOrderFormData {
  po_no: string;
  vendor_name: string;
  vendor_code?: string; // Make this optional to match the form
  status: "Open" | "Close";
  shipping_details: {
    name: string;
    address?: string;
    email_id?: string;
    contact_number?: string;
  }[];
  address?: string;
  email_id?: string;
  gstin?: string;
  price_basis?: string;
  payment_terms?: string;
  delivery_terms?: string;
  transportation?: string;
  remarks?: string;
  gst?: number; // Changed to number to match the form component
  item_details?: any[]; // Match the form's optional item_details
}

export default function AddPurchaseOrders() {
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    async function handleSubmit(data: PurchaseOrderFormData) {
    try {
        setIsSubmitting(true);

        // Transform the form data to match the backend API structure
        const purchaseOrderData = {
            vendor_name: data.vendor_name,
            vendor_code: data.vendor_code || '', 
            po_no: data.po_no || undefined,
            shipping_name: data.shipping_details[0]?.name || undefined,
            shipping_address: data.shipping_details[0]?.address || undefined,
            shipping_contact_no: data.shipping_details[0]?.contact_number || undefined,
            shipping_email_id: data.shipping_details[0]?.email_id || undefined,
            address: data.address || undefined,
            email_id: data.email_id || undefined,
            gstin: data.gstin || undefined,
            price_basis: data.price_basis || undefined,
            delivery_schedule: data.delivery_terms || undefined,
            payment_terms: data.payment_terms || undefined,
            transportation: data.transportation || undefined,
            remarks: data.remarks || undefined,
            status: data.status,
             gst: data.gst || 0,
            items: data.item_details?.map(item => ({
                item_name: item.item_name,
                description: item.description || undefined,
                material_code: item.material_code || undefined,
                hsn_code: item.hsn_code || undefined,
                model_no: item.model_no || undefined,
                specification: item.specification || undefined,
                batch_no: item.batch_no || undefined,
                quantity: item.quantity,
                unit_price: item.rate,
                sub_total: item.total_amount || (item.quantity * item.rate),
                taxable_total: item.total_amount || (item.quantity * item.rate),
            })) || []
        };

        console.log("Submitting purchase order data:", purchaseOrderData);

        await createPurchaseOrder(purchaseOrderData);
            
            toast.success("Purchase Order created successfully!");
            
            // Navigate back to the main purchase orders page
            navigate("/purchase-order");
            
        } catch (error: any) {
            console.error("Error creating purchase order:", error);
            
            // Handle different types of errors
            if (error.response?.data?.message) {
                toast.error(`Failed to create purchase order: ${error.response.data.message}`);
            } else if (error.message) {
                toast.error(`Failed to create purchase order: ${error.message}`);
            } else {
                toast.error("Failed to create purchase order. Please try again.");
            }
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleCancel() {
        navigate("/purchase-order");
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl">Add Purchase Order</h1>
            <hr className="my-4" />
            <div className="mt-8">
                <AddPurchaseOrderForm
                    onSubmit={handleSubmit}
                    onCancel={handleCancel}
                    isLoading={isSubmitting} // Changed from isSubmitting to isLoading
                />
            </div>
        </div>
    );
}