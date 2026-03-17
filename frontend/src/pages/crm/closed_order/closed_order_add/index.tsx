import { BaseSyntheticEvent, useState } from "react";
import CRMAddClosedOrderForm from "@/components/forms/crm_closedorder";
import { createSalesOrder } from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft, CheckCircle } from "lucide-react";

export default function CRMAddClosedOrder() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(
    data: any,
    _event?: BaseSyntheticEvent<object, any, any> | undefined,
  ) {
    try {
      setIsSubmitting(true);
      await createSalesOrder({ ...data, status: 'closed' });
      toast.success("Closed order added successfully");
      navigate("/crm/closed-order");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add closed order");
    } finally {
      setIsSubmitting(false);
    }
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate("/crm/closed-order")}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Add New Closed Order</h1>
              <p className="text-gray-600 mt-1">Create a new closed sales order</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="p-8">
              <CRMAddClosedOrderForm 
                onSubmit={handleSubmit} 
                isLoading={isSubmitting}
                submitText="Create Closed Order"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}