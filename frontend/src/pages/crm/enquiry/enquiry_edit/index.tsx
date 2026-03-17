import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import EnquiryForm from "@/components/forms/crm_enquiry_edit";
import { getEnquiryById, updateEnquiry } from "@/lib/api";
import { Enquiry } from "@/types/crm_enquiry";

export default function EditEnquiry() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 1. Fetch the existing enquiry data
  const { data: enquiryData, isLoading } = useQuery<Enquiry>(
    ["enquiry", id],
    () => getEnquiryById(id!),
    { enabled: !!id }
  );

  // 2. Set up the mutation for updating the enquiry
  const updateMutation = useMutation(
    (formData: Enquiry) => updateEnquiry(id!, formData),
    {
      onSuccess: () => {
        toast.success("Enquiry updated successfully!");
        queryClient.invalidateQueries(["enquiries"]);
        queryClient.invalidateQueries(["enquiry", id]);
        navigate(-1);
      },
      onError: () => {
        toast.error("Failed to update enquiry.");
      },
    }
  );

  // 3. Handle the form submission
  const handleSubmit = (data: Enquiry) => {
    updateMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-8 h-8 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading enquiry details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Edit Enquiry
              </h1>
              <p className="text-gray-600 mt-1">Update enquiry details and information</p>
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Enquiry Information</h2>
                <p className="text-gray-600 text-sm">Update the customer and contact details</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            {enquiryData && (
              <EnquiryForm 
                onSubmit={handleSubmit} 
                defaultValues={enquiryData} 
                isLoading={updateMutation.isLoading}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}