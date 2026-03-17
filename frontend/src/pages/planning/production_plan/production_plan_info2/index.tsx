import { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { stepsColumns } from "./stepsColumns";
import { PSTable } from "@/components/tables/planningProductionStagesTable";
import {
  getProductByBomProductId,
  getProductionPlansByBomProductId,
  getProductionSteps,
  deleteProductionStep,
} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2, Package, ClipboardList } from "lucide-react"; // Added icons

export default function ProductionPlanProduct() {
  // --- States (Unchanged) ---
  const [loading, setLoading] = useState(true);
  const [productData, setProductData] = useState<any>(null);
  const [productionPlan, setProductionPlan] = useState<any>(null);
  const [steps, setSteps] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState<{ [key: string]: boolean }>(
    {}
  );

  // --- Navigation and location (Unchanged) ---
  const params = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // --- Logic Functions (Unchanged) ---
  const extractProductId = () => {
    if (params.productId) {
      console.log("Found direct productId param:", params.productId);
      return params.productId;
    }
    const pathSegments = location.pathname.split("/").filter(Boolean);
    console.log("Path segments:", pathSegments);
    const lastSegment = pathSegments[pathSegments.length - 1];
    console.log("Last segment (product ID):", lastSegment);
    return lastSegment;
  };

  const extractBomId = () => {
    const pathSegments = location.pathname.split("/").filter(Boolean);
    for (let i = 0; i < pathSegments.length - 1; i++) {
      if (pathSegments[i] === "information") {
        const potentialBomId = pathSegments[i + 1];
        return potentialBomId;
      }
    }
    return null;
  };

  const bomId = extractBomId();

  useEffect(() => {
    const productId = extractProductId();
    console.log("Extracted product ID:", productId);

    if (productId) {
      fetchProductData(productId);
    } else {
      setError("No product ID provided");
      setLoading(false);
    }
  }, [location.pathname]);

  async function fetchProductData(id: string) {
    try {
      console.log("Fetching product data for ID:", id);
      const productData = await getProductByBomProductId(id);
      console.log("Product data received:", productData);

      if (productData) {
        setProductData(productData);

        const plans = await getProductionPlansByBomProductId(id);
        console.log("Production plans for product:", plans);

        if (plans && plans.length > 0) {
          const activePlan = plans[0];
          setProductionPlan(activePlan);
          await fetchSteps(activePlan.plan_id);
        }
      } else {
        setError("Product not found");
      }
    } catch (error) {
      console.error("Error fetching product data:", error);
      setError("Failed to load product details. Check the console for details.");
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  }

  async function fetchSteps(planId: number) {
    try {
      const stepsData = await getProductionSteps(planId);
      console.log("Steps data:", stepsData);

      if (stepsData && Array.isArray(stepsData)) {
        const formattedSteps = stepsData.map((step: any) => ({
          id: step.step_id,
          steps: step.step_order.toString(),
          name: step.step_name,
          description: `Qty: ${step.parameter_qty} ${step.uom}`,
          status: step.step_status === "completed" ? "Completed" : "Pending",
          inhouse: step.inhouse,
          parameter_qty: step.parameter_qty,
          uom: step.uom,
        }));
        setSteps(formattedSteps);
      } else {
        setSteps([]);
      }
    } catch (error) {
      console.error("Error fetching steps:", error);
      toast.error("Failed to load production steps");
      setSteps([]);
    }
  }

  async function handleStepDelete(stepId: string) {
    if (!window.confirm("Are you sure you want to delete this step?")) {
      return;
    }
    setDeleteLoading((prev) => ({ ...prev, [stepId]: true }));
    try {
      const step = steps.find((s) => s.id === parseInt(stepId));
      const stepName = step ? step.name : "Step";
      await deleteProductionStep(parseInt(stepId));
      toast.success(`Step "${stepName}" deleted successfully`);
      if (productionPlan) {
        await fetchSteps(productionPlan.plan_id);
      }
    } catch (error) {
      console.error("Error deleting step:", error);
      toast.error("Failed to delete step");
    } finally {
      setDeleteLoading((prev) => {
        const newState = { ...prev };
        delete newState[stepId];
        return newState;
      });
    }
  }

  function handleAddStep() {
    if (!bomId) {
      toast.error("BOM ID is missing. Cannot proceed.");
      return;
    }
    const productId = extractProductId();
    if (productionPlan) {
      navigate(
        `/planning/production-plan/information/${bomId}/information/${productId}/steps/add`
      );
    } else {
      navigate(
        `/planning/production-plan/information/${bomId}/information/${productId}/steps/add`
      );
    }
  }

  const cols = stepsColumns(handleStepDelete, deleteLoading);

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-green-600 rounded-lg flex items-center justify-center shadow-md">
                <Package className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Product Plan...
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
  if (error) {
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
                  Error Loading Product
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
                <p className="text-red-600 font-medium mb-4">{error}</p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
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
      <div className=" border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-emerald-600 to-green-600 rounded-lg flex items-center justify-center shadow-md">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Production Plan Information
              </h1>
              <p className="text-gray-600 mt-1">
                {`Product: ${productData.product_name} (Qty: ${productData.quantity})`}
              </p>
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
            {productData && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      BOM ID
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {bomId || "N/A"}
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Sales Order ID
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {productData.sales_order_id
                      ? `SO-${productData.sales_order_id}`
                      : "N/A"}
                  </p>
                </div>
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
                      Delivery Date
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {productData.proposed_delivery_date || "N/A"}
                  </p>
                </div>
                {productionPlan && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Plan Name
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {productionPlan.plan_name || "N/A"}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Steps Plan Card */}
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
                  Manufacturing steps for this product
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <PSTable
              columns={cols}
              data={steps}
              onAddItem={handleAddStep}
              addText={productionPlan ? "Add Step" : "Add Steps"}
              isLoading={false} // Page loading handles this
            />
          </div>
        </div>
      </div>
    </div>
  );
}