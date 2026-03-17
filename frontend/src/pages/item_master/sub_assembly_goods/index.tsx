import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { SubAssemblyGoodsTable } from "@/components/tables/subAssemblyGoodsTable";
import type { SubAssemblyGoods } from "@/types/sub_assembly_goods";
import { useEffect, useState } from "react";
import { getItems, getItemDependencies, deleteItem } from "@/lib/api";
import { useLocation } from "react-router-dom";

export default function SubAssemblyGoods() {
  const navigate = useNavigate();
  const [data, setData] = useState<SubAssemblyGoods[]>([]);
  const location = useLocation();

  const fetchData = async () => {
    try {
      const goods = await getItems({ item_type: 4 }); // Sub Assembly Goods
      // Map item_id to id for table navigation
      const mappedGoods = goods.map((item: any) => ({
        ...item,
        id: item.id ?? item.item_id,
      }));
      console.log("API data for Sub Assembly Goods:", goods);
      setData(mappedGoods);
    } catch (e) {
      // handle error, optionally show toast
      console.error("Error fetching Sub Assembly Goods:", e);
    }
  };

  useEffect(() => {
    fetchData();
  }, [location]); // Refetch on location change

  const onEdit = (row: SubAssemblyGoods) => navigate(`edit/${row.id ?? row.item_id}`);

  const onDelete = async (row: SubAssemblyGoods) => {
    const id = String(row.id ?? row.item_id);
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
      fetchData();
    } catch (error) {
      // Optionally toast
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
              <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Sub Assembly Goods Management
                </h1>
                <p className="text-gray-600 mt-1">Component sub-assembly inventory tracking</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-orange-700">Total Items</div>
                    <div className="text-xl font-bold text-orange-900">{data.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-red-50 border border-red-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-red-700">Categories</div>
                    <div className="text-xl font-bold text-red-900">
                      {new Set(data.map(item => (item as any).item_category ?? 'Unknown')).size}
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
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <SubAssemblyGoodsTable
              columns={cols}
              data={data}
              addText="Add New Sub Assembly Good"
              onAddItem={() => navigate("add")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}