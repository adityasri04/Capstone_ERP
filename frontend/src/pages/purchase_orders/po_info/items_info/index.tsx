import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getPOItems, getItemById } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import LabelItem from "@/components/labelItem";
import { ArrowLeft } from "lucide-react";

export default function PurchaseOrderItemInfo() {
  const { poId, itemId } = useParams<{ poId: string; itemId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [itemData, setItemData] = useState<any>(null);
  const [additionalItemDetails, setAdditionalItemDetails] = useState<any>(null);

  useEffect(() => {
    console.log("Current URL:", window.location.pathname);
    console.log("Component params:", { poId, itemId });

    const fetchData = async () => {
      if (!poId || !itemId) return;

      try {
        setLoading(true);

        // Get PO item details
        const items = await getPOItems(poId);
        const currentItem = items.find((item: any) => item.item_id.toString() === itemId);

        if (!currentItem) {
          toast.error("Item not found in purchase order");
          return;
        }

        setItemData(currentItem);

        // Try to fetch additional details from item master if material_code is available
        if (currentItem.material_code) {
          try {
            // We don't know the exact item type, so we'll try with a general approach
            const itemDetails = await getItemById(currentItem.material_code, 0);
            if (itemDetails) {
              setAdditionalItemDetails(itemDetails);
            }
          } catch (itemError) {
            console.log("Additional item details not available", itemError);
            // Not critical, so we continue without these details
          }
        }
      } catch (error) {
        console.error("Error fetching item data:", error);
        toast.error("Failed to fetch item details");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [poId, itemId]);

  const handleBack = () => {
    navigate(`/purchase-order/information/${poId}`);
  };


  if (loading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Loading item details...</div>
        </div>
      </div>
    );
  }

  if (!itemData) {
    return (
      <div className="p-8">
        <div className="text-center">
          <h1 className="text-2xl text-gray-600">Item not found</h1>
          <Button onClick={handleBack} className="mt-4">
            Back to Purchase Order
          </Button>
        </div>
      </div>
    );
  }

  // Format currency
  const formatCurrency = (value: number | string) => {
    const numValue = Number(value);
    return isNaN(numValue)
      ? "0.00"
      : numValue.toLocaleString("en-IN", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center">
          <Button variant="outline" size="sm" onClick={handleBack} className="mr-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <h1 className="text-2xl font-medium">Item Details</h1>
        </div>
        {/* <Button onClick={handleEdit} className="bg-blue-600 text-white hover:bg-blue-700">
          <Pencil className="h-4 w-4 mr-2" />
          Edit Item
        </Button> */}
      </div>

      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h2 className="text-xl font-medium mb-4">{itemData.item_name}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <LabelItem label="Item Name">{itemData.item_name}</LabelItem>
          <LabelItem label="Material Code">{itemData.material_code || "N/A"}</LabelItem>
          <LabelItem label="HSN Code">{itemData.hsn_code || "N/A"}</LabelItem>

          <LabelItem label="Batch No.">{itemData.batch_no || "N/A"}</LabelItem>
          <LabelItem label="Quantity">{itemData.quantity}</LabelItem>
          <LabelItem label="Unit Price">₹{formatCurrency(itemData.unit_price)}</LabelItem>

          <LabelItem label="Total Amount">
            ₹{formatCurrency(itemData.total_per_item || itemData.sub_total)}
          </LabelItem>
          <LabelItem label="GST">{itemData.gst ? `${itemData.gst}%` : "N/A"}</LabelItem>
          <LabelItem label="Model No.">{itemData.model_no || "N/A"}</LabelItem>
        </div>0

        {itemData.description && (
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-2">Description</h3>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              {itemData.description}
            </div>
          </div>
        )}

        {itemData.specification && (
          <div className="mt-6">
            <h3 className="text-lg font-medium mb-2">Specifications</h3>
            <div className="bg-gray-50 p-4 rounded border border-gray-200">
              {itemData.specification}
            </div>
          </div>
        )}

        {/* Display additional details from item master if available */}
        {additionalItemDetails && (
          <div className="mt-8 pt-6 border-t border-gray-200">
            <h3 className="text-lg font-medium mb-4">Additional Item Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {additionalItemDetails.stage && (
                <LabelItem label="Stage">{additionalItemDetails.stage}</LabelItem>
              )}
              {additionalItemDetails.category && (
                <LabelItem label="Category">{additionalItemDetails.category}</LabelItem>
              )}
              {additionalItemDetails.unit_of_measurement && (
                <LabelItem label="Unit of Measurement">
                  {additionalItemDetails.unit_of_measurement}
                </LabelItem>
              )}
              {additionalItemDetails.mrp && (
                <LabelItem label="MRP">₹{formatCurrency(additionalItemDetails.mrp)}</LabelItem>
              )}
              {additionalItemDetails.price && (
                <LabelItem label="Standard Price">
                  ₹{formatCurrency(additionalItemDetails.price)}
                </LabelItem>
              )}
              {additionalItemDetails.min_order_qty && (
                <LabelItem label="Min Order Quantity">
                  {additionalItemDetails.min_order_qty}
                </LabelItem>
              )}
              {additionalItemDetails.lead_time && (
                <LabelItem label="Lead Time">{additionalItemDetails.lead_time}</LabelItem>
              )}
            </div>

            {additionalItemDetails.stage_description && (
              <div className="mt-6">
                <h3 className="text-lg font-medium mb-2">Item Description</h3>
                <div className="bg-gray-50 p-4 rounded border border-gray-200">
                  {additionalItemDetails.stage_description}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="outline" onClick={handleBack}>
          Back to Purchase Order
        </Button>
        {/* <Button onClick={handleEdit} className="bg-blue-600 text-white hover:bg-blue-700">
          Edit Item
        </Button> */}
      </div>
    </div>
  );
}
