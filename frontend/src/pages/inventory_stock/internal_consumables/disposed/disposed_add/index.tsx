import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import InventoryDisposeForm from "@/components/forms/inventory_dispose_form";
import { addDisposedEntry } from "@/lib/api";

export default function ICDisposedAdd() {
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

      await addDisposedEntry("3", disposedData); // item_type_id = 3 for Internal Consumables
      toast.success("Disposed entry added successfully");
      navigate("/inventory-stock/internal-consumables", { 
        state: { refreshDisposed: true, tab: "disposed" } 
      });
    } catch (error) {
      console.error("Error adding disposed entry:", error);
      toast.error("Failed to add disposed entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/inventory-stock/internal-consumables");
  };

  return (
    <InventoryDisposeForm
      onSubmit={handleSubmit}
      onCancel={handleCancel}
      itemTypeId={3}
      itemTypeName="Internal Consumables"
      maxQuantity={999999}
    />
  );
}