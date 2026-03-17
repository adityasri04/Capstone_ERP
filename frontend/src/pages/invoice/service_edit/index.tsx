import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getInvoiceById, updateInvoice } from "@/lib/api";
import { toast } from "sonner";
import InvoiceServiceInvoiceForm from "@/components/forms/serviceInvoice_add";

export default function InvoiceServiceEdit() {
  const { id: invoiceId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [invoice, setInvoice] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      console.log("Fetching service invoice for editing, ID:", invoiceId);
      const data = await getInvoiceById(invoiceId!);
      console.log("Service invoice data for editing:", data);
      setInvoice(data);
    } catch (error) {
      console.error("Error fetching service invoice for editing:", error);
      toast.error("Failed to fetch invoice details");
      navigate(-1);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      setIsSubmitting(true);
      console.log("Updating service invoice with data:", data);
      
      // Prepare update data
      const updateData = {
        invoice_type: "SERVICE",
        customer_name: data.customer,
        customer_address: data.address,
        customer_gstin: data.customerGstin,
        order_details: data.orderDetails,
        invoice_no: data.invoiceNo,
        invoice_date: data.date,
        due_date: data.dueDate, // Add due date field
        reverse_charge: data.reverseCharge,
        site_engineer_name: data.siteEngineerName,
        site_engineer_visit_date: data.dayOfVisit,
        sub_status: data.type, // Add the type field (tax/proforma)
        pf: data.pAndFNo || 0,
        cgst: data.cgst || 0,
        sgst: data.sgst || 0,
        igst: data.igst || 0,
        invoice_total: data.totalInvoiceAmount || 0
      };
      
      console.log("Final update data:", updateData);
      
      // Update the invoice
      const response = await updateInvoice(invoiceId!, updateData);
      console.log("Service invoice updated successfully:", response);
      
      // Show success message
      toast.success("Service invoice updated successfully!");
      
      // Navigate back to main invoice page
      navigate("/invoice", { replace: true });
      
    } catch (error: any) {
      console.error("Error updating service invoice:", error);
      toast.error(`Failed to update invoice: ${error.response?.data?.message || error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center justify-center space-x-3">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <h1 className="text-2xl font-semibold text-gray-700">Loading Invoice...</h1>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <button onClick={() => navigate(-1)} className="text-blue-600 hover:text-blue-700 flex items-center gap-2 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back
              </button>
              <h1 className="text-2xl font-semibold text-red-600">Invoice not found</h1>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Prepare default values for the form with proper field mappings
  const defaultValues = {
    customer: invoice.customer_name || "",
    address: invoice.customer_address || "",
    customerGstin: invoice.customer_gstin || "",
    orderDetails: invoice.order_details || "",
    invoiceNo: invoice.invoice_no || "",
    date: invoice.invoice_date || "",
    dueDate: invoice.due_date || "", // Include due date
    type: invoice.sub_status || "tax", // Include type field
    reverseCharge: Boolean(invoice.reverse_charge),
    siteEngineerName: invoice.site_engineer_name || "",
    dayOfVisit: invoice.site_engineer_visit_date || "",
    totalInvoiceAmount: invoice.invoice_total || 0,
    pAndFNo: invoice.pf || "",
    cgst: invoice.cgst || 0,
    sgst: invoice.sgst || 0,
    igst: invoice.igst || 0
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Beautiful Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate(-1)}
              className="text-blue-600 hover:text-blue-700 flex items-center gap-2 transition-colors font-medium"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back
            </button>
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-600 to-teal-600 rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-700">
                Edit Service Invoice
              </h1>
              <p className="text-gray-600 mt-1">Update service invoice details and information</p>
            </div>
          </div>
        </div>
      </div>

      {/* Form Content */}
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-50 to-teal-50 px-8 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-700">Invoice Information</h2>
              <p className="text-sm text-gray-600">Fill in the information below to update the service invoice</p>
            </div>
            
            <div className="p-8">
              <InvoiceServiceInvoiceForm
                onSubmit={handleSubmit}
                defaultValues={defaultValues}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}