import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AddItemsForm from "@/components/forms/items_vendor";
import api from "@/lib/api";

export default function CVAddItems() {
  const navigate = useNavigate();
  // The route for this page must have the vendor ID, e.g., /vendor/current-vendor/:id/add-items
  const { id: vendorId } = useParams<{ id: string }>();

  async function handleSubmit(data: any) {
    if (!vendorId) {
      toast.error("Cannot add item: Vendor ID is missing.");
      return;
    }

    // If the optional date is not provided, remove it from the object
    if (!data.date_of_purchase) {
      delete data.date_of_purchase;
    }

    try {
      await api.post(`/vendors/${vendorId}/items`, data);
      toast.success("Item added to vendor successfully!");
      
      // Navigate back to the vendor information page
      // Ensure this path matches your router configuration
      navigate(`/vendor/current-vendor/information/${vendorId}`);

    } catch (error: any) {
      console.error("Failed to add item:", error);
      // Display specific error message from backend if available
      const errorMessage = error.response?.data?.message || "Failed to add item.";
      toast.error(errorMessage);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Add Item to Vendor
              </h1>
              <p className="text-gray-600 mt-1">Create a new item entry for the vendor's product catalog</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Item Information</h2>
                <p className="text-gray-600 text-sm">Fill in the details for the new vendor item</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <AddItemsForm
              onSubmit={handleSubmit}
              onCancel={() => navigate(-1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}