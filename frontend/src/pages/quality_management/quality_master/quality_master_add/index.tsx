import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AddQualityMasterForm from "@/components/forms/quality_master_add";
import { useMutation } from "react-query";
import { createQualityMaster } from "@/lib/api";
import { toast } from "sonner";

export default function AddQualityMaster() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Create quality master mutation
  const createMutation = useMutation({
    mutationFn: createQualityMaster,
    onSuccess: () => {
      toast.success("Quality master created successfully");
      navigate("/quality-management/quality-master");
    },
    onError: (error: any) => {
      console.error("Error creating quality master:", error);
      toast.error(`Failed to create quality master: ${error?.message || 'Unknown error'}`);
      setIsSubmitting(false);
    }
  });

  function handleSubmit(data: any) {
    setIsSubmitting(true);

    // Transform form data to match the API expectations
    const qualityData = {
      item_master_id: data.selectedItem.item_id,
      parameters: data.parameters.map((param: any) => ({
        parameter: param.name,
        value: param.value
      }))
    };

    createMutation.mutate(qualityData);
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Quality</h1>
      <hr className="my-4" />
      <div className="mt-8">
        <AddQualityMasterForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}