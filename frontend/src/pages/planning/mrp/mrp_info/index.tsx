import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { MRPInfoTable } from "@/components/tables/mrpInfoTable";
import { getBomProductsForMrp } from "@/lib/api";
import { toast } from "sonner";

interface BomProduct {
  bom_product_id: string;
  product_item_id: number;
  product_quantity: number;
  bom_id: string;
  product_name: string;
  product_description: string;
  item_name: string;
  item_code: string;
  components_count: number;
  allocated_components: number;
  partially_allocated_components: number;
  pending_components: number;
}

export default function mrpInfoPage() {
    const navigate = useNavigate();
    const { id: bomId } = useParams<{ id: string }>();
    const [data, setData] = useState<BomProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [, setError] = useState<string | null>(null);

    const cols = columns(onEdit, onDelete);

    useEffect(() => {
        if (bomId) {
            fetchBomProducts();
        }
    }, [bomId]);

    async function fetchBomProducts() {
        if (!bomId) return;
        
        try {
            setLoading(true);
            setError(null);
            const products = await getBomProductsForMrp(bomId);
            setData(products);
        } catch (err: any) {
            setError(err.message || "Failed to fetch BOM products");
            toast.error("Failed to fetch BOM products");
        } finally {
            setLoading(false);
        }
    }

    function onEdit(bomProductId: string): void {
        console.log("MRP Info - onEdit called with bomProductId:", bomProductId);
        console.log("MRP Info - available data:", data);
        
        // Find the product item ID for this BOM product
        const product = data.find(p => p.bom_product_id === bomProductId);
        console.log("MRP Info - found product:", product);
        
        if (product && product.product_item_id) {
            console.log("MRP Info - navigating to:", `/planning/mrp/information/${bomId}/batch-allocation/${product.product_item_id}`);
            navigate(`/planning/mrp/information/${bomId}/batch-allocation/${product.product_item_id}`);
        } else {
            console.error("MRP Info - product not found or missing product_item_id:", product);
        }
    }

    function onDelete(id: string): void {
        // Implement delete functionality if needed
        console.log("Delete product:", id);
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm rounded-t-2xl px-8 py-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-700 mb-2">MRP Allocation</h1>
                        <p className="text-gray-600">BOM ID: {bomId}</p>
                    </div>
                    <button 
                        onClick={() => navigate(-1)}
                        className="px-6 py-3 bg-blue-600 text-white hover:bg-blue-700 rounded-lg font-semibold transition-all"
                    >
                        Back
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="bg-white rounded-b-2xl shadow-xl border border-gray-100 p-8">
                <div className="mb-6">
                    <h2 className="text-2xl font-bold text-gray-700 mb-4 pb-2 border-b-2 border-gray-200">
                        Product Allocation Details
                    </h2>
                </div>
                <MRPInfoTable
                    columns={cols}
                    data={data}
                    isLoading={loading}
                />
            </div>
        </div>
    )
}



