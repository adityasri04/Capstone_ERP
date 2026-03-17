import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { InternalConsumablesTable } from "@/components/tables/internalConsumablesTable";
import type { InternalConsumables } from "@/types/internal_consumables";
import { useEffect, useState } from "react";
import { getItems, getItemDependencies, deleteItem } from "@/lib/api";

export default function InternalConsumables() {
  const navigate = useNavigate();
  const [data, setData] = useState<InternalConsumables[]>([]);

  const fetchData = async () => {
    try {
      // Fetch from item_master with item_type: 3
      const goods = await getItems({ item_type: 3 });
      console.log("Internal Consumables - Fetched data:", goods);
      console.log("Internal Consumables - Sample item:", goods[0]);
      setData(goods);
    } catch (e) {
      console.error("Error fetching Internal Consumables:", e);
      // handle error, optionally show toast
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const onEdit = (row: InternalConsumables) => navigate(`edit/${row.id}`);
  const onDelete = async (row: InternalConsumables) => {
    try {
      const id = row.id;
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
              <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4-8-4m16 0v10l-8 4-8-4V7" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Internal Consumables Management
                </h1>
                <p className="text-gray-600 mt-1">Internal usage consumable materials tracking</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4-8-4m16 0v10l-8 4-8-4V7" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-purple-700">Total Items</div>
                    <div className="text-xl font-bold text-purple-900">{data.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-indigo-700">Categories</div>
                    <div className="text-xl font-bold text-indigo-900">
                      {new Set(data.map(item => item.item_category || 'Unknown')).size}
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
            <InternalConsumablesTable
              columns={cols}
              data={data}
              addText="Add New Internal Consumable"
              onAddItem={() => navigate("add")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
