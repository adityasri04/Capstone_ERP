import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "react-query";
import ServiceWorkorderAddForm, { ServiceWorkorderFormValues } from "@/components/forms/wo_service_add";
import { getServiceById, updateService } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function WorkorderServiceEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Fetch service data
  const { 
    data: service, 
    isLoading, 
    error 
  } = useQuery(
    ['service', id],
    () => getServiceById(id as string),
    {
      enabled: !!id,
      onError: (err: any) => {
        console.error("Error fetching service:", err);
        toast.error(`Failed to fetch service: ${err?.message || 'Unknown error'}`);
      }
    }
  );
  
  // Update service mutation
  const updateMutation = useMutation({
    mutationFn: (data: any) => updateService(id as string, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries(['service', id]);
      queryClient.invalidateQueries(['workorder-services', data.wo_number]);
      toast.success("Service updated successfully! Redirecting...");
      setTimeout(() => navigate(-1), 1500);
    },
    onError: (error: any) => {
      console.error("Error updating service:", error);
      toast.error(`Failed to update service: ${error?.message || 'Unknown error'}`);
      setIsSubmitting(false);
    },
  });

  function handleUpdate(data: ServiceWorkorderFormValues) {
    if (!service) {
      toast.error("Service data is missing");
      return;
    }
    
    setIsSubmitting(true);
    
    // Transform form data to match API expectations
    const serviceData = {
      service_code: data.code,
      service_name: data.name,
      qty: parseFloat(data.quantity),
      unit_price: parseFloat(data.unit_price)
    };
    
    updateMutation.mutate(serviceData);
  }

  function handleCancel() {
    navigate(-1);
  }
  
  // Loading state
  if (isLoading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl">Edit Work Order Service</h1>
        <hr className="my-4" />
        <div className="flex justify-center items-center h-64">
          <div className="flex flex-col items-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-500" />
            <p className="mt-4 text-lg">Loading service data...</p>
          </div>
        </div>
      </div>
    );
  }
  
  // Error state
  if (error || !service) {
    return (
      <div className="p-8">
        <h1 className="text-3xl">Edit Work Order Service</h1>
        <hr className="my-4" />
        <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-600">Failed to load service data. Please try again.</p>
          <button 
            className="mt-4 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            onClick={() => navigate(-1)}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }
  
  // Prepare form values from service data
  const formValues: ServiceWorkorderFormValues = {
    code: service.service_code,
    name: service.service_name,
    quantity: service.qty.toString(),
    unit_price: service.unit_price.toString(),
    total_price: (service.qty * service.unit_price).toString()
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit Work Order Service</h1>
      <hr className="my-4" />
      <div className="mt-8">
        <div className="mb-6">
          <h2 className="text-lg font-medium">Work Order: <span className="text-blue-600">{service.wo_number}</span></h2>
        </div>
        <ServiceWorkorderAddForm
          onSubmit={handleUpdate}
          onCancel={handleCancel}
          defaultValues={formValues}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}