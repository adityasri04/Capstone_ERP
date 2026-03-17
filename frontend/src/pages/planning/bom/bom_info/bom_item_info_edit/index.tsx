import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import BomItemEditForm from "@/components/forms/planning_bom_item_edit";
import {
  getBomById,
  getBomProductById,
  getBomProductItemsByProductId,
  getBomItemParametersByItemId,
  saveBomProductItemWithParameters,
} from "@/lib/api";
import Spinner from "@/components/spinner";

interface ParameterValue {
  parameter: string;
  value: string;
}

interface MaterialWithParameters {
  id: string;
  name: string;
  quantity: number;
  parameters: ParameterValue[];
}

export default function EditBomItem() {
  const { bomId, productId } = useParams<{ bomId: string; productId: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [product, setProduct] = useState<any>(null);
  const [formData, setFormData] = useState<{ materials: MaterialWithParameters[] } | null>(null);

  // Load initial data
  useEffect(() => {
    async function loadData() {
      if (!bomId || !productId) return;

      setLoading(true);
      try {
        console.log("Loading data for BOM:", bomId, "Product:", productId);

        // Fetch BOM data
        const bomData = await getBomById(bomId);
        if (!bomData) {
          toast.error("BOM not found");
          navigate("/planning/bom");
          return;
        }

        // Fetch product data
        const productData = await getBomProductById(productId);
        console.log("Product data:", productData);

        if (!productData) {
          toast.error("Product not found");
          navigate(`/planning/bom/info/${bomId}`);
          return;
        }
        setProduct(productData);

        // Fetch materials with their parameters
        const materials = await fetchMaterials(productData.product_item_id);
        setFormData({ materials });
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
  async function fetchMaterials(productItemId: number): Promise<MaterialWithParameters[]> {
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
              param_id: p.param_id, // Make sure to include the param_id
              parameter: p.param_name,
              value: p.param_value,
            })),
          };
        }),
      );

      console.log("Materials with parameters:", materialsWithParams);
      return materialsWithParams;
    } catch (error) {
      console.error("Error fetching materials:", error);
      toast.error("Failed to load materials");
      return [];
    }
  }

  // Handle form submission
  const handleSubmit = async (data: any) => {
    console.log("Form submitted with data:", data);

    if (!product) {
      toast.error("Product information is missing");
      return;
    }

    try {
      setLoading(true);

      // Process each material
      for (const material of data.materials) {
        // Format the data for the API - convert parameter names to match database
        const materialData = {
          id: material.id ? parseInt(material.id, 10) : undefined,
          name: material.name,
          quantitly_in_product: material.quantity,
          item_master_id: parseInt(product.product_item_id, 10),
          rm_pm_item_id: null, // This would need to be set if we're using real RM IDs
          allocated_status: "Pending",
          parameters: material.parameters.map((p: any) => ({
            param_id: p.param_id, // Include the param_id for existing parameters
            param_name: p.parameter,
            param_value: p.value,
          })),
        };

        // Save the material with its parameters
        await saveBomProductItemWithParameters(materialData);
      }

      toast.success("BOM item updated successfully");
      navigate(`/planning/bom/info/${bomId}/product/${productId}`);
    } catch (error) {
      console.error("Error saving BOM item:", error);
      toast.error("Failed to save BOM item");
    } finally {
      setLoading(false);
    }
  };

  // Handle cancel button click
  const handleCancel = () => {
    navigate(`/planning/bom/info/${bomId}/product/${productId}`);
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center h-full">
        <Spinner />
      </div>
    );
  }

  if (!product || !formData) {
    return (
      <div className="p-8">
        <h1 className="text-2xl">Data not available</h1>
        <button
          onClick={() => navigate(-1)}
          className="mt-4 px-4 py-2 bg-blue-600 text-white rounded"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Edit BOM Item</h1>
      <BomItemEditForm
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        defaultValues={formData}
        productName={product.product_name || product.item_name || "Unknown Product"}
      />
    </div>
  );
}
