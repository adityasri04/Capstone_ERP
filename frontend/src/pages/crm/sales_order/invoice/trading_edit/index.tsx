import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceById, updateInvoice } from "@/lib/api";
import { toast } from "sonner";
import CRMTradingInvoice from "@/components/forms/crm_tradingInvoice";
import { ArrowLeft, Edit3, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function TradingInvoiceEdit() {
  const { id: invoiceId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      console.log("Fetching trading invoice for editing, ID:", invoiceId);
      const data = await getInvoiceById(invoiceId!);
      console.log("Trading invoice data for editing:", data);
      setInvoice(data);
    } catch (error) {
      console.error("Error fetching trading invoice for editing:", error);
      toast.error("Failed to fetch invoice details");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      console.log("Updating trading invoice with data:", data);
      
      // Prepare update data
      const updateData = {
        invoice_type: "TRADING",
        customer_name: data.customer,
        customer_address: data.billAddress,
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
        invoice_total: data.totalInvoiceAmount || 0,
        cgst: data.cgst || 0,
        sgst: data.sgst || 0,
        igst: data.igst || 0,
        pAndFNo: data.pAndFNo,
      };
      
      console.log("Final update data:", updateData);
      
      // Update the invoice
      const response = await updateInvoice(invoiceId!, updateData);
      console.log("Trading invoice updated successfully:", response);
      
      // Show success message
      toast.success("Trading invoice updated successfully!");
      
      // Navigate back to main invoice page
      navigate("/crm/sales-order/invoice", { replace: true });
      
    } catch (error: any) {
      console.error("Error updating trading invoice:", error);
      toast.error(`Failed to update invoice: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Invoice...</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h1 className="text-2xl font-semibold text-gray-900">Invoice not found</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Prepare default values for the form
  const defaultValues = {
    customer: invoice.customer_name || "",
    billAddress: invoice.customer_address || "",
    shipAddress: invoice.shipping_address || "",
    customerGstin: invoice.customer_gstin || "",
    orderDetails: invoice.order_details || "",
    invoiceNo: invoice.invoice_no || "",
    date: invoice.invoice_date || "",
    dueDate: invoice.due_date || "",
    type: invoice.type || "tax",
    reverseCharge: Boolean(invoice.reverse_charge),
    transportName: invoice.transport_name || "",
    vehicleRegistrationNo: invoice.vehicle_registration_no || "",
    dateOfSupply: invoice.date_of_supply || "",
    placeOfSupply: invoice.place_of_supply || "",
    totalInvoiceAmount: invoice.invoice_total || 0,
    cgst: invoice.cgst || 0,
    sgst: invoice.sgst || 0,
    igst: invoice.igst || 0,
    pAndFNo: invoice.p_and_f_no || "",
  };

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
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-600 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <Edit3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Trading Invoice</h1>
                <p className="text-gray-600 mt-1">Update invoice details for #{invoice.invoice_no}</p>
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
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 border-b border-cyan-200 px-6 py-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                  <Edit3 className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Invoice Information</h3>
                  <p className="text-sm text-gray-600">Update the details for this trading invoice</p>
                </div>
              </div>
            </div>

            {/* Form Content */}
            <div className="p-6">
              <CRMTradingInvoice
                onSubmit={handleSubmit}
                defaultValues={defaultValues}
                isLoading={isSubmitting}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}