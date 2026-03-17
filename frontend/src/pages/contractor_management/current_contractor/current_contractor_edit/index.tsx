import { useQuery, useMutation, useQueryClient } from "react-query";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import ContractorForm from "@/components/forms/contractor_registration";
import { getContractorById, updateContractor } from "@/lib/api";
import { useEffect, useState } from "react";
import { Contractor } from "@/types/contractor";

export default function EditCurrentContractor() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [sanitizedData, setSanitizedData] = useState<Contractor | null>(null);

  // --- Step 1: Fetch Existing Data ---
  // Fetches the specific contractor's data to pre-fill the form.
  const { data: contractorData, isLoading: isFetching } = useQuery(
    ['contractors', id],
    () => getContractorById(id!),
    {
      enabled: !!id,
    }
  );

  // --- Step 2: Sanitize Data ---
  // This useEffect runs after the data is fetched to prevent the
  // "uncontrolled to controlled" input warning by converting null values.
  useEffect(() => {
    if (contractorData) {
      const dataToSanitize = { ...contractorData };
      Object.keys(dataToSanitize).forEach(key => {
        if ((dataToSanitize as any)[key] === null) {
          (dataToSanitize as any)[key] = "";
        }
      });
      setSanitizedData(dataToSanitize);
    }
  }, [contractorData]);

  // --- Step 3: Setup the Update Mutation ---
  const updateMutation = useMutation({
    mutationFn: updateContractor,
    onSuccess: () => {
      toast.success("Contractor updated successfully!");
      // Invalidate queries to ensure all views have the latest data.
      queryClient.invalidateQueries(["contractors", "current"]);
      queryClient.invalidateQueries(['contractors', id]);
      navigate(`/contractor-management/current-contractor/information/${id}`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || "Failed to update contractor.");
    }
  });

  // --- Step 4: The Submit Handler ---
  function handleSubmit(formData: any) {
    if (!id) return;
    updateMutation.mutate({ id, data: formData });
  }

  // --- Step 5: Render Logic ---
  if (isFetching) {
    return <div className="p-8">Loading contractor data...</div>;
  }

  if (!sanitizedData) {
    return <div className="p-8">Preparing form...</div>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit Contractor</h1>
      <hr className="my-4" />
      <div className="mt-8">
        <ContractorForm
          onSubmit={handleSubmit}
          defaultValues={sanitizedData}
          onCancel={() => navigate(-1)}
          isSubmitting={updateMutation.isLoading}
        />
      </div>
    </div>
  );
}
