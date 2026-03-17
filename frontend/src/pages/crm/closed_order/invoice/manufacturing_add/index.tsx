import { BaseSyntheticEvent, useState } from "react";
import ManufacturingInvoiceForm from "@/components/forms/crm_manufacturingInvoice";
import { useNavigate, useParams } from "react-router-dom";
import { createInvoice } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Factory } from "lucide-react";

export default function CRMManufacturingInvoice() {
  const navigate = useNavigate();
  const { id: closedOrderId } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(
    data: any,
    _event?: BaseSyntheticEvent<object, any, any> | undefined,
  ) {
    try {
      setIsSubmitting(true);
      
      // Prepare the invoice data
      const invoiceData = {
        ...data,
        invoice_type: "manufacturing",
        sales_closed_order_id: closedOrderId ? parseInt(closedOrderId) : undefined,
      };

      await createInvoice(invoiceData);
      toast.success("Manufacturing invoice created successfully");
      
      // Navigate back to the invoice list
      if (closedOrderId) {
        navigate(`/crm/closed-order/information/${closedOrderId}/invoice`);
      } else {
        navigate("/crm/closed-order");
      }
    } catch (err: any) {
      console.error("Error creating invoice:", err);
      toast.error(err?.response?.data?.message || "Failed to create invoice");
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
              onClick={() => {
                if (closedOrderId) {
                  navigate(`/crm/closed-order/information/${closedOrderId}/invoice`);
                } else {
                  navigate(-1);
                }
              }}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <Factory className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Add Manufacturing Invoice</h1>
              <p className="text-gray-600 mt-1">Create a new manufacturing invoice for closed order #{closedOrderId}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Factory className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Manufacturing Invoice Details</h3>
                  <p className="text-sm text-gray-600">Fill in all required fields to create the invoice</p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-8">
              <ManufacturingInvoiceForm 
                onSubmit={handleSubmit}
                isLoading={isSubmitting}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}