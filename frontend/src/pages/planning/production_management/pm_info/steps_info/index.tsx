import { useEffect, useState } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input"; // Import Input
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"; // Import Select
import { toast } from "sonner";
import {
  Loader2,
  Factory,
  ClipboardList,
  SlidersHorizontal,
  CalendarDays,
  LogIn,
  LogOut,
  Warehouse,
  X, // Added icons
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  getStepWithDetailsForProductionManagement,
  getParametersByStepIdForProductionManagement,
  getDailyLogsByStepIdForProductionManagement,
  createDailyLogForProductionManagement,
  updateParameterActualValueForProductionManagement,
  updateParameterCheckboxForProductionManagement,
  getStepItems,
} from "@/lib/api";

// --- Interfaces (Unchanged) ---
interface ProductionParameter {
  production_parameter_id: number;
  step_id: number;
  param_name: string;
  param_value: string;
  actual_value?: string;
  production_parameter_type: "step" | "stage_input" | "stage_output";
  check_box: "Yes" | "No";
}

interface DailyLog {
  log_id?: number;
  step_id: number;
  log_date: string;
  daily_qty: number;
  remarks?: string;
}

interface StepItem {
  item_id: number;
  step_id: number;
  item_name: string;
  item_type: "stage_input" | "stage_output";
}

export default function StepsInfo() {
  // --- States and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stepData, setStepData] = useState<any>(null);
  const [stepParameters, setStepParameters] = useState<ProductionParameter[]>(
    []
  );
  const [materialInputs, setMaterialInputs] = useState<ProductionParameter[]>(
    []
  );
  const [outputs, setOutputs] = useState<ProductionParameter[]>([]);
  const [dailyLogs, setDailyLogs] = useState<DailyLog[]>([]);
  const [newLog, setNewLog] = useState<{
    date: string;
    quantity: string;
    remark: string;
  }>({
    date: "",
    quantity: "",
    remark: "",
  });
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<{
    type: "material" | "output";
    id: number;
  } | null>(null);
  const [inputValue, setInputValue] = useState("");
  const [rawMaterialDialogOpen, setRawMaterialDialogOpen] = useState(false);
  const [stepItems, setStepItems] = useState<StepItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);

  // --- Logic and Data Fetching (Unchanged) ---
  useEffect(() => {
    const extractStepId = () => {
      const paths = location.pathname.split("/");
      let stepId = null;
      for (let i = 0; i < paths.length; i++) {
        if (
          paths[i] === "steps" &&
          paths[i + 1] === "information" &&
          i + 2 < paths.length
        ) {
          stepId = paths[i + 2];
          break;
        }
      }
      if (!stepId && params.stepId) stepId = params.stepId;
      if (!stepId) {
        const lastSegment = paths[paths.length - 1];
        if (!isNaN(parseInt(lastSegment))) {
          stepId = lastSegment;
        }
      }
      return stepId ? parseInt(stepId) : null;
    };

    const stepId = extractStepId();
    console.log("Extracted Step ID:", stepId);

    if (stepId) {
      fetchStepData(stepId);
    } else {
      setLoading(false);
      toast.error("No step ID provided");
    }
  }, [location.pathname, params]);

  useEffect(() => {
    const parametersComplete = stepParameters.every(
      (param) => param.check_box === "Yes"
    );
    const materialsComplete = materialInputs.every(
      (material) => material.actual_value !== undefined && material.actual_value !== ""
    );
    const outputsComplete = outputs.every(
      (output) => output.actual_value !== undefined && output.actual_value !== ""
    );
    const hasEntries = dailyLogs.length > 0;
    setIsFormValid(
      parametersComplete && materialsComplete && outputsComplete && hasEntries
    );
  }, [stepParameters, materialInputs, outputs, dailyLogs]);

  const fetchStepData = async (stepId: number) => {
    try {
      setLoading(true);
      const data = await getStepWithDetailsForProductionManagement(stepId);
      console.log("Step data with details:", data);
      if (!data) {
        toast.error("Step not found");
        return;
      }
      setStepData(data);
      if (!data.parameters) {
        const parametersData =
          await getParametersByStepIdForProductionManagement(stepId);
        organizeParameters(parametersData);
      } else {
        organizeParameters(data.parameters);
      }
      if (!data.dailyLogs) {
        const logsData = await getDailyLogsByStepIdForProductionManagement(
          stepId
        );
        setDailyLogs(logsData || []);
      } else {
        setDailyLogs(data.dailyLogs || []);
      }
    } catch (error) {
      console.error("Error fetching step data:", error);
      toast.error("Failed to load step information");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenRawMaterialDialog = async () => {
    if (!stepData?.step_id) return;
    setRawMaterialDialogOpen(true); // Open immediately
    setLoadingItems(true);
    try {
      const items = await getStepItems(stepData.step_id);
      console.log("Step items:", items);
      setStepItems(items || []);
    } catch (error) {
      console.error("Failed to load step items:", error);
      toast.error("Failed to load materials");
    } finally {
      setLoadingItems(false);
    }
  };

  const organizeParameters = (parameters: ProductionParameter[]) => {
    if (!parameters) return;
    const stepParams = parameters.filter(
      (p) => p.production_parameter_type === "step"
    );
    const inputs = parameters.filter(
      (p) => p.production_parameter_type === "stage_input"
    );
    const outputs = parameters.filter(
      (p) => p.production_parameter_type === "stage_output"
    );
    setStepParameters(stepParams);
    setMaterialInputs(inputs);
    setOutputs(outputs);
  };

  const openDialog = (
    type: "material" | "output",
    id: number,
    currentVal?: string
  ) => {
    setCurrentEdit({ type, id });
    setInputValue(currentVal || "");
    setDialogOpen(true);
  };

  const saveActualValue = async () => {
    if (!currentEdit) return;
    setSubmitting(true);
    try {
      const parameterId = currentEdit.id;
      await updateParameterActualValueForProductionManagement(
        parameterId,
        inputValue
      );
      if (currentEdit.type === "material") {
        setMaterialInputs((prev) =>
          prev.map((item) =>
            item.production_parameter_id === parameterId
              ? { ...item, actual_value: inputValue }
              : item
          )
        );
      } else if (currentEdit.type === "output") {
        setOutputs((prev) =>
          prev.map((item) =>
            item.production_parameter_id === parameterId
              ? { ...item, actual_value: inputValue }
              : item
          )
        );
      }
      toast.success("Actual value updated successfully");
    } catch (error) {
      console.error("Error updating actual value:", error);
      toast.error("Failed to update actual value");
    } finally {
      setDialogOpen(false);
      setCurrentEdit(null);
      setInputValue("");
      setSubmitting(false);
    }
  };

  const cancelDialog = () => {
    setDialogOpen(false);
    setCurrentEdit(null);
    setInputValue("");
  };

  const handleParameterChange = async (
    parameterId: number,
    value: "Yes" | "No"
  ) => {
    try {
      setSubmitting(true);
      await updateParameterCheckboxForProductionManagement(parameterId, value);
      setStepParameters((prev) =>
        prev.map((param) =>
          param.production_parameter_id === parameterId
            ? { ...param, check_box: value }
            : param
        )
      );
      toast.success("Parameter updated successfully");
    } catch (error) {
      console.error("Error updating parameter:", error);
      toast.error("Failed to update parameter");
    } finally {
      setSubmitting(false);
    }
  };

  const addDailyEntry = async () => {
    if (!newLog.date || !newLog.quantity || !stepData?.step_id) return;
    try {
      setSubmitting(true);
      const logData = {
        step_id: stepData.step_id,
        log_date: newLog.date,
        daily_qty: parseFloat(newLog.quantity),
        remarks: newLog.remark || undefined,
      };
      const result = await createDailyLogForProductionManagement(logData);
      setDailyLogs((prev) => [result, ...prev]);
      setNewLog({ date: "", quantity: "", remark: "" });
      toast.success("Daily log entry added successfully");
      fetchStepData(stepData.step_id); // Refresh step data for completion status
      const totalCompleted =
        dailyLogs.reduce((sum, log) => sum + log.daily_qty, 0) +
        parseFloat(newLog.quantity);
      if (totalCompleted >= stepData.parameter_qty) {
        toast.success("Step is now completed!");
      }
    } catch (error) {
      console.error("Error adding daily log:", error);
      toast.error("Failed to add daily log entry");
    } finally {
      setSubmitting(false);
    }
  };

  const [isFormValid, setIsFormValid] = useState(false);

  useEffect(() => {
    const parametersComplete = stepParameters.every(
      (param) => param.check_box === "Yes" || param.check_box === "No"
    );
    const materialsComplete = materialInputs.every(
      (material) => material.actual_value !== undefined && material.actual_value !== ""
    );
    const outputsComplete = outputs.every(
      (output) => output.actual_value !== undefined && output.actual_value !== ""
    );
    const hasEntries = dailyLogs.length > 0;
    setIsFormValid(
      parametersComplete && materialsComplete && outputsComplete && hasEntries
    );
  }, [stepParameters, materialInputs, outputs, dailyLogs]);

  const handleSubmit = async () => {
    if (!isFormValid) {
      toast.error("Please fill all required fields before submitting");
      return;
    }
    setSubmitting(true);
    try {
      toast.success("Step information saved successfully!");
      const bomId = extractBomIdFromUrl();
      const productId = extractProductIdFromUrl();
      if (bomId && productId) {
        navigate(
          `/planning/production-management/information/${bomId}/information/${productId}`
        );
      } else {
        navigate("/planning/production-management");
      }
    } catch (error) {
      console.error("Error submitting step data:", error);
      toast.error("Failed to save step information");
    } finally {
      setSubmitting(false);
    }
  };

  const extractBomIdFromUrl = () => {
    const paths = location.pathname.split("/");
    for (let i = 0; i < paths.length; i++) {
      if (paths[i] === "information" && i + 1 < paths.length) {
        return paths[i + 1];
      }
    }
    return null;
  };

  const extractProductIdFromUrl = () => {
    const paths = location.pathname.split("/");
    let productId = null;
    for (let i = 0; i < paths.length; i++) {
      if (
        paths[i] === "information" &&
        paths[i - 2] === "information" &&
        i + 1 < paths.length
      ) {
        productId = paths[i + 1];
        break;
      }
    }
    return productId || params.productId || null;
  };

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Step Information...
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
  if (!stepData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Step
                </h1>
                <p className="text-gray-600 mt-1">
                  An error occurred while fetching data.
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
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <p className="text-red-600 font-medium mb-4">Step not found</p>
                <Button onClick={() => navigate(-1)}>Back</Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const stageInputItems = stepItems.filter(
    (item) => item.item_type === "stage_input"
  );
  const stageOutputItems = stepItems.filter(
    (item) => item.item_type === "stage_output"
  );

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <Factory className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Production Management
                </h1>
                <p className="text-gray-600 mt-1">Step: {stepData.step_name}</p>
              </div>
            </div>
            <Button
              onClick={handleOpenRawMaterialDialog}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              <Warehouse className="w-4 h-4" />
              View Materials
            </Button>
          </div>
        </div>
      </div>

      {/* Raw Material Dialog (Themed) */}
      <Dialog
        open={rawMaterialDialogOpen}
        onOpenChange={setRawMaterialDialogOpen}
      >
        <DialogContent className="sm:max-w-3xl p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Warehouse className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Raw Materials for {stepData.step_name}
                </DialogTitle>
              </div>
              <button
                onClick={() => setRawMaterialDialogOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          {loadingItems ? (
            <div className="flex items-center justify-center h-48">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              <span>Loading materials...</span>
            </div>
          ) : (
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <h3 className="font-semibold mb-2 text-gray-800">
                    Stage Input
                  </h3>
                  {stageInputItems.length > 0 ? (
                    <ul className="list-disc pl-6 space-y-1 text-gray-700">
                      {stageInputItems.map((item) => (
                        <li key={item.item_id}>{item.item_name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500 italic">
                      No input materials defined
                    </p>
                  )}
                </div>
                <div className="bg-gray-50 p-4 rounded-lg border">
                  <h3 className="font-semibold mb-2 text-gray-800">
                    Stage Output
                  </h3>
                  {stageOutputItems.length > 0 ? (
                    <ul className="list-disc pl-6 space-y-1 text-gray-700">
                      {stageOutputItems.map((item) => (
                        <li key={item.item_id}>{item.item_name}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-500 italic">
                      No output materials defined
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              onClick={() => setRawMaterialDialogOpen(false)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Actual Value Dialog (Themed) */}
      <Dialog open={dialogOpen} onOpenChange={cancelDialog}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <LogIn className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Enter Actual Value
                </DialogTitle>
              </div>
              <button
                onClick={cancelDialog}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="p-6">
            <Input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              placeholder="Enter quantity with units (e.g. 45 kg)"
              autoFocus
              disabled={submitting}
            />
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              onClick={cancelDialog}
              variant="outline"
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              onClick={saveActualValue}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
              disabled={!inputValue.trim() || submitting}
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {submitting ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* Step Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Step Details
                </h2>
                <p className="text-gray-600 text-sm">
                  {stepData.inhouse === "Yes"
                    ? "In-house Details"
                    : "Outsourcing Details"}
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            {stepData.inhouse === "Yes" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Location
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.inhouse_location_area_operator_name || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Operator Name
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.inhouse_location_area_operator_name || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Start Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.inhouse_start_date || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      End Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.inhouse_end_date || "N/A"}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      WO Number
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.wo_number || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      WO Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.wo_date || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Material Dispatch Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.mat_dispatch_date || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Material Receive Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.mat_received_date || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Contractor Name
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.contractor_name || "N/A"}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Production Parameters Card */}
        {stepParameters.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Production Parameters
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Check off parameters as they are completed
                  </p>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Parameter
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {stepParameters.map((param) => (
                      <tr key={param.production_parameter_id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 text-gray-900 font-medium">
                          {param.param_name}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center">
                            <Select
                              value={param.check_box}
                              onValueChange={(value) =>
                                handleParameterChange(
                                  param.production_parameter_id,
                                  value as "Yes" | "No"
                                )
                              }
                              disabled={submitting}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Yes">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                    Yes
                                  </span>
                                </SelectItem>
                                <SelectItem value="No">
                                  <span className="flex items-center gap-2">
                                    <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                                    No
                                  </span>
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              
              {/* Progress Summary */}
              <div className="mt-6 bg-blue-50 p-4 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">
                      Overall Progress
                    </h4>
                    <p className="text-xs text-blue-700">
                      {stepParameters.filter(p => p.check_box === 'Yes').length} of {stepParameters.length} parameters completed
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-blue-900">
                      {Math.round((stepParameters.filter(p => p.check_box === 'Yes').length / stepParameters.length) * 100)}%
                    </div>
                  </div>
                </div>
                <div className="mt-3">
                  <div className="w-full bg-blue-200 rounded-full h-3">
                    <div
                      className="h-3 rounded-full bg-blue-600 transition-all duration-500"
                      style={{
                        width: `${Math.round((stepParameters.filter(p => p.check_box === 'Yes').length / stepParameters.length) * 100)}%`
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Daily Entries Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <CalendarDays className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Daily Log <span className="text-red-500">*</span>
                </h2>
                <p className="text-gray-600 text-sm">
                  Record daily production quantity
                </p>
              </div>
            </div>
          </div>
          <div className="p-8 space-y-6">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1 w-full md:w-auto">
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  Date
                </label>
                <Input
                  type="date"
                  value={newLog.date}
                  onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                  className={`border-gray-300 ${
                    dailyLogs.length === 0 ? "border-red-300" : ""
                  }`}
                  disabled={submitting}
                />
              </div>
              <div className="flex-1 w-full md:w-auto">
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  Quantity
                </label>
                <Input
                  type="number"
                  placeholder="Quantity"
                  value={newLog.quantity}
                  onChange={(e) =>
                    setNewLog({ ...newLog, quantity: e.target.value })
                  }
                  className={`border-gray-300 ${
                    dailyLogs.length === 0 ? "border-red-300" : ""
                  }`}
                  disabled={submitting}
                />
              </div>
              <div className="flex-1 w-full md:w-auto">
                <label className="text-sm font-semibold text-gray-700 mb-1 block">
                  Remark (Optional)
                </label>
                <Input
                  type="text"
                  placeholder="Remark"
                  value={newLog.remark}
                  onChange={(e) =>
                    setNewLog({ ...newLog, remark: e.target.value })
                  }
                  className="border-gray-300"
                  disabled={submitting}
                />
              </div>
              <Button
                onClick={addDailyEntry}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                disabled={!newLog.date || !newLog.quantity || submitting}
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Add Entry
              </Button>
            </div>

            {dailyLogs.length > 0 ? (
              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full text-sm">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Date
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Quantity
                      </th>
                      <th className="px-4 py-3 text-left font-semibold text-gray-700">
                        Remark
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {dailyLogs.map((log) => (
                      <tr
                        key={log.log_id || `${log.log_date}-${log.daily_qty}`}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3">{log.log_date}</td>
                        <td className="px-4 py-3">{log.daily_qty}</td>
                        <td className="px-4 py-3">{log.remarks || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-4 text-red-500">
                At least one daily entry is required.
              </div>
            )}
          </div>
        </div>

        {/* Stage Material Inputs Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <LogIn className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Stage Material Inputs
                </h2>
                <p className="text-gray-600 text-sm">
                  Record actual material quantities used
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Parameter
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Actual Quantity <span className="text-red-500">*</span>
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {materialInputs.map((material) => (
                    <tr
                      key={material.production_parameter_id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">{material.param_name}</td>
                      <td className="px-4 py-3">{material.param_value}</td>
                      <td
                        className={`px-4 py-3 ${
                          !material.actual_value ? "bg-red-50" : ""
                        }`}
                      >
                        {material.actual_value || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          onClick={() =>
                            openDialog(
                              "material",
                              material.production_parameter_id,
                              material.actual_value
                            )
                          }
                          className={`gap-2 text-white shadow-lg transition-all duration-200 hover:shadow-xl ${
                            !material.actual_value
                              ? "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
                              : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                          }`}
                          disabled={submitting}
                        >
                          {material.actual_value
                            ? "Update Actual"
                            : "Add Actual"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Stage Outputs Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <LogOut className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Stage Outputs
                </h2>
                <p className="text-gray-600 text-sm">
                  Record actual output quantities
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Parameter
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Quantity
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Actual Quantity <span className="text-red-500">*</span>
                    </th>
                    <th className="px-4 py-3 text-left font-semibold text-gray-700">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {outputs.map((output) => (
                    <tr
                      key={output.production_parameter_id}
                      className="hover:bg-gray-50"
                    >
                      <td className="px-4 py-3">{output.param_name}</td>
                      <td className="px-4 py-3">{output.param_value}</td>
                      <td
                        className={`px-4 py-3 ${
                          !output.actual_value ? "bg-red-50" : ""
                        }`}
                      >
                        {output.actual_value || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          onClick={() =>
                            openDialog(
                              "output",
                              output.production_parameter_id,
                              output.actual_value
                            )
                          }
                          className={`gap-2 text-white shadow-lg transition-all duration-200 hover:shadow-xl ${
                            !output.actual_value
                              ? "bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700"
                              : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                          }`}
                          disabled={submitting}
                        >
                          {output.actual_value ? "Update Actual" : "Add Actual"}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Submit Button Section */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
              {!isFormValid && (
                <div className="text-red-600">
                  <p className="font-bold">⚠️ Required fields missing:</p>
                  <ul className="list-disc list-inside text-sm">
                    {stepParameters.some((p) => !p.check_box) && (
                      <li>All parameter checkboxes must be selected</li>
                    )}
                    {materialInputs.some((m) => !m.actual_value) && (
                      <li>All material inputs need actual quantities</li>
                    )}
                    {outputs.some((o) => !o.actual_value) && (
                      <li>All outputs need actual quantities</li>
                    )}
                    {dailyLogs.length === 0 && (
                      <li>At least one daily entry is required</li>
                    )}
                  </ul>
                </div>
              )}
            </div>
            <Button
              onClick={handleSubmit}
              disabled={submitting || !isFormValid}
              className="w-full md:w-auto gap-2 text-white shadow-lg transition-all duration-200 hover:shadow-xl bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:from-gray-400 disabled:to-gray-500 disabled:opacity-70"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                </>
              ) : (
                "Submit Information"
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}