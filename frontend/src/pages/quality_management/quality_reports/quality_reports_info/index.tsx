import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "react-query";
import {
  getQualityMasterById,
  createQualityMaster,
  updateQualityReport,
} from "@/lib/api";
import { toast } from "sonner";
import {
  Loader2,
  ClipboardCheck,
  SlidersHorizontal,
  CheckSquare,
  X,
} from "lucide-react";
import { QualityParameter } from "@/types/quality_management";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

// --- Interfaces (Unchanged) ---
interface QualityParameterForm {
  id?: number;
  name: string;
  plannedValue: string;
  checkFlag: "Yes" | "No" | undefined;
  actualValue?: string;
}

export default function QualityReportInfoPage() {
  // --- States and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editValue, setEditValue] = useState("");
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [itemRecord, setItemRecord] = useState<{
    itemId: number;
    qualityId?: number;
    itemName: string;
    itemType: string;
    itemCode: string;
    hsnCode: string | null;
    modelNo: string | null;
    specification: string | null;
    parameters: QualityParameterForm[];
  }>({
    itemId: 0,
    itemName: "",
    itemType: "",
    itemCode: "",
    hsnCode: "",
    modelNo: "",
    specification: "",
    parameters: [],
  });

  // --- Logic and Data Fetching (Unchanged) ---
  useEffect(() => {
    if (id) {
      if (id.startsWith("new/")) {
        const itemId = parseInt(id.split("/")[1]);
        if (!isNaN(itemId)) {
          setIsCreatingNew(true);
        } else {
          toast.error("Invalid item ID");
          navigate(-1);
        }
      } else {
        setIsCreatingNew(false);
      }
    }
  }, [id, navigate]);

  const { isLoading } = useQuery(
    ["quality-report", id],
    () => {
      if (isCreatingNew) {
        const itemId = parseInt(id!.split("/")[1]);
        return getItemById(itemId);
      } else {
        return getQualityMasterById(id!);
      }
    },
    {
      enabled: !!id,
      onSuccess: (data: any) => {
        if (isCreatingNew) {
          setItemRecord({
            itemId: data.item_id,
            itemName: data.item_name || "",
            itemType: data.item_type || "",
            itemCode: data.item_code || "",
            hsnCode: data.hsn_code || "",
            modelNo: data.model_no || "",
            specification: data.specification || "",
            parameters: [
              { name: "", plannedValue: "", checkFlag: undefined },
            ],
          });
        } else {
          setItemRecord({
            itemId: data.item_master_id,
            qualityId: data.id,
            itemName: data.item_name || "",
            itemType: data.item_type || "",
            itemCode: data.item_code || "",
            hsnCode: data.hsn_code || "",
            modelNo: data.model_no || "",
            specification: data.specification || "",
            parameters:
              data.parameters?.map((p: QualityParameter) => ({
                id: p.id,
                name: p.parameter,
                plannedValue: p.value || "",
                checkFlag: p.chk_box as "Yes" | "No",
                actualValue: p.actual_value || "",
              })) || [],
          });
        }
      },
      onError: (err: any) => {
        toast.error(`Failed to load data: ${err?.message || "Unknown error"}`);
        navigate(-1);
      },
    }
  );

  // Mock function (as in original)
  async function getItemById(itemId: number) {
    const response = await fetch(
      `http://localhost:3000/quality/master/search/items?term=${itemId}`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      }
    );
    const data = await response.json();
    if (data.payload && data.payload.length > 0) {
      return data.payload[0];
    }
    throw new Error("Item not found");
  }

  const createMutation = useMutation({
    mutationFn: (data: any) => createQualityMaster(data),
    onSuccess: () => {
      toast.success("Quality parameters created successfully");
      queryClient.invalidateQueries(["quality-reports"]);
      navigate("/quality-management/quality-report"); // Navigate back on success
    },
    onError: (error: any) => {
      toast.error(
        `Failed to create quality parameters: ${
          error?.message || "Unknown error"
        }`
      );
      setIsSubmitting(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: any) => updateQualityReport(data.id, data.parameters),
    onSuccess: () => {
      toast.success("Quality parameters updated successfully");
      queryClient.invalidateQueries(["quality-reports"]);
      queryClient.invalidateQueries(["quality-report", id]);
      navigate("/quality-management/quality-report"); // Navigate back on success
    },
    onError: (error: any) => {
      toast.error(
        `Failed to update quality parameters: ${
          error?.message || "Unknown error"
        }`
      );
      setIsSubmitting(false);
    },
  });

  const openEditDialog = (index: number) => {
    setEditingIndex(index);
    setEditValue(itemRecord.parameters[index].actualValue || "");
  };

  const saveActualValue = () => {
    if (editingIndex === null) return;
    const updated = { ...itemRecord };
    updated.parameters[editingIndex].actualValue = editValue;
    setItemRecord(updated);
    setEditingIndex(null);
    setEditValue("");
  };

  const addParameter = () => {
    const updated = { ...itemRecord };
    updated.parameters.push({
      name: "",
      plannedValue: "",
      checkFlag: undefined,
    });
    setItemRecord(updated);
  };

  const handleCheckboxChange = (index: number, value: "Yes" | "No") => {
    const updated = { ...itemRecord };
    updated.parameters[index].checkFlag = value;
    setItemRecord(updated);
  };

  const handleSubmit = () => {
    setIsSubmitting(true);
    const invalidParams = itemRecord.parameters.filter(
      (p) => !p.name || (!isCreatingNew && !p.checkFlag)
    );
    if (invalidParams.length > 0) {
      toast.error("All parameters must have a name and quality check status");
      setIsSubmitting(false);
      return;
    }
    if (isCreatingNew) {
      const createData = {
        item_master_id: itemRecord.itemId,
        parameters: itemRecord.parameters.map((p) => ({
          parameter: p.name,
          value: p.plannedValue || null,
        })),
      };
      createMutation.mutate(createData);
    } else {
      const parameters = itemRecord.parameters.map((p) => {
        if (p.id) {
          return {
            id: p.id,
            actual_value: p.actualValue || null,
            chk_box: p.checkFlag || "No",
          };
        } else {
          return {
            parameter: p.name,
            value: p.plannedValue || null,
            actual_value: p.actualValue || null,
            chk_box: p.checkFlag || "No",
          };
        }
      });
      console.log("Updating quality report with data:", {
        id: itemRecord.qualityId,
        parameters,
      });
      updateMutation.mutate({
        id: itemRecord.qualityId,
        parameters,
      });
    }
  };

  // --- Themed Loading State ---
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Quality Report...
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

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {isCreatingNew
                    ? "New Quality Report"
                    : "Quality Report Details"}
                </h1>
                <p className="text-gray-600 mt-1">
                  {itemRecord.itemName}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => navigate(-1)}>
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Report"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Core details for this item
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
                  {itemRecord.itemName}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Item Type
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {itemRecord.itemType}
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
                  {itemRecord.itemCode}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    HSN Code
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {itemRecord.hsnCode || "-"}
                </p>
              </div>
              {itemRecord.modelNo && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Model No.
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {itemRecord.modelNo}
                  </p>
                </div>
              )}
              {itemRecord.specification && (
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Specification
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {itemRecord.specification}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Parameters Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Parameters
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Define or update quality parameters
                  </p>
                </div>
              </div>
              <Button
                onClick={addParameter}
                className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg"
                disabled={isSubmitting}
              >
                + Add Parameter
              </Button>
            </div>
          </div>
          <div className="p-8">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 w-1/3">
                      Parameter
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700 w-1/3">
                      Planned Value
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      Check
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      Actual Value
                    </th>
                    <th className="px-4 py-3 text-center font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {itemRecord.parameters.map((param, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <Input
                          value={param.name}
                          onChange={(e) => {
                            const updated = { ...itemRecord };
                            updated.parameters[idx].name = e.target.value;
                            setItemRecord(updated);
                          }}
                          placeholder="Parameter Name"
                          disabled={(!isCreatingNew && !!param.id) || isSubmitting}
                          className="border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <Input
                          value={param.plannedValue}
                          onChange={(e) => {
                            const updated = { ...itemRecord };
                            updated.parameters[idx].plannedValue = e.target.value;
                            setItemRecord(updated);
                          }}
                          placeholder="Planned Value"
                          disabled={(!isCreatingNew && !!param.id) || isSubmitting}
                          className="border-gray-300"
                        />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Select
                          value={param.checkFlag || ""}
                          onValueChange={(value: "Yes" | "No") =>
                            handleCheckboxChange(idx, value)
                          }
                          disabled={isCreatingNew || isSubmitting}
                        >
                          <SelectTrigger className="w-[100px] mx-auto">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Yes">Yes</SelectItem>
                            <SelectItem value="No">No</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {param.actualValue || "-"}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {!isCreatingNew && (
                          <Button
                            onClick={() => openEditDialog(idx)}
                            className={`gap-2 text-white shadow-md transition-all ${
                              param.actualValue
                                ? "bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                                : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                            }`}
                            disabled={isCreatingNew || isSubmitting}
                          >
                            {param.actualValue ? "Edit" : "Add"}
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Themed Modal for Actual Value */}
      <Dialog
        open={editingIndex !== null}
        onOpenChange={() => setEditingIndex(null)}
      >
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <CheckSquare className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Enter Actual Value
                </DialogTitle>
              </div>
              <button
                onClick={() => setEditingIndex(null)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="p-6">
            <Input
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              placeholder="Enter actual value"
              autoFocus
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              onClick={() => setEditingIndex(null)}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              onClick={saveActualValue}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}