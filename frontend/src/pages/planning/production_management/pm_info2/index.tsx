import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import {
  getProductWithPlanByBomProductIdForProductionManagement,
  getStepsByProductIdForProductionManagement,
  getProductionPlanWithStatus,
  updateProductionPlanStatusForManagement,
  getInventoryFormUrlByItemType,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Factory, Package, ClipboardList } from "lucide-react"; // Added icons
import { PMStep } from "@/types/planning_PM";

export default function PMInfo2() {
  // --- States and Hooks (Unchanged) ---
  const navigate = useNavigate();
  const params = useParams();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [productData, setProductData] = useState<any>(null);
  const [steps, setSteps] = useState<PMStep[]>([]);
  const [bomId, setBomId] = useState<string | null>(null);
  const [productId, setProductId] = useState<string | null>(null);
  const [allStepsCompleted, setAllStepsCompleted] = useState(false);
  const [processing, setProcessing] = useState(false);

  // --- Data Fetching and Logic (Unchanged) ---
  useEffect(() => {
    const extractIds = () => {
      const paths = location.pathname.split("/");
      let extractedBomId = null;
      let extractedProductId = null;
      for (let i = 0; i < paths.length - 1; i++) {
        if (paths[i] === "information" && !extractedBomId) {
          extractedBomId = paths[i + 1];
        } else if (paths[i] === "information" && extractedBomId) {
          extractedProductId = paths[i + 1];
        }
      }
      if (!extractedBomId && params.bomId) extractedBomId = params.bomId;
      if (!extractedProductId && params.productId)
        extractedProductId = params.productId;

      console.log("Extracted BOM ID:", extractedBomId);
      console.log("Extracted Product ID:", extractedProductId);

      setBomId(extractedBomId);
      setProductId(extractedProductId);
      return { bomId: extractedBomId, productId: extractedProductId };
    };

    const { bomId, productId } = extractIds();

    if (bomId && productId) {
      fetchProductData(productId);
      fetchSteps(productId);
    } else {
      setError("Missing BOM ID or Product ID");
      setLoading(false);
    }
  }, [location.pathname, params]);

  const fetchProductData = async (productId: string) => {
    try {
      const data =
        await getProductWithPlanByBomProductIdForProductionManagement(productId);
      console.log("Product data:", data);
      setProductData(data);

      if (data && data.plan_id) {
        const planStatus = await getProductionPlanWithStatus(data.plan_id);
        console.log("Plan status:", planStatus);
        if (planStatus) {
          setAllStepsCompleted(
            planStatus.all_steps_completed ||
              planStatus.production_completed === "Yes"
          );
        }
      }
    } catch (error) {
      console.error("Error fetching product data:", error);
      toast.error("Failed to load product details");
      setError("Failed to load product details");
    }
  };

  const fetchSteps = async (productId: string) => {
    try {
      const data = await getStepsByProductIdForProductionManagement(productId);
      console.log("Steps data:", data);

      const allCompleted =
        data &&
        data.length > 0 &&
        data.every(
          (step: { step_status: string }) => step.step_status === "completed"
        );

      // This logic seems to be refetched in fetchProductData, let's make sure it's consistent
      // We'll rely on the `productData` state which is set in `fetchProductData`
      // This is to avoid a race condition.
      setAllStepsCompleted(allCompleted);

      setSteps(data || []);
    } catch (error) {
      console.error("Error fetching steps data:", error);
      toast.error("Failed to load production steps");
    } finally {
      setLoading(false);
    }
  };

  // Re-check completion status when productData updates
  useEffect(() => {
    if (productData?.production_completed === 'Yes') {
      setAllStepsCompleted(true);
    } else {
      const allCompleted = steps && steps.length > 0 && steps.every(step => step.step_status === 'completed');
      setAllStepsCompleted(allCompleted);
    }
  }, [productData, steps]);


  const handleCloseProduction = async () => {
    if (!productData?.plan_id) {
      toast.error("No active production plan found");
      return;
    }

    try {
      setProcessing(true);

      if (productData.production_completed !== "Yes") {
        await updateProductionPlanStatusForManagement(productData.plan_id, "Yes");
        setProductData({ ...productData, production_completed: "Yes" });
      }

      const planStatus = await getProductionPlanWithStatus(productData.plan_id);

      if (!planStatus || !planStatus.product_details) {
        throw new Error("Failed to get product details for inventory");
      }

      const { item_type, item_code, item_name, quantity } =
        planStatus.product_details;

      const prefilledData = {
        item_code,
        name: item_name,
        quantity: quantity.toString(),
      };

      const inventoryFormUrl = getInventoryFormUrlByItemType(
        item_type,
        prefilledData
      );

      toast.success("Redirecting to inventory form for product addition...");

      setTimeout(() => {
        navigate(inventoryFormUrl);
      }, 1500);
    } catch (error) {
      console.error("Error closing production:", error);
      toast.error("Failed to process production plan");
    } finally {
      setProcessing(false);
    }
  };

  // --- Themed Loading State ---
  if (loading) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-12 w-12 animate-spin mx-auto text-blue-600 mb-4" />
        <p className="text-gray-600 text-lg">Loading production details...</p>
      </div>
    </div>
  );
}

if (error) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-red-600 text-lg">{error}</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    </div>
  );
}

// Add null check before rendering main content
if (!productData) {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <p className="text-gray-600 text-lg">Product not found</p>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    </div>
  );
}

  // Determine button state - only disabled if steps are not completed and plan is not marked as completed
 const buttonDisabled = !allStepsCompleted || processing;
const buttonText = processing
  ? "Processing..."
  : productData?.production_completed === "Yes"
  ? "Add to Inventory Again"
  : !allStepsCompleted
  ? "Complete All Steps First"
  : "Close Production & Add to Inventory";

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className=" border-b border-gray-200 shadow-sm">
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
                <p className="text-gray-600 mt-1">
                  Product: {productData.product_name}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {productData?.production_completed === "Yes" && (
                <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg font-medium shadow-sm border border-green-200">
                  Production Completed
                </div>
              )}
              <Button
                onClick={handleCloseProduction}
                disabled={buttonDisabled}
                className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:opacity-70"
              >
                {processing && <Loader2 className="h-4 w-4 animate-spin" />}
                {buttonText}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* Product Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Product Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Core information for this product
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
                    Product ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {productData.bom_product_id || "N/A"}
                </p>
              </div>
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
                    Customer Name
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
                    Company Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {productData.company_name || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    BOM Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {productData.so_date || "N/A"}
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
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Model No
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {productData.model_no || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Steps Plans Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Production Steps
                </h2>
                <p className="text-gray-600 text-sm">
                  Track progress for each manufacturing step
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            {/* Steps Progress Summary */}
            <div className="mb-6">
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                <h3 className="text-lg font-medium mb-3 text-gray-800">
                  Production Progress
                </h3>
                <div className="flex items-center gap-4">
                  <div className="text-sm">
                    Steps Completed:{" "}
                    <span className="font-semibold text-gray-900">
                      {
                        steps.filter((s) => s.step_status === "completed")
                          .length
                      }
                      /{steps.length}
                    </span>
                  </div>
                  <div className="flex-grow">
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          allStepsCompleted ? "bg-green-600" : "bg-blue-600"
                        }`}
                        style={{
                          width: `${
                            steps.length
                              ? (steps.filter(
                                  (s) => s.step_status === "completed"
                                ).length /
                                  steps.length) *
                                100
                              : 0
                          }%`,
                        }}
                      ></div>
                    </div>
                  </div>
                  <div
                    className={`font-semibold ${
                      allStepsCompleted ? "text-green-600" : "text-blue-600"
                    }`}
                  >
                    {allStepsCompleted ? "All Steps Completed" : "In Progress"}
                  </div>
                </div>
              </div>
            </div>

            {/* Steps Grid */}
            {steps.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  No production steps found for this product.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {steps.map((step) => {
                  // Calculate progress based on parameters instead of quantity
                  const totalParams = step.total_params || 0;
                  const completedParams = step.completed_params || 0;
                  const progress =
                    totalParams > 0
                      ? Math.round((completedParams / totalParams) * 100)
                      : 0;

                  let status = "Pending";
                  if (step.step_status === "completed") {
                    status = "Completed";
                  } else if (completedParams > 0) {
                    status = "In Progress";
                  }

                  return (
                    <div
                      key={step.step_id}
                      className="bg-white rounded-lg shadow-md p-4 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer hover:border-blue-500"
                      onClick={() =>
                        navigate(
                          `/planning/production-management/information/${bomId}/information/${productId}/steps/information/${step.step_id}`
                        )
                      }
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-lg font-semibold text-gray-800">
                          Step {step.step_order}
                        </span>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            status === "In Progress"
                              ? "bg-blue-100 text-blue-800"
                              : status === "Completed"
                              ? "bg-green-100 text-green-800"
                              : "bg-yellow-100 text-yellow-800"
                          }`}
                        >
                          {status}
                        </span>
                      </div>
                      <h3 className="text-lg font-medium mb-2 text-gray-900">
                        {step.step_name}
                      </h3>

                      {/* Parameter Progress */}
                      <div className="mb-2">
                        <div className="flex justify-between text-sm text-gray-600 mb-1">
                          <span>
                            {completedParams}/{totalParams} parameters
                          </span>
                          <span>{progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full transition-all duration-300 ${
                              status === "Completed"
                                ? "bg-green-600"
                                : "bg-blue-600"
                            }`}
                            style={{ width: `${progress}%` }}
                          ></div>
                        </div>
                      </div>

    
                      <p className="text-gray-600 text-sm truncate">
                        {step.inhouse === "Yes"
                          ? `In-house: ${
                              step.inhouse_location_area_operator_name || "N/A"
                            }`
                          : `External: ${step.contractor_name || "N/A"}`}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}