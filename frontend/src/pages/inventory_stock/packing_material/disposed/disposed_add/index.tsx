import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import InventoryDisposeForm from "@/components/forms/inventory_dispose_form";
import { addDisposedEntry } from "@/lib/api";

export default function PackingMaterialDisposedAdd() {
  const navigate = useNavigate();
  const [, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Send only essential data for disposal
      const disposedData = {
        item_code: data.itemName,
        name: data.itemDisplayName || data.itemName,
        quantity: parseInt(data.quantity),
        reason_to_dispose: data.reason,
        unit_of_measurement: "PCS", // Default UOM
        self_batch_no: data.batchNo, // Use the selected batch number from form
      };

      await addDisposedEntry("7", disposedData); // 7 is the item_type_id for Packing Materials
      toast.success("Item disposed successfully");
      navigate("/inventory-stock/packing-material", { 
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
    navigate("/inventory-stock/packing-material");
  };

  return (
    <InventoryDisposeForm
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      itemTypeId={7}
      itemTypeName="Packing Material"
      maxQuantity={999999}
    />
  );
}
