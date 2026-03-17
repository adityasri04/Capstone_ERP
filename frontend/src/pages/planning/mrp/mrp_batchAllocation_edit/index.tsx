import QuantityForm from "@/components/forms/batch_allocation_add";
import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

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

export default function BatchAllocationEdit() {
  const navigate = useNavigate();
  const { ba_id: productItemId } = useParams<{ id: string; ba_id: string }>();
  const [searchParams] = useSearchParams();
  const componentId = searchParams.get("componentId");

  const [batches, setBatches] = useState<BatchInfo[]>([]);
  const [, setDefaultValues] = useState({
    inventoryId: 0,
    selfBatchNo: "",
    availableQuantity: 0,
    allocatedQuantity: 0,
    remainingQuantity: 0,
  });

  useEffect(() => {

    // ✅ Simulate batch list
    const dummyBatches: BatchInfo[] = [
      {
        inventory_id: 1,
        self_batch_no: "BATCH-001",
        inward_date: "2025-01-01",
        supplier_name: "Supplier A",
        supplier_batch_no: "SUP-001",
        inward_quantity: 100,
        used_quantity: 20,
        disposed_quantity: 0,
        recovery_quantity: 0,
        gross_quantity: 100,
        already_allocated_qty: 10,
        available_for_allocation: 70,
      },
      {
        inventory_id: 2,
        self_batch_no: "BATCH-002",
        inward_date: "2025-01-05",
        supplier_name: "Supplier B",
        supplier_batch_no: "SUP-002",
        inward_quantity: 50,
        used_quantity: 5,
        disposed_quantity: 0,
        recovery_quantity: 0,
        gross_quantity: 50,
        already_allocated_qty: 10,
        available_for_allocation: 35,
      },
    ];

    setBatches(dummyBatches);

    // ✅ Simulate fetching existing allocation by ID
    const existingAllocation = {
      inventoryId: 1,
      selfBatchNo: "BATCH-001",
      availableQuantity: 70,
      allocatedQuantity: 20,
      remainingQuantity: 50,
    };

    setDefaultValues(existingAllocation);
  }, [componentId, productItemId]);

  const handleSubmit = (data: any) => {
    console.log("Updated Batch Allocation:", data);
    // Navigate back after "save"
    navigate(-1);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-3xl">Edit Batch Allocation</h1>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Back
        </button>
      </div>
      <hr className="my-4" />
      <div className="mt-8">
        <QuantityForm
          batches={batches}
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
      </div>
    </div>
  );
}
