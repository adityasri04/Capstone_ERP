import { BaseSyntheticEvent } from "react";
import { createInvoice } from "@/lib/api";
import { toast } from "sonner";
import { useNavigate, useSearchParams } from "react-router-dom";
import TradingInvoiceForm from "@/components/forms/crm_tradingInvoice";

export default function AddTradingInvoice() {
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
        invoice_type: "TRADING",
        customer_name: data.customer,
        customer_address: data.billAddress,
        customer_gstin: data.customerGstin,
        order_details: data.orderDetails,
        invoice_no: data.invoiceNo,
        invoice_date: data.date,
        due_date: data.dueDate, // Added due date
        reverse_charge: data.reverseCharge,
        transport_name: data.transportName,
        vehicle_registration_no: data.vehicleRegistrationNo,
        date_of_supply: data.dateOfSupply,
        place_of_supply: data.placeOfSupply,
        pf: data.pAndFNo || 0,
        cgst: data.cgst || 0,
        sgst: data.sgst || 0,
        igst: data.igst || 0,
        sub_status: data.type, // Added type/sub_status
        sales_closed_order_id: salesOrderId ? Number(salesOrderId) : null
      };

      console.log("Creating trading invoice with data:", invoiceData);
      await createInvoice(invoiceData);
      toast.success("Trading invoice created successfully!");
      
      // Redirect back to the filtered invoice page
      if (salesOrderId) {
        navigate(`/invoice?sales_order_id=${salesOrderId}`, { replace: true }); // Fixed navigation path
      } else {
        navigate("/invoice", { replace: true }); // Fixed navigation path
      }
    } catch (error: any) {
      console.error("Error creating trading invoice:", error);
      toast.error(error?.response?.data?.message || "Failed to create invoice");
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add Trading Invoice</h1>
      <div className="mt-8">
        <TradingInvoiceForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}