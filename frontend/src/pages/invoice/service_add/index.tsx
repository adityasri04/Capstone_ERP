import { BaseSyntheticEvent } from "react";
import { createInvoice } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import InvoiceServiceInvoiceForm from "@/components/forms/serviceInvoice_add";

export default function AddServiceInvoice() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  async function handleSubmit(
    data: any,
    _event?: BaseSyntheticEvent<object, any, any> | undefined,
  ): Promise<void> {
    try {
      // Get sales order ID from URL query parameters
      const salesOrderId = searchParams.get('sales_order_id');
      console.log("Sales order ID from URL:", salesOrderId);
      
      // Prepare data for backend
      const invoiceData = {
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
        pf: data.pAndFNo || 0,
        cgst: data.cgst || 0,
        sgst: data.sgst || 0,
        igst: data.igst || 0,
        sub_status: data.type, // Map the type field to sub_status
        sales_closed_order_id: salesOrderId ? Number(salesOrderId) : null
      };

      console.log("Creating service invoice with data:", invoiceData);
      await createInvoice(invoiceData);
      toast.success("Service invoice created successfully!");
      
      // Redirect back to the filtered invoice page
      if (salesOrderId) {
        navigate(`/invoice?sales_order_id=${salesOrderId}`, { replace: true });
      } else {
        navigate("/invoice", { replace: true });
      }
    } catch (error: any) {
      console.error("Error creating service invoice:", error);
      toast.error(error?.response?.data?.message || "Failed to create invoice");
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Service Invoice</h1>
      <div className="mt-8">
        <InvoiceServiceInvoiceForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}