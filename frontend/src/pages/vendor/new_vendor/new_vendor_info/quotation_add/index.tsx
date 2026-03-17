import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import AddQuotationForm from "@/components/forms/quotation_vendor";
import api from "@/lib/api";

export default function AddQuotation() {
  const navigate = useNavigate();
  // Use useParams to get the vendor's ID from the URL
  const { id: vendorId } = useParams<{ id: string }>();

  /**
   * Handles the form submission by sending the data to the backend API.
   * @param data The data from the quotation form.
   */
  async function handleSubmit(data: any) {
    if (!vendorId) {
      toast.error("Cannot add quotation: Vendor ID is missing.");
      return;
    }

    try {
      // Make the API call to the nested route for creating a quotation
      await api.post(`/vendors/${vendorId}/quotations`, data);
      toast.success("Quotation added successfully!");
      
      // Navigate back to the vendor information page
      navigate(`/vendor/new-vendor/information/${vendorId}`);

    } catch (error) {
      console.error("Failed to add quotation:", error);
      toast.error("Failed to add quotation.");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Add Quotation
              </h1>
              <p className="text-gray-600 mt-1">Create a new quotation entry for vendor pricing</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-orange-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Quotation Information</h2>
                <p className="text-gray-600 text-sm">Fill in the details for the new quotation</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <AddQuotationForm
              onSubmit={handleSubmit}
              onCancel={() => navigate(-1)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}