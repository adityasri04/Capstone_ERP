import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LabelItem from "@/components/labelItem";
import { BOM } from "@/types/planning_bom";
import { toast } from "sonner";
import Spinner from "@/components/spinner";
import { Button } from "@/components/ui/button";
import { Pencil, ChevronLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import {
  getBomById,
  getBomProductById,
  getBomProductItemsByProductId,
  getBomItemParametersByItemId,
} from "@/lib/api";

// Define the structure for parameter values
interface ParameterValue {
  parameter: string;
  value: string;
}

// Define the structure for raw materials with parameters
interface MaterialWithParameters {
  id: string;
  name: string;
  quantity: number;
  parameters: ParameterValue[];
}

export default function BomItemInfo() {
  const navigate = useNavigate();
  const { bomId, productId } = useParams<{ bomId: string; productId: string }>();

  // State for the page
  const [bom, setBom] = useState<BOM | null>(null);
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [materials, setMaterials] = useState<MaterialWithParameters[]>([]);

  // Load data on component mount
  useEffect(() => {
    async function loadData() {
      if (!bomId || !productId) return;

      setLoading(true);
      try {
        console.log("Loading data for BOM:", bomId, "Product:", productId);

        // 1. Fetch BOM data
        const bomData = await getBomById(bomId);
        console.log("BOM data:", bomData);

        if (!bomData) {
          toast.error("BOM not found");
          navigate("/planning/bom");
          return;
        }

        // Format BOM data
        const formattedBom: BOM = {
          id: bomData.bom_id,
          sales_id: bomData.sales_order_id.toString(),
          customer_name: bomData.customer_name || "",
          company_name: bomData.company_name || "",
          date: bomData.so_date ? new Date(bomData.so_date).toLocaleDateString() : "",
          name: bomData.customer_name || "",
          bom_id: ""
        };
        setBom(formattedBom);

        // 2. Fetch product data
        const productData = await getBomProductById(productId);
        console.log("Product data:", productData);

        if (!productData) {
          toast.error("Product not found");
          navigate(`/planning/bom/info/${bomId}`);
          return;
        }
        setProduct(productData);

        // 3. Fetch materials with parameters
        await fetchMaterials(productData.product_item_id);
      } catch (error) {
        console.error("Error loading data:", error);
        toast.error("Failed to load data");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [bomId, productId, navigate]);

  // Fetch materials with their parameters
  async function fetchMaterials(productItemId: number) {
    try {
      console.log("Fetching materials for product item ID:", productItemId);

      // Get raw materials for this product
      const items = await getBomProductItemsByProductId(productItemId);
      console.log("Raw materials:", items);

      // For each material, fetch its parameters
      const materialsWithParams: MaterialWithParameters[] = await Promise.all(
        items.map(async (item: any) => {
          const parameters = await getBomItemParametersByItemId(item.id);
          console.log(`Parameters for item ${item.id}:`, parameters);

          return {
            id: item.id.toString(),
            name: item.name || item.raw_material_name || "Unknown Material",
            quantity: item.quantitly_in_product,
            parameters: parameters.map((p: any) => ({
              parameter: p.param_name,
              value: p.param_value,
            })),
          };
        }),
      );

      console.log("Materials with parameters:", materialsWithParams);
      setMaterials(materialsWithParams);
    } catch (error) {
      console.error("Error fetching materials:", error);
      toast.error("Failed to load materials");
    }
  }

  // Navigate to edit page
  const handleEdit = () => {
    if (!bomId || !productId) return;
    navigate(`/planning/bom/info/${bomId}/product/${productId}/edit`);
  };

  // Save BOM dialog state
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [saveBomName, setsaveBomName] = useState("");

  function openSaveDialog() {
    setsaveBomName("");
    setSaveDialogOpen(true);
  }

  function handleSaveBom() {
    if (!saveBomName || saveBomName.trim() === "") {
      toast.error("Please enter BOM Name");
      return;
    }
    // For now just show a toast and close the dialog (frontend-only dummy)
    toast.success(`BOM saved with Name: ${saveBomName}`);
    setSaveDialogOpen(false);
  }

  // Show loading spinner while data is being fetched
  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <Spinner />
      </div>
    );
  }

  // Show error if data is missing
  if (!bom || !product) {
    return (
      <div className="p-8">
        <h1 className="text-2xl">Data not available</h1>
        <Button onClick={() => navigate(-1)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Item BOM Information</h1>
          <p className="text-gray-500 mt-1">
            {product.product_name || product.item_name || "Unknown Product"}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
            className="flex gap-x-2 items-center"
          >
            <ChevronLeft className="w-4" /> Back
          </Button>
          <Button
            onClick={handleEdit}
            className="bg-blue-600 text-white py-2 px-4 hover:bg-blue-700 rounded-sm flex gap-x-2 items-center"
          >
            Edit <Pencil className="w-5" />
          </Button>

          {/* Save BOM button opens a dialog to enter BOM id */}
          <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-green-600 text-white py-2 px-4 hover:bg-green-700 rounded-sm flex gap-x-2 items-center">
                Save BOM
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Save BOM</DialogTitle>
                <DialogDescription>Enter BOM Name to save this BOM</DialogDescription>
              </DialogHeader>

              <div className="mt-4">
                <Input placeholder="Enter BOM Name" value={saveBomName} onChange={(e) => setsaveBomName(e.target.value)} />
              </div>

              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button onClick={handleSaveBom} className="bg-green-600 text-white hover:bg-green-700">Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* General Information */}
      <div>
        <h2 className="text-xl font-medium py-3 pt-2">General</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <LabelItem label="Sales Order ID">{bom.sales_id}</LabelItem>
          <LabelItem label="Item Name">
            {product.product_name || product.item_name || "Unknown Product"}
          </LabelItem>
          <LabelItem label="Customer Name">{bom.customer_name}</LabelItem>
          <LabelItem label="Company Name">{bom.company_name}</LabelItem>
          <LabelItem label="Date">{bom.date}</LabelItem>
          <LabelItem label="Quantity">{product.quantity}</LabelItem>
        </div>
      </div>

      {/* Raw Materials Section */}
      <div>
        <h2 className="text-xl font-medium py-3 pt-2">Raw Materials</h2>
        {materials.length === 0 ? (
          <div className="p-4 text-gray-500 text-center border rounded-md bg-gray-50">
            No raw materials added for this product.
          </div>
        ) : (
          <div className="space-y-4">
            {materials.map((material) => (
              <div key={material.id} className="border rounded-md overflow-hidden">
                <div className="bg-gray-50 p-4 flex justify-between items-center">
                  <h3 className="font-medium">{material.name}</h3>
                  <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">Quantity: {material.quantity}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
