import { useMutation, useQueryClient } from "react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import ContractorHistoryForm from "@/components/forms/contractor_history";
import { addContractorHistory } from "@/lib/api";

export default function AddContractorHistory() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // The route for this page must include the contractor's ID
  const { id: contractorId } = useParams<{ id: string }>();

  // Setup the mutation for adding a history record
  const addHistoryMutation = useMutation({
    mutationFn: addContractorHistory,
    onSuccess: () => {
      toast.success("History record added successfully!");
      // Invalidate the query for the contractor's details to refresh the history table
      queryClient.invalidateQueries(["contractorDetails", contractorId]);
      navigate(`/contractor-management/current-contractor/information/${contractorId}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to add history record.");
    },
  });

  // The handleSubmit function calls the mutation with the contractorId and form data
  function handleSubmit(data: any) {
    if (!contractorId) {
        toast.error("Contractor ID is missing.");
        return;
    }
    addHistoryMutation.mutate({ contractorId, data });
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Contractor History</h1>
      <hr className="my-4" />
      <div className="mt-8">
        <ContractorHistoryForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          isSubmitting={addHistoryMutation.isLoading}
        />
      </div>
    </div>
  );
}
