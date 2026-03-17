import { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { Button } from "@/components/ui/button";
import {
  Loader2,
  Package,
  ClipboardList,
  Home,
  Truck,
  SlidersHorizontal,
  X,
  Warehouse, // Added icons
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  getProductByBomProductId,
  getStepById,
  getParametersByStepId,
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

interface StepItem {
  item_id: number;
  step_id: number;
  item_name: string;
  item_type: "stage_input" | "stage_output";
}

export default function StepsInfo() {
  // --- State and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productData, setProductData] = useState<any>(null);
  const [stepData, setStepData] = useState<any>(null);
  const [parameters, setParameters] = useState<ProductionParameter[]>([]);
  const [stepItems, setStepItems] = useState<StepItem[]>([]);
  const [rawMaterialDialogOpen, setRawMaterialDialogOpen] = useState(false);
  const [loadingItems, setLoadingItems] = useState(false);

  // --- Logic and Data Fetching (Unchanged) ---
  const extractIds = () => {
    const paths = location.pathname.split("/");
    let bomId = null;
    let productId = null;
    let stepId = null;

    for (let i = 0; i < paths.length; i++) {
      if (paths[i] === "information") {
        if (!bomId && i + 1 < paths.length) bomId = paths[i + 1];
        else if (!productId && i + 1 < paths.length) productId = paths[i + 1];
      }
      if (paths[i] === "steps" && i + 1 < paths.length) stepId = paths[i + 2];
    }

    if (!bomId && params.bomId) bomId = params.bomId;
    if (!productId && params.productId) productId = params.productId;
    if (!stepId && params.stepId) stepId = params.stepId;

    if (!stepId) {
      const lastSegment = paths[paths.length - 1];
      if (!isNaN(parseInt(lastSegment))) stepId = lastSegment;
    }

    return { bomId, productId, stepId };
  };

  const { productId, stepId } = extractIds();

  const handleOpenRawMaterialDialog = async () => {
    if (!stepId) return;
    setRawMaterialDialogOpen(true); // Open dialog immediately
    setLoadingItems(true);
    try {
      const items = await getStepItems(parseInt(stepId));
      setStepItems(items || []);
    } catch (error) {
      console.error("Failed to load step items:", error);
    } finally {
      setLoadingItems(false);
    }
  };

  useEffect(() => {
    async function fetchData() {
      if (!stepId) {
        setError("Step ID is missing");
        setLoading(false);
        return;
      }

      try {
        const stepResponse = await getStepById(parseInt(stepId));
        setStepData(stepResponse);

        const paramsResponse = await getParametersByStepId(parseInt(stepId));
        setParameters(paramsResponse || []);

        if (productId) {
          const prodResponse = await getProductByBomProductId(productId);
          setProductData(prodResponse);
        }
      } catch (error) {
        setError("Failed to load step information");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [stepId, productId]);

  const stepParameters = parameters.filter(
    (p) => p.production_parameter_type === "step"
  );

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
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
  if (error || !stepData) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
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
                <p className="text-red-600 font-medium mb-4">
                  {error || "Step not found"}
                </p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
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
      <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Production Plan Step
                </h1>
                <p className="text-gray-600 mt-1">{stepData.step_name}</p>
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

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* Product Info Card */}
        {productData && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Package className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Product Information
                  </h2>
                  <p className="text-gray-600 text-sm">
                    Associated product details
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
                      Product Name
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {productData.product_name || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Customer
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {productData.customer_name || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Quantity
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {productData.quantity || "N/A"}
                  </p>
                </div>
                {productData.company_name && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Company
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {productData.company_name}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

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
                  Core information for this step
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
                    Step Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {stepData.step_name}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Step Order
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {stepData.step_order}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Location Type
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {stepData.inhouse === "Yes" ? "In-house" : "External"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Quantity
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {`${stepData.parameter_qty} ${stepData.uom}`}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Status
                  </h3>
                </div>
                <div className="bg-gray-50 px-4 py-3 rounded-lg border">
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium capitalize ${
                      stepData.step_status === "completed"
                        ? "bg-green-100 text-green-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {stepData.step_status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Conditional In-house Details Card */}
        {stepData.inhouse === "Yes" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Home className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    In-house Details
                  </h2>
                </div>
              </div>
            </div>
            <div className="p-8">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Location/Operator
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
            </div>
          </div>
        )}

        {/* Conditional External Details Card */}
        {stepData.inhouse === "No" && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Truck className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    External Details
                  </h2>
                </div>
              </div>
            </div>
            <div className="p-8">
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
                      Contractor Name
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {stepData.contractor_name || "N/A"}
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
              </div>
            </div>
          </div>
        )}

        {/* Production Parameters Card */}
        {stepParameters.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-20F00">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <SlidersHorizontal className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">
                    Production Parameters
                  </h2>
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
                        Value
                      </th>
                      {stepParameters.some((p) => p.actual_value) && (
                        <th className="px-4 py-3 text-left font-semibold text-gray-700">
                          Actual Value
                        </th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {stepParameters.map((param) => (
                      <tr
                        key={param.production_parameter_id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 text-gray-800">
                          {param.param_name}
                        </td>
                        <td className="px-4 py-3 text-gray-800">
                          {param.param_value}
                        </td>
                        {stepParameters.some((p) => p.actual_value) && (
                          <td className="px-4 py-3 text-gray-800">
                            {param.actual_value || (
                              <span className="italic text-gray-500">
                                Not recorded
                              </span>
                            )}
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}