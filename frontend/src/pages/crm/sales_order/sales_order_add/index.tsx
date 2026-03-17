import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import CRMAddSalesOrderForm, {
  SalesOrderFormData,
} from "@/components/forms/crm_salesorder_add"; // Import form and type
import { createSalesOrder } from "@/lib/api";

export default function CRMAddSalesOrder() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Standard useMutation setup, like in enquiry_add/index.tsx
  const { mutate, isLoading } = useMutation({
    mutationFn: createSalesOrder,
    onSuccess: () => {
      toast.success("Sales order created successfully!");
      queryClient.invalidateQueries(["salesOrders"]); // Refresh the main list
      navigate("/crm/sales-order");
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to create sales order.");
    },
  });

  // Handle submit now just calls mutate
  const handleSubmit = (data: SalesOrderFormData) => {
    mutate(data);
  };

  return (
    // Standard page padding
    <div className="p-8">
      {/* Standard page title */}
      <h1 className="text-3xl font-bold">Add New Sales Order</h1>
      {/* Standard separator */}
      <hr className="my-6" />
      
      {/* Pass isLoading state to the form */}
      <CRMAddSalesOrderForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitText="Submit Sales Order"
      />
    </div>
  );
}