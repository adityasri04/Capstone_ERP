import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  deleteSpecificBatchAllocation,
  getComponentDetails,
  updateBatchAllocationQty,
} from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  AlertCircle,
  Pencil,
  Trash2,
  Package,
  ClipboardList,
  BarChart,
  X,
  Loader2,
} from "lucide-react";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

// --- Interfaces (Unchanged) ---
interface BatchAllocation {
  batch_id: string;
  self_batch_no: string;
  allocated_qty: number;
  inventory_id: number;
  supplier_name: string;
  supplier_batch_no: string;
  inward_date: string;
  batch_gross_quantity: number;
  batch_used_quantity: number;
  batch_disposed_quantity: number;
  batch_recovery_quantity: number;
}

interface ComponentDetails {
  item_name: string;
  id: number;
  component_name: string;
  required_quantity: number;
  item_master_id: number;
  rm_pm_item_id: number;
  allocated_status: string;
  raw_material_name: string;
  item_code: string;
  unit_of_measurement: string;
  total_available_quantity: number;
  total_allocated_quantity: number;
  remaining_quantity: number;
  batch_allocations: BatchAllocation[];
}

export default function MRPBatchAllocationView() {
  // --- States and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const { component_id: componentId } = useParams<{
    id: string;
    ba_id: string;
    component_id: string;
  }>();

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [selectedBatch, setSelectedBatch] = useState<BatchAllocation | null>(
    null
  );
  const [editedQty, setEditedQty] = useState<number>(0);
  const [componentDetails, setComponentDetails] =
    useState<ComponentDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // --- Data Fetching and Logic (Unchanged) ---
  useEffect(() => {
    if (componentId) {
      fetchComponentDetails();
    }
  }, [componentId]);

  async function fetchComponentDetails() {
    if (!componentId) return;
    try {
      setLoading(true);
      setError(null);
      const details = await getComponentDetails(parseInt(componentId));
      setComponentDetails(details);
    } catch (err: any) {
      setError(err.message || "Failed to fetch component details");
      toast.error("Failed to fetch component details");
    } finally {
      setLoading(false);
    }
  }

  async function handleEditBatch(batch: BatchAllocation) {
    setSelectedBatch(batch);
    setEditedQty(batch.allocated_qty);
    setIsEditDialogOpen(true);
  }

  async function handleSaveEdit() {
    if (!selectedBatch || !componentDetails) return;
    try {
      await updateBatchAllocationQty(
        selectedBatch.batch_id,
        componentDetails.id,
        editedQty
      );
      toast.success("Batch allocation updated successfully");
      setIsEditDialogOpen(false);
      fetchComponentDetails(); // Refresh data
    } catch (err: any) {
      console.error("Error updating batch allocation:", err);
      toast.error("Failed to update batch allocation");
    }
  }

  async function handleDeleteBatch(batch: BatchAllocation) {
    if (!componentDetails) return;
    try {
      const confirmed = window.confirm(
        `Are you sure you want to delete allocation for batch ${batch.self_batch_no}?`
      );
      if (!confirmed) return;
      await deleteSpecificBatchAllocation(batch.batch_id, componentDetails.id);
      toast.success("Batch allocation deleted successfully");
      fetchComponentDetails(); // Refresh data
    } catch (err: any) {
      console.error("Error deleting batch allocation:", err);
      toast.error("Failed to delete batch allocation");
    }
  }

  // --- Helper Functions (Unchanged) ---
  function getStatusColor(status: string) {
    switch (status) {
      case "Allocated":
        return "bg-green-100 text-green-800";
      case "Partially Allocated":
        return "bg-yellow-100 text-yellow-800";
      case "Pending":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  }

  function formatDate(dateString: string) {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  }

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Component Details...
                </h1>
                <p className="text-gray-600 mt-1">
                  Please wait while we fetch the details
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
                <p className="text-gray-600">Loading details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Error State ---
  if (error || !componentDetails) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Component
                </h1>
                <p className="text-gray-600 mt-1">
                  This component could not be found.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex flex-col justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <AlertCircle className="w-8 h-8 text-white" />
                </div>
                <p className="text-red-600 font-medium mb-4">
                  {error || "Component not found"}
                </p>
                <Button
                  onClick={() => navigate(-1)}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Go Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="bg-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {componentDetails.component_name}
                </h1>
                <p className="text-gray-600 mt-1">Component Details</p>
              </div>
            </div>
            <Badge
              className={`text-sm py-1 px-3 ${getStatusColor(
                componentDetails.allocated_status
              )}`}
            >
              {componentDetails.allocated_status}
            </Badge>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* Component Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Component Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Core information for this component
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Item Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {componentDetails.item_name}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Item Code
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {componentDetails.item_code}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Allocation Summary Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Required
            </span>
            <span className="text-3xl font-bold text-gray-900 mt-2">
              {componentDetails.required_quantity}{" "}
              <span className="text-lg font-medium">
                {componentDetails.unit_of_measurement}
              </span>
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Available
            </span>
            <span className="text-3xl font-bold text-green-600 mt-2">
              {componentDetails.total_available_quantity}{" "}
              <span className="text-lg font-medium">
                {componentDetails.unit_of_measurement}
              </span>
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Allocated
            </span>
            <span className="text-3xl font-bold text-blue-600 mt-2">
              {componentDetails.total_allocated_quantity}{" "}
              <span className="text-lg font-medium">
                {componentDetails.unit_of_measurement}
              </span>
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Remaining
            </span>
            <span
              className={`text-3xl font-bold mt-2 ${
                componentDetails.remaining_quantity >= 0
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {componentDetails.remaining_quantity}{" "}
              <span className="text-lg font-medium">
                {componentDetails.unit_of_measurement}
              </span>
            </span>
          </div>
        </div>

        {/* Batch Allocations Table Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <BarChart className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Batch Allocations (
                  {componentDetails.batch_allocations.length})
                </h2>
                <p className="text-gray-600 text-sm">
                  Specific batches reserved for this component
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            {componentDetails.batch_allocations.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-100">
                      <TableHead className="font-semibold text-gray-700">
                        Batch Number
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Allocated Qty
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Supplier
                      </TableHead>
                      <TableHead className="font-semibold text-gray-700">
                        Inward Date
                      </TableHead>
                      <TableHead className="text-right font-semibold text-gray-700">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {componentDetails.batch_allocations.map((allocation) => (
                      <TableRow
                        key={allocation.batch_id}
                        className="hover:bg-gray-50"
                      >
                        <TableCell className="font-mono">
                          {allocation.self_batch_no || "N/A"}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {allocation.allocated_qty}{" "}
                          {componentDetails.unit_of_measurement}
                        </TableCell>
                        <TableCell>
                          {allocation.supplier_name || "N/A"}
                        </TableCell>
                        <TableCell>
                          {formatDate(allocation.inward_date)}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Button
                              size="sm"
                              onClick={() => handleEditBatch(allocation)}
                              className="gap-1 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg"
                            >
                              <Pencil className="h-3 w-3" />
                              Edit
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleDeleteBatch(allocation)}
                              className="gap-1 bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 shadow-lg"
                            >
                              <Trash2 className="h-3 w-3" />
                              Delete
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-600">No batch allocations found.</p>
              </div>
            )}
          </div>
        </div>

        {/* Edit Dialog (Themed) */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
            <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                    <Pencil className="w-5 h-5 text-white" />
                  </div>
                  <DialogTitle className="text-lg font-semibold text-white">
                    Edit Batch Allocation
                  </DialogTitle>
                </div>
                <button
                  onClick={() => setIsEditDialogOpen(false)}
                  className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </DialogHeader>
            <div className="space-y-4 p-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Batch Number
                </label>
                <Input
                  value={selectedBatch?.self_batch_no || ""}
                  disabled
                  className="bg-gray-100"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Allocated Quantity
                </label>
                <Input
                  type="number"
                  value={editedQty}
                  onChange={(e) =>
                    setEditedQty(parseFloat(e.target.value) || 0)
                  }
                  min={0}
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
            </div>
            <DialogFooter className="bg-gray-50 px-6 py-4">
              <Button
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveEdit}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
              >
                Save Changes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}