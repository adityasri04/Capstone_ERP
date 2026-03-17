import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { toast } from "sonner";
import CRMAddSalesOrderForm, {
  SalesOrderFormData,
} from "@/components/forms/crm_salesorder_add"; // Import the form and its data type
import { getSalesOrderById, updateSalesOrder } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton"; // Import Skeleton for loading

export default function CRMSalesOrderEdit() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // 1. Fetch data using useQuery (like enquiry_edit/index.tsx)
  const { data: salesOrderData, isLoading: isLoadingData } = useQuery(
    ["salesOrder", id],
    async () => {
      if (!id) return null;
      const row = await getSalesOrderById(id);

      // Format dates and data for the form's default values
      const { dealer_name, end_customer_name, ...rest } = row;
      return {
        ...rest,
        proposed_delivery_date: rest.proposed_delivery_date
          ? new Date(rest.proposed_delivery_date).toISOString().slice(0, 10)
          : "",
        date: rest.date ? new Date(rest.date).toISOString().slice(0, 10) : "",
        gst: rest.gst || "", // Ensure it's a string for the form
      };
    },
    { enabled: !!id },
  );

  // 2. Setup mutation (like enquiry_edit/index.tsx)
  const updateMutation = useMutation(
    (formData: SalesOrderFormData) => updateSalesOrder(id!, formData),
    {
      onSuccess: () => {
        toast.success("Sales Order updated successfully!");
        queryClient.invalidateQueries(["salesOrder", id]);
        queryClient.invalidateQueries(["salesOrders"]); // For the main list page
        navigate("/crm/sales-order");
      },
      onError: (err: any) => {
        toast.error(err?.response?.data?.message || "Update failed");
      },
    },
  );

  // 3. Handle submission
  const handleSubmit = (data: SalesOrderFormData) => {
    updateMutation.mutate(data);
  };

  // 4. Loading skeleton (matches theme from enquiry_edit/index.tsx)
  if (isLoadingData) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold">Edit Sales Order</h1>
        <hr className="my-6" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Page title and separator */}
      <h1 className="text-3xl font-bold">Edit Sales Order</h1>
      <hr className="my-6" />

      {/* Render form with fetched data */}
      {salesOrderData && (
        <CRMAddSalesOrderForm
          onSubmit={handleSubmit}
          defaultValues={salesOrderData}
          isLoading={updateMutation.isLoading}
          submitText="Save Changes" // Pass specific text for the edit button
          readOnlyExcept="gst"
        />
      )}
    </div>
  );
}