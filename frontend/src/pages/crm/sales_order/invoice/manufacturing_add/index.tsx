import { BaseSyntheticEvent, useState } from "react";
import ManufacturingInvoiceForm from "@/components/forms/crm_manufacturingInvoice";
import { createInvoice } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CRMManufacturingInvoice() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(
    data: any,
    _event?: BaseSyntheticEvent<object, any, any> | undefined,
  ): Promise<void> {
    try {
      setIsSubmitting(true);
      
      // Get sales order ID from URL query parameters
      const salesOrderId = searchParams.get('sales_order_id');
      console.log("Sales order ID from URL:", salesOrderId);
      
      // Prepare data for backend
      const invoiceData = {
        invoice_type: "MANUFACTURING",
        customer_name: data.customerName,
        customer_address: data.billingAddress,
        customer_gstin: data.customerGstin,
        order_details: data.orderDetails,
        invoice_no: data.invoiceNo,
        invoice_date: data.date,
        reverse_charge: data.reverseCharge,
        transport_name: data.transportName,
        vehicle_registration_no: data.vehicleRegistrationNo,
        date_of_supply: data.dateOfSupply,
        place_of_supply: data.placeOfSupply,
        site_engineer_name: data.siteEngineerName,
        site_engineer_visit_date: data.siteVisitDay,
        pf: data.pf || 0,
        cgst: data.cgst || 0,
        sgst: data.sgst || 0,
        igst: data.igst || 0,
        pAndFNo: data.pAndFNo,
        sales_closed_order_id: salesOrderId ? Number(salesOrderId) : null
      };

      console.log("Creating manufacturing invoice with data:", invoiceData);
      await createInvoice(invoiceData);
      toast.success("Manufacturing invoice created successfully!");
      
      // Redirect back to the filtered invoice page
      if (salesOrderId) {
        navigate(`/crm/sales-order/invoice?sales_order_id=${salesOrderId}`, { replace: true });
      } else {
        navigate("/crm/sales-order/invoice", { replace: true });
      }
    } catch (error: any) {
      console.error("Error creating manufacturing invoice:", error);
      toast.error(error?.response?.data?.message || "Failed to create invoice");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Add Manufacturing Invoice</h1>
                <p className="text-gray-600 mt-1">Create a new manufacturing invoice</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="p-8">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
            {/* Form Header */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Invoice Information</h3>
                  <p className="text-sm text-gray-600">Fill in the details to create a manufacturing invoice</p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6">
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