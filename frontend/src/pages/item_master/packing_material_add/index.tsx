import Form from "@/components/forms/packing_materials";
import { createItem } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const PACKING_MATERIAL_TYPE = 7; // item_type for Packing Material

export default function AddPackingMaterial() {
  const navigate = useNavigate();

  const handleSubmit = async (data: any) => {
    try {
      // Map 'name' to 'item_name' and 'category' to 'item_category' for item_master schema
      const payload = {
        ...data,
        item_type: PACKING_MATERIAL_TYPE,
        item_name: data.name,
        item_category: data.category,
      };
      delete payload.name;
      delete payload.category;
      await createItem(payload);
      toast.success("Packing material added successfully");
      navigate("/item-master/packing-material"); // Go to list page to auto-refresh
    } catch (error) {
      toast.error("Failed to add packing material");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Add Packing Material
              </h1>
              <p className="text-gray-600 mt-1">Create a new packing material entry for inventory management</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Material Information</h2>
                <p className="text-gray-600 text-sm">Fill in the details for the new packing material</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <Form
              onSubmit={handleSubmit}
              onCancel={() => navigate(-1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
