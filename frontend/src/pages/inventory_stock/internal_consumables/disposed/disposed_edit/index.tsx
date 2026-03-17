import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import InventoryDisposeForm from "@/components/forms/inventory_dispose_form";
import { getDisposedEntryById, updateDisposedEntry } from "@/lib/api";

export default function InternalConsumablesDisposedEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [disposedData, setDisposedData] = useState<any>(null);

  useEffect(() => {
    async function fetchDisposedEntry() {
      if (!id) return;
      
      try {
        setIsLoading(true);
        const data = await getDisposedEntryById(id, "3"); // item_type_id = 3 for Internal Consumables
        setDisposedData(data);
      } catch (error) {
        console.error("Error fetching disposed entry:", error);
        toast.error("Failed to fetch disposed entry");
        navigate("/inventory-stock/internal-consumables");
      } finally {
        setIsLoading(false);
      }
    }

    fetchDisposedEntry();
  }, [id, navigate]);

  const handleSubmit = async (data: any) => {
    if (!id) return;
    
    setIsSubmitting(true);
    try {
      // Send only essential data for disposal update
      const updateData = {
        item_code: data.itemName,
        name: data.itemDisplayName || data.itemName,
        quantity: parseInt(data.quantity),
        reason_to_dispose: data.reason,
        unit_of_measurement: "PCS",
      };

      await updateDisposedEntry(id, updateData);
      toast.success("Disposed entry updated successfully");
      navigate("/inventory-stock/internal-consumables", { 
        state: { refreshDisposed: true, tab: "disposed" } 
      });
    } catch (error) {
      console.error("Error updating disposed entry:", error);
      toast.error("Failed to update disposed entry");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate("/inventory-stock/internal-consumables");
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
        </div>
      </div>
    );
  }

  if (!disposedData) {
    return (
      <div className="p-8">
        <div className="text-center">Disposed entry not found</div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold">Edit Disposed Internal Consumables</h1>
          <p className="text-gray-600">Update disposal information for internal consumables inventory items</p>
        </div>
        
        <InventoryDisposeForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          defaultItemName={disposedData.item_code || disposedData["Item Code"] || ""}
          defaultQuantity={disposedData.disposed_quantity || disposedData.quantity || disposedData.Quantity || disposedData.gross_amount || "1"}
          defaultReason={disposedData.reason_to_dispose || ""}
          defaultBatchNo={disposedData.self_batch_no || disposedData["Batch No."] || ""}
          maxQuantity={999999}
          itemTypeId={3}
          itemTypeName="Internal Consumables"
        />
      </div>
    </div>
  );
}
