import { useState } from "react";
import ServiceWorkorderAddForm, { ServiceWorkorderFormValues } from "@/components/forms/wo_service_add";
import { useMutation, useQueryClient } from "react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { createService } from "@/lib/api";

export default function WorkorderServiceAdd() {
  const { woNumber } = useParams<{ woNumber: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Create service mutation
  const createMutation = useMutation({
    mutationFn: (data: any) => createService(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['workorder-services', woNumber]);
      toast.success("Service added successfully! Redirecting...");
      setTimeout(() => navigate(-1), 1500);
    },
    onError: (error: any) => {
      console.error("Error creating service:", error);
      toast.error(`Failed to create service: ${error?.message || 'Unknown error'}`);
      setIsSubmitting(false);
    },
  });

  function handleSubmit(data: ServiceWorkorderFormValues) {
    if (!woNumber) {
      toast.error("Work order number is missing");
      return;
    }
    
    setIsSubmitting(true);
    
    // Transform form data to match API expectations
    const serviceData = {
      service_code: data.code,
      service_name: data.name,
      qty: parseFloat(data.quantity),
      unit_price: parseFloat(data.unit_price),
      wo_number: woNumber
    };
    
    createMutation.mutate(serviceData);
  }

  function handleCancel() {
    navigate(-1);
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Work Order Service</h1>
      <hr className="my-4" />
      {!woNumber ? (
        <div className="p-4 mt-6 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600">Work order number is missing. Cannot add service.</p>
          <button 
            className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      ) : (
        <div className="mt-8">
          <div className="mb-6">
            <h2 className="text-lg font-medium">Work Order: <span className="text-blue-600">{woNumber}</span></h2>
          </div>
          <ServiceWorkorderAddForm
            onSubmit={handleSubmit}
            onCancel={handleCancel}
            isSubmitting={isSubmitting}
          />
        </div>
      )}
    </div>
  );
}