// FILE: frontend/src/pages/customers/add/index.tsx

// --- Step 1: Imports ---
// We import the same hooks as before, plus our 'createCustomer' API function.
import { useMutation, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import AddCustomerForm from "@/components/forms/customers";
import { createCustomer } from "@/lib/api";

export default function AddCustomer() {
  // --- Step 2: Setup ---
  // The setup is identical to the list page.
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // --- Step 3: Creating Data with useMutation ---
  // We set up a mutation for the 'create' action.
  const createMutation = useMutation({
    // mutationFn is the API call we want to make. It automatically receives
    // the 'data' object from the handleSubmit function below.
    mutationFn: createCustomer,
    
    // onSuccess runs after the API call succeeds. This is where we provide user feedback
    // and update the application state.
    onSuccess: () => {
      toast.success("Customer created successfully!");
      
      // We invalidate the "customers" query. This tells react-query to refetch the
      // customer list on the main page, so it will be up-to-date when we navigate back.
      queryClient.invalidateQueries("customers");
      
      // Navigate the user back to the main customer list.
      navigate("/customers");
    },
    
    // onError runs if the API call fails.
    onError: (error: any) => {
      console.error("Failed to create customer:", error);
      toast.error(error.response?.data?.message || "Failed to create customer.");
    }
  });

  // --- Step 4: The Submit Handler ---
  // This function is passed to our form. It's now very simple.
  // It receives the validated 'data' from the form and passes it to our mutation.
  type CreateCustomerData = Parameters<typeof createCustomer>[0];

  function handleSubmit(data: any) {
    const firstContact = (data.contacts && data.contacts[0]) || {};
    const payload = {
      name: data.customer_name,
      customer_code: data.customer_code || undefined,
      gst_no: data.gst_no || undefined,
      pan_no: data.pan_no || undefined,
      address: data.address,
      contact_number: firstContact.contact_no || undefined,
      whatsapp_number: data.whatsapp_number || undefined,
      email: firstContact.email || undefined,
      customer_type: data.is_dealer ? "dealer" : "customer",
      contacts: data.contacts || [],
    } as CreateCustomerData;

    createMutation.mutate(payload);
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-.5a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Add Customer
              </h1>
              <p className="text-gray-600 mt-1">Create a new customer entry for your business</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Customer Information</h2>
                <p className="text-gray-600 text-sm">Fill in the contact details and business information</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <AddCustomerForm
              onSubmit={handleSubmit}
              onCancel={() => navigate(-1)}
              isSubmitting={createMutation.isLoading} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
