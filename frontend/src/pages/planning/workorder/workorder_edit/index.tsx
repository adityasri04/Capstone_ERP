import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "react-query";
import WorkorderAddForm from "@/components/forms/planning_workorder_add";
import { getWorkorderById, updateWorkorder, getWorkorderContractors } from "@/lib/api";
import { Loader2 } from "lucide-react";

export default function EditWorkorder() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  // Fetch work order data
  const { 
    data: workorder, 
    isLoading: isLoadingWorkorder,
    error: workorderError 
  } = useQuery(
    ['workorder', id], 
    () => getWorkorderById(id as string),
    {
      enabled: !!id,
      onError: (err: any) => {
        console.error("Error fetching workorder:", err);
        toast.error(`Failed to fetch workorder: ${err?.message || 'Unknown error'}`);
      }
    }
  );
  
  // Fetch all contractors for reference
  const { 
    isLoading: isLoadingContractors
  } = useQuery(
    'workorderContractors', 
    getWorkorderContractors,
    {
      onError: (err: any) => {
        console.error("Error fetching contractors:", err);
      }
    }
  );

  // Create update mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => updateWorkorder(id as string, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workorder', id]);
      queryClient.invalidateQueries('work-orders');
      toast.success("Work order updated successfully! Redirecting...");
      setTimeout(() => navigate("/planning/workorder"), 1500);
    },
    onError: (error: any) => {
      console.error("Error updating workorder:", error);
      if (error.response?.data?.message) {
        toast.error(`Failed to update workorder: ${error.response.data.message}`);
      } else if (error.message) {
        toast.error(`Failed to update workorder: ${error.message}`);
      } else {
        toast.error("Failed to update workorder. Please try again.");
      }
    },
  });

  function handleSubmit(data: any) {
    // Transform the form data to match the backend API structure
    const workorderData = {
      contractor_id: data.contractorId,
      contractor_name: data.contractorName,
      address: data.address || null,
      email: data.email || null,
      gstin: data.gstin || null,
      wo_date: data.woDate,
      sales_order_number: data.salesOrderNumber || null,
      price_basis: data.priceBasis || null,
      start_date: data.startDate || null,
      end_date: data.endDate || null,
      plan_id: data.planId || null,
      delivery_schedule: data.deliverySchedule || null,
      payment_terms: data.paymentTerms || null,
      transportation: data.transportation || null,
      status: data.status || 'Open',
      shipping_name: data.shippingName || null,
      shipping_address: data.shippingAddress || null,
      shipping_contact_no: data.shippingContactNo || null,
      shipping_email: data.shippingEmail || null,
      gst: data.gst || 0
    };

    console.log("Updating workorder data:", workorderData);
    updateMutation.mutate(workorderData);
  }

  function handleCancel() {
    navigate("/planning/workorder");
  }

  // Show loading state
  if (isLoadingWorkorder || isLoadingContractors) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-700">Edit Workorder</h1>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
            <div className="flex justify-center items-center h-64">
              <div className="flex flex-col items-center">
                <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
                <p className="mt-4 text-lg text-gray-600">Loading work order data...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (workorderError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-700">Edit Workorder</h1>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
            <div className="p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-600">Failed to load work order data. Please try again.</p>
              <button 
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                onClick={() => navigate("/planning/workorder")}
              >
                Return to Work Orders
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // If workorder data is loaded, prepare the form default values
  const defaultValues = workorder ? {
    contractorId: workorder.contractor_id?.toString(),
    contractorName: workorder.contractor_name,
    woNumber: workorder.wo_number,
    address: workorder.address || "",
    email: workorder.email || "",
    gstin: workorder.gstin || "",
    gst: workorder.gst || 0,
    woDate: workorder.wo_date ? new Date(workorder.wo_date).toISOString().split('T')[0] : "",
    salesOrderNumber: workorder.sales_order_number || "",
    priceBasis: workorder.price_basis || "",
    startDate: workorder.start_date ? new Date(workorder.start_date).toISOString().split('T')[0] : "",
    endDate: workorder.end_date ? new Date(workorder.end_date).toISOString().split('T')[0] : "",
    planId: workorder.plan_id?.toString() || "",
    deliverySchedule: workorder.delivery_schedule || "",
    paymentTerms: workorder.payment_terms || "",
    transportation: workorder.transportation || "",
    status: workorder.status || "Open",
    shippingName: workorder.shipping_name || "",
    shippingAddress: workorder.shipping_address || "",
    shippingContactNo: workorder.shipping_contact_no || "",
    shippingEmail: workorder.shipping_email || ""
  } : {};

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-700">Edit Workorder</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
          <WorkorderAddForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={updateMutation.isLoading}
            defaultValues={defaultValues}
            isEditMode={true}
          />
        </div>
      </div>
    </div>
  );
}