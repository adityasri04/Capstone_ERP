import QuantityForm from "@/components/forms/batch_allocation_add";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { getComponentBatches, saveBatchAllocation } from "@/lib/api";
import { toast } from "sonner";

interface BatchInfo {
  inventory_id: number;
  self_batch_no: string;
  inward_date: string;
  supplier_name: string;
  supplier_batch_no: string;
  inward_quantity: number;
  used_quantity: number;
  disposed_quantity: number;
  recovery_quantity: number;
  gross_quantity: number;
  already_allocated_qty: number;
  available_for_allocation: number;
}

export default function BatchAllocationAdd() {
  const navigate = useNavigate();
  const { id: bomId, ba_id: productItemId } = useParams<{ id: string; ba_id: string }>();
  const [searchParams] = useSearchParams();
  const componentId = searchParams.get("componentId");

  const [batches, setBatches] = useState<BatchInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (componentId && productItemId) {
      fetchBatches();
    } else {
      console.error("Missing required parameters:", { componentId, productItemId });
      toast.error("Missing required parameters");
      setLoading(false);
    }
  }, [componentId, productItemId]);

  async function fetchBatches() {
    try {
      setLoading(true);
      
      console.log("Fetching batches for:", {
        componentId: parseInt(componentId!),
        productItemId: parseInt(productItemId!)
      });

      // Fetch available batches for this component
      const batchData = await getComponentBatches(
        parseInt(componentId!), 
        parseInt(productItemId!)
      );

      console.log("Fetched batch data:", batchData);

      // Remove duplicates based on inventory_id
      const uniqueBatches = batchData.filter(
        (batch: any, index: number, self: any[]) => 
          index === self.findIndex((b: any) => b.inventory_id === batch.inventory_id)
      );

      console.log("Unique batches:", uniqueBatches);

      if (uniqueBatches.length === 0) {
        toast.warning("No batches available for allocation");
      }

      setBatches(uniqueBatches);
    } catch (err: any) {
      console.error("Error fetching batches:", err);
      toast.error("Failed to fetch batch data: " + (err.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(data: { 
    allocatedQuantity: number; 
    inventoryId: number; 
    selfBatchNo: string; 
    availableQuantity: number; 
    remainingQuantity: number 
  }) {
    if (!componentId || !productItemId) {
      toast.error("Missing component ID or product ID");
      return;
    }

    if (!data.inventoryId || data.inventoryId <= 0) {
      toast.error("Please select a batch");
      return;
    }

    if (data.allocatedQuantity <= 0) {
      toast.error("Allocated quantity must be greater than 0");
      return;
    }

    try {
      console.log("Saving batch allocation:", {
        bom_product_item_id: parseInt(componentId),
        self_batch_no: data.selfBatchNo,
        allocated_qty: data.allocatedQuantity,
        inventory_id: data.inventoryId
      });

      await saveBatchAllocation({
        bom_product_item_id: parseInt(componentId),
        self_batch_no: data.selfBatchNo,
        allocated_qty: data.allocatedQuantity,
        inventory_id: data.inventoryId
      });

      toast.success("Batch allocation saved successfully");
      
      // Navigate back to batch allocation page with success flag
      setTimeout(() => {
        navigate(`/planning/mrp/information/${bomId}/batch-allocation/${productItemId}?success=true&refresh=${Date.now()}`);
      }, 500);
    } catch (err: any) {
      console.error("Error saving batch allocation:", err);
      toast.error("Failed to save batch allocation: " + (err.message || "Unknown error"));
    }
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="text-center py-8">
          <div className="text-lg">Loading available batches...</div>
          <div className="text-sm text-gray-500 mt-2">Fetching inventory data</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-3xl">Add Batch Allocation</h1>
          <p className="text-gray-600 mt-2">
            Allocate inventory batches to component
          </p>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Back
        </button>
      </div>
      <hr className="my-4" />
      
      {batches.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mt-8">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Batches Available</h3>
          <p className="text-yellow-700">
            There are no inventory batches available for allocation to this component.
            Please ensure inventory has been added for the required items.
          </p>
        </div>
      ) : (
        <div className="mt-8">
          <QuantityForm
            batches={batches}
            onSubmit={handleSubmit}
            onCancel={() => navigate(-1)}
          />
        </div>
      )}
    </div>
  );
}