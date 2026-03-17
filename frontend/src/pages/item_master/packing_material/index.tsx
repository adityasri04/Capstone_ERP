import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { PackingMaterialTable } from "@/components/tables/packingMaterialTable";
import type { PackingMaterial } from "../../../types/paking_material";
import { useEffect, useState } from "react";
import { getItems, getItemDependencies, deleteItem } from "@/lib/api";
import { toast } from "sonner";

const PACKING_MATERIAL_TYPE = 7; // item_type for Packing Material

export default function PACKINGMaterial() {
  const navigate = useNavigate();
  const [data, setData] = useState<PackingMaterial[]>([]);
  const [error, setError] = useState("");

  const fetchData = async () => {
    setError("");
    try {
      const materials = await getItems({ item_type: PACKING_MATERIAL_TYPE });
      // Ensure id and name fields are present for table compatibility
      setData(materials.map((m: any) => ({
        ...m,
        id: m.item_id,
        name: m.item_name, // Map for table and downstream
        category: m.item_category, // Map for table and downstream
      })));
    } catch (e) {
      setError("Failed to load packing materials");
      setData([]);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onEdit = (id: string) => navigate(`edit/${id}`);
  const onDelete = async (id: string) => {
    try {
      const deps = await getItemDependencies(id);
      if (deps?.dependencyCount > 0) {
        const confirmCascade = window.confirm(`This item has ${deps.dependencyCount} related inventory records. Deleting will also remove those. Continue?`);
        if (!confirmCascade) return;
        await deleteItem(id, true);
      } else {
        const confirmDelete = window.confirm("Are you sure you want to delete this item?");
        if (!confirmDelete) return;
        await deleteItem(id, false);
      }
      toast.success("Packing material deleted successfully");
      fetchData();
    } catch (error) {
      toast.error("Failed to delete packing material");
    }
  };
  const cols = columns(onEdit, onDelete);
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-amber-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Packing Material Management
                </h1>
                <p className="text-gray-600 mt-1">Packaging inventory tracking and material oversight</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-amber-50 border border-amber-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-amber-700">Total Items</div>
                    <div className="text-xl font-bold text-amber-900">{data.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-orange-700">Categories</div>
                    <div className="text-xl font-bold text-orange-900">
                      {new Set(data.map(item => item.item_type)).size}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <PackingMaterialTable
              columns={cols}
              data={data}
              addText="Add New Material"
              onAddItem={() => navigate("/item-master/packing-material/add")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
