import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "react-query";
import WorkorderAddForm from "@/components/forms/planning_workorder_add";
import { createWorkorder } from "@/lib/api";

export default function AddWorkorder() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Create work order mutation
  const createMutation = useMutation({
    mutationFn: createWorkorder,
    onSuccess: () => {
      queryClient.invalidateQueries("work-orders");
      queryClient.invalidateQueries("workorderContractors");
      queryClient.invalidateQueries("availableWorkorderNumbers");
      toast.success("Work order created successfully! Redirecting...");
      // Auto-refresh: Navigate back to work orders list after 1.5 seconds
      setTimeout(() => {
        navigate("/planning/workorder");
      }, 1500);
    },
    onError: (error: any) => {
      console.error("Error creating workorder:", error);
      if (error.response?.data?.message) {
        toast.error(`Failed to create workorder: ${error.response.data.message}`);
      } else if (error.message) {
        toast.error(`Failed to create workorder: ${error.message}`);
      } else {
        toast.error("Failed to create workorder. Please try again.");
      }
    },
  });

  async function handleSubmit(data: any) {
  // Transform the form data to match the backend API structure
  const workorderData = {
    contractor_id: data.contractorId.toString(), // Ensure it's a string
    contractor_name: data.contractorName,
    address: data.address || null,
    email: data.email || null,
    gstin: data.gstin || null,
    wo_number: data.woNumber,
    wo_date: data.woDate.split("T")[0], // Extract only the date part
    sales_order_number: data.salesOrderNumber || null,
    price_basis: data.priceBasis || null,
    start_date: data.startDate ? data.startDate.split("T")[0] : null, // Extract only the date part
    end_date: data.endDate ? data.endDate.split("T")[0] : null, // Extract only the date part
    plan_id: data.planId || null,
    delivery_schedule: data.deliverySchedule || null,
    payment_terms: data.paymentTerms || null,
    transportation: data.transportation || null,
    shipping_name: data.shippingName || null,
    shipping_address: data.shippingAddress || null,
    shipping_contact_no: data.shippingContactNo || null,
    shipping_email: data.shippingEmail || null,
    gst: Number(data.gst) || 0
  };

  console.log("Submitting workorder data:", workorderData);
  createMutation.mutate(workorderData);
}

  function handleCancel() {
    navigate("/planning/workorder");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Work Order</h1>
      <hr className="my-4" />
      <div className="mt-8">
        <WorkorderAddForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={createMutation.isLoading}
        />
      </div>
    </div>
  );
}