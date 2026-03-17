import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import InventoryDisposeForm from "@/components/forms/inventory_dispose_form";
import { addDisposedEntry } from "@/lib/api";

export default function FGDisposedAdd() {
  const navigate = useNavigate();
  const [, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Send only essential data for disposal
      const disposedData = {
        item_code: data.itemName, // now true item_code
        name: data.itemDisplayName || data.itemName,
        quantity: parseInt(data.quantity),
        reason_to_dispose: data.reason,
        unit_of_measurement: "PCS", // Default UOM
        self_batch_no: data.batchNo, // Use the selected batch number from form
      };

      await addDisposedEntry("5", disposedData); // 5 is the item_type_id for Finished Goods
      toast.success("Item disposed successfully");
      navigate("/inventory-stock/finished-goods", { 
        state: { refreshDisposed: true, tab: "disposed" } 
      });
    } catch (error) {
      console.error("Error disposing item:", error);
      toast.error("Failed to dispose item");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/inventory-stock/finished-goods");
  };

  return (
    <InventoryDisposeForm
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      itemTypeId={5}
      itemTypeName="Finished Goods"
      maxQuantity={999999}
    />
  );
}