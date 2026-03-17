import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import AddPurchaseOrderForm, { PurchaseOrderFormValues } from "@/components/forms/po_add";
import { 
  getPurchaseOrderById, 
  getPOItems, 
  updatePurchaseOrder, 
  updatePOItem, 
  createPOItem, 
} from "@/lib/api";
import { toast } from "sonner";

export default function EditPurchaseOrders() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [poData, setPOData] = useState<Partial<PurchaseOrderFormValues> | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchPurchaseOrderData() {
      if (!id) return;

      try {
        setLoading(true);
        const [purchaseOrderData, itemsData] = await Promise.all([
          getPurchaseOrderById(id),
          getPOItems(id),
        ]);

        // Transform the API data to match the form structure
        const formattedData: Partial<PurchaseOrderFormValues> = {
          po_no: purchaseOrderData.po_no || "",
          vendor_name: purchaseOrderData.vendor_name || "",
          vendor_code: purchaseOrderData.vendor_code || "",
          address: purchaseOrderData.address || "",
          email_id: purchaseOrderData.email_id || "",
          gstin: purchaseOrderData.gstin || "",
          price_basis: purchaseOrderData.price_basis || "",
          delivery_schedule: purchaseOrderData.delivery_schedule
            ? new Date(purchaseOrderData.delivery_schedule).toISOString().split("T")[0]
            : "",
          payment_terms: purchaseOrderData.payment_terms || "",
          transportation: purchaseOrderData.transportation || "",
          status: purchaseOrderData.status as "Open" | "Close",
          gst: purchaseOrderData.gst !== undefined ? Number(purchaseOrderData.gst) : undefined,
          shipping_details: [
            {
              name: purchaseOrderData.shipping_name || "",
              address: purchaseOrderData.shipping_address || "",
              contact_number: purchaseOrderData.shipping_contact_no || "",
              email_id: purchaseOrderData.shipping_email_id || "",
            },
          ],
          item_details: itemsData.map(
            (item: {
              item_id: number;
              item_name: any;
              description: any;
              material_code: any;
              hsn_code: any;
              model_no: any;
              specification: any;
              batch_no: any;
              quantity: any;
              unit_price: any;
              total_per_item: any;
            }) => ({
              item_id: item.item_id,
              item_name: item.item_name || "",
              description: item.description || "",
              material_code: item.material_code || "",
              hsn_code: item.hsn_code || "",
              model_no: item.model_no || "",
              specification: item.specification || "",
              batch_no: item.batch_no || "",
              quantity: Number(item.quantity) || 0, // Ensure these are numbers
              rate: Number(item.unit_price) || 0, // Ensure these are numbers
              total_amount: Number(item.total_per_item) || 0, // Ensure these are numbers
            }),
          ),
        };

        setPOData(formattedData);
      } catch (error) {
        console.error("Error fetching purchase order data:", error);
        toast.error("Failed to load purchase order data");
      } finally {
        setLoading(false);
      }
    }

    fetchPurchaseOrderData();
  }, [id]);

  // Update the handleEditSubmit function:

const handleEditSubmit = async (data: PurchaseOrderFormValues) => {
  if (!id) return;

  try {
    setIsSubmitting(true);

    // Transform the form data to match the backend API structure
    const updateData = {
      vendor_name: data.vendor_name,
      vendor_code: data.vendor_code,
      po_no: data.po_no,
      shipping_name: data.shipping_details[0]?.name,
      shipping_address: data.shipping_details[0]?.address,
      shipping_contact_no: data.shipping_details[0]?.contact_number,
      shipping_email_id: data.shipping_details[0]?.email_id,
      address: data.address,
      email_id: data.email_id,
      gstin: data.gstin,
      price_basis: data.price_basis,
      delivery_schedule: data.delivery_schedule,
      payment_terms: data.payment_terms,
      transportation: data.transportation,
      status: data.status,
      gst: data.gst ? parseFloat(String(data.gst)) : 0,
    };

    // 1. First, update the purchase order
    await updatePurchaseOrder(id, updateData);
    
    // 2. Get existing items to compare
    const existingItems = await getPOItems(id);
    
    // 3. Process each item from the form
    if (data.item_details && data.item_details.length > 0) {
      // Create a map of existing items by ID
      const existingItemsMap = new Map();
      existingItems.forEach((item: { item_id: any; }) => {
        existingItemsMap.set(item.item_id, item);
      });
      
      // Update existing items or create new ones
      const updatePromises = data.item_details.map(async (item) => {
        // If this is an edit of an existing item (item_id will be in the default values)
        const existingItemId = item.item_id || null;
        
        if (existingItemId && existingItemsMap.has(existingItemId)) {
          // It's an existing item - update it
          return updatePOItem(id, existingItemId, {
            item_name: item.item_name,
            description: item.description || "",
            material_code: item.material_code || "",
            hsn_code: item.hsn_code || "",
            batch_no: item.batch_no || "",
            quantity: item.quantity,
            unit_price: item.rate,
            sub_total: item.total_amount || (item.quantity * item.rate),
            taxable_total: item.total_amount || (item.quantity * item.rate),
            gst: 0
          });
        } else {
          // It's a new item - create it
          return createPOItem(id, {
            item_name: item.item_name,
            description: item.description || "",
            material_code: item.material_code || "",
            hsn_code: item.hsn_code || "",
            batch_no: item.batch_no || "",
            quantity: item.quantity,
            unit_price: item.rate,
            sub_total: item.total_amount || (item.quantity * item.rate),
            taxable_total: item.total_amount || (item.quantity * item.rate),
            gst: 0
          });
        }
      });
      
      await Promise.all(updatePromises);
    }

    toast.success("Purchase Order updated successfully!");
    navigate(`/purchase-order/information/${id}`);
    
  } catch (error: any) {
    console.error("Error updating purchase order:", error);

    if (error.response?.data?.message) {
      toast.error(`Failed to update purchase order: ${error.response.data.message}`);
    } else if (error.message) {
      toast.error(`Failed to update purchase order: ${error.message}`);
    } else {
      toast.error("Failed to update purchase order. Please try again.");
    }
  } finally {
    setIsSubmitting(false);
  }
};

if (loading) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">Edit Purchase Order</h1>
              <p className="text-gray-600 mt-1">Update purchase order details and items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <div className="text-center py-8">
              <div className="text-lg text-gray-600">Loading purchase order data...</div>
            </div>
          </div>
        </div>
      </div>
    </div>
    );
  }

  if (!poData) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Purchase Order Not Found</h1>
                <p className="text-gray-600 mt-1">The requested purchase order could not be loaded</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="p-12 text-center">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-10 h-10 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-xl font-semibold text-red-600 mb-2">Purchase Order Not Found</p>
              <p className="text-gray-600 mb-6">The purchase order you're looking for doesn't exist or has been removed.</p>
              <button
                onClick={() => navigate("/purchase-order")}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md font-medium"
              >
                Back to Purchase Orders
              </button>
            </div>
          </div>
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
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">Edit Purchase Order</h1>
              <p className="text-gray-600 mt-1">Update purchase order details and items</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <AddPurchaseOrderForm
              onSubmit={handleEditSubmit}
              defaultValues={poData}
              onCancel={() => navigate(`/purchase-order/information/${id}`)}
              isLoading={isSubmitting}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
