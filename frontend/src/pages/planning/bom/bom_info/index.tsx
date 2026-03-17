import { BOMFinishedItemsTable } from "@/components/tables/bomFinishedItemsDetails";
import { BOM, BOMItem } from "@/types/planning_bom";
import { useNavigate, useParams } from "react-router-dom";
import { columns } from "./columns";
import { useEffect, useState } from "react";
import { getBomById, getBomProducts, deleteBomProduct } from "@/lib/api";
import { toast } from "sonner";
// Removed LabelItem, using themed divs instead
// Replaced custom Spinner with standard SVG for consistency
import { ClipboardList, Package } from "lucide-react"; // Added icons for card headers

export default function BomInfo() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [bom, setBom] = useState<BOM | null>(null);
  const [bomItems, setBomItems] = useState<BOMItem[]>([]);
  const [loading, setLoading] = useState(true);

  // --- Data Fetching and Logic (Unchanged) ---
  useEffect(() => {
    async function loadBomData() {
      if (!id) return;

      setLoading(true);
      try {
        // Fetch BOM details
        const bomData = await getBomById(id);
        if (!bomData) {
          toast.error("BOM not found");
          navigate("/planning/bom");
          return;
        }

        // Map BOM data to match our component's expected format
        const formattedBom: BOM = {
          id: bomData.bom_id,
          sales_id: bomData.sales_order_id.toString(),
          customer_name: bomData.customer_name || "",
          company_name: bomData.company_name || "",
          date: bomData.so_date
            ? new Date(bomData.so_date).toLocaleDateString()
            : "",
          name: bomData.customer_name || "",
          bom_id: "",
        };

        setBom(formattedBom);

        // Fetch BOM products with enhanced details
        const products = await getBomProducts(id);
        console.log("Raw BOM products:", products); // Debug log

        if (products && products.length > 0) {
          // Map products to match our BOMItem format
          const formattedProducts: BOMItem[] = products.map((product: any) => {
            // Add debug logs to see what data is available
            console.log("Processing product:", product);

            return {
              item_id: product.bom_product_id,
              name:
                product.product_name || product.item_name || "Unknown Product",
              type: determineProductType(product),
              quantity: product.quantity || 0,
              // Include other necessary properties
              sales_order_item_id: product.sales_order_item_id,
              product_item_id: product.product_item_id,
            };
          });

          console.log("Formatted products:", formattedProducts); // Debug log
          setBomItems(formattedProducts);
        } else {
          console.log("No products found for BOM ID:", id); // Debug log
        }
      } catch (error) {
        console.error("Error loading BOM data:", error);
        toast.error("Failed to load BOM details");
      } finally {
        setLoading(false);
      }
    }

    // Helper function to determine product type
    function determineProductType(product: any): string {
      // This can be enhanced with more logic based on your data
      if (product.category) return product.category;
      return "Finished Good";
    }

    loadBomData();
  }, [id, navigate]);

  function onAddClick(item_id: string): void {
    if (!bom?.id) return;
    navigate(`/planning/bom/${bom.id}/add-item/${item_id}`);
  }

  function onEdit(): void {
    if (!bom?.id) return;
    navigate(`/planning/bom/edit/${bom.id}`);
  }

  async function onDelete(item_id: string): Promise<void> {
    if (!window.confirm("Are you sure you want to delete this item?")) {
      return;
    }
    
    try {
      await deleteBomProduct(item_id);
      toast.success("Item deleted successfully");

      // Refresh products list
      if (id) {
        const products = await getBomProducts(id);
        if (products) {
          const formattedProducts: BOMItem[] = products.map(
            (product: {
              bom_product_id: any;
              product_name: any;
              item_name: any;
              quantity: any;
              sales_order_item_id: any;
              product_item_id: any;
            }) => ({
              item_id: product.bom_product_id,
              name:
                product.product_name || product.item_name || "Unknown Product",
              type: "Finished Good",
              quantity: product.quantity,
              sales_order_item_id: product.sales_order_item_id,
              product_item_id: product.product_item_id,
            })
          );

          setBomItems(formattedProducts);
        } else {
          setBomItems([]); // Clear items if none are found
        }
      }
    } catch (error) {
      console.error("Failed to delete item:", error);
      toast.error("Failed to delete item");
    }
  }

  const cols = columns(onEdit, onDelete, onAddClick);

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  BOM Information
                </h1>
                <p className="text-gray-600 mt-1">
                  View bill of materials details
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
                  <svg
                    className="w-8 h-8 text-white animate-spin"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                    />
                  </svg>
                </div>
                <p className="text-gray-600">Loading BOM details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Error State ---
  if (!bom) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  BOM Information
                </h1>
                <p className="text-gray-600 mt-1">
                  View bill of materials details
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex justify-center items-center h-64">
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
                <p className="text-red-600 font-medium">BOM not found</p>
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
      {/* Page Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <ClipboardList className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                BOM Information
              </h1>
              <p className="text-gray-600 mt-1">Sales Order: {bom.sales_id}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ClipboardList className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Customer and order details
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
                    Sales Order ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {bom.sales_id}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Sales Order Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {bom.name}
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
                  {bom.customer_name}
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
                  {bom.company_name}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">Date</h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {bom.date}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Item Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Item Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Finished goods for this BOM
                </p>
                
              </div>
            </div>
          </div>
          <div className="p-8">
            <BOMFinishedItemsTable
              columns={cols as any}
              data={bomItems}
              isLoading={false} // Loading is handled by the page spinner
              bomId={bom.id}
            />
          </div>
        </div>
      </div>
    </div>
  );
}