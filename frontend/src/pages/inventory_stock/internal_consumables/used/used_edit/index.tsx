import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import GenericUsedForm from "@/components/forms/GenericUsedForm";
import { getInventoryEntryById, getInwardEntries, getItems } from "@/lib/api";

interface InventoryData {
  id: number;
  item_code: string;
  name: string;
  self_batch_no: string;
  used_quantity: number;
  inward_quantity: number;
  disposed_quantity: number;
  recovery_quantity: number;
  gross_amount: number;
  inventory_type_id: number;
  item_type_id: number;
}

export default function ICUsedEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [inventoryData, setInventoryData] = useState<InventoryData | null>(null);
  const [, setInwardEntries] = useState<any[]>([]);
  const [, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Fetch inventory entry data
      const inventory = await getInventoryEntryById(Number(id), 3); // item_type_id = 3 for Internal Consumables
      if (!inventory) {
        throw new Error("Inventory entry not found");
      }
      setInventoryData(inventory);

      // Fetch inward entries and items in parallel
      const [inwardData, itemsData] = await Promise.all([
        getInwardEntries(3),
        getItems({ item_type: 3 })
      ]);

      setInwardEntries(inwardData || []);
      setItems(itemsData || []);

    } catch (err: any) {
      console.error("Error fetching data:", err);
      setError(err.message || "Failed to load entry data");
      toast.error("Failed to load entry data");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (_formData: any) => {
    try {
      // The GenericUsedForm handles the actual update
      // This function is called after successful update
      toast.success("Entry updated successfully");
      
      // Refresh the main inventory page to show updated data
      window.dispatchEvent(new CustomEvent('inventoryUpdated', { 
        detail: { 
          itemTypeId: 3, 
          action: 'update',
          entryId: id 
        } 
      }));
      
      navigate(`/inventory-stock/internal-consumables`, { state: { tab: "used", refreshUsed: true } });
    } catch (error) {
      console.error("Error updating entry:", error);
      toast.error("Failed to update entry");
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Edit Entry</h1>
        </div>
        <div className="text-center py-8">
          <div className="text-lg">Loading entry data...</div>
        </div>
      </div>
    );
  }

  if (error || !inventoryData) {
    return (
      <div className="p-8">
        <div className="flex items-center gap-4 mb-6">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-2xl font-bold">Edit Entry</h1>
        </div>
        <div className="text-center py-8">
          <div className="text-lg text-red-600">{error || "Entry not found"}</div>
        </div>
      </div>
    );
  }

  // Prepare default values for the form
  const defaultValues = {
    rm_id: inventoryData.item_code || "",
    batch_id: inventoryData.self_batch_no || "",
    used_qty: (() => {
      // Get the correct quantity based on inventory type
      if (inventoryData.inventory_type_id === 4) {
        return inventoryData.inward_quantity?.toString() || "";
      } else if (inventoryData.inventory_type_id === 3) {
        return inventoryData.used_quantity?.toString() || "";
      } else if (inventoryData.inventory_type_id === 2) {
        return inventoryData.disposed_quantity?.toString() || "";
      } else if (inventoryData.inventory_type_id === 5) {
        return inventoryData.recovery_quantity?.toString() || "";
      } else {
        return inventoryData.gross_amount?.toString() || "";
      }
    })()
  };

  return (
    <div className="p-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(-1)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <h1 className="text-2xl font-bold">Edit Entry</h1>
      </div>

      {/* Entry Type Badge */}
      <div className="mb-6">
        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
          Used Entry
        </span>
      </div>

      {/* Form */}
      <GenericUsedForm
        itemTypeId={3}
        itemTypeName="Internal Consumables"
        redirectPath="/inventory-stock/internal-consumables"
        isEdit={true}
        defaultValues={defaultValues}
        onFormSubmit={handleFormSubmit}
      />
    </div>
  );
}