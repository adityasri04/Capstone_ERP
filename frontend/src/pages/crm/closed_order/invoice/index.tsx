import { CrmInvoiceTable } from "@/components/tables/crmInvoiceTable";
import { useNavigate, useParams } from "react-router-dom";
import { columns } from "./columns";
import { Invoice } from "@/types/crm_invoice";
import { useEffect, useState, useCallback } from "react";
import { getInvoices, deleteInvoice } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  FileText, 
  Calendar,
  DollarSign,
  Loader2
} from "lucide-react";

export default function ClosedInvoice() {
  const navigate = useNavigate();
  const { id: closedOrderId } = useParams<{ id: string }>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (closedOrderId) {
      fetchInvoices();
    }
  }, [closedOrderId]);

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);
      console.log("Fetching invoices for closed order ID:", closedOrderId);
      
      const data = await getInvoices(Number(closedOrderId));
      console.log("API response received:", data);
      
      // Map backend data to frontend format
      const mappedInvoices = (data || []).map((invoice: any) => ({
        id: invoice.id?.toString() || "",
        type: invoice.invoice_type?.toLowerCase() as any,
        customerName: invoice.customer_name || "",
        address: invoice.customer_address || "",
        customerGstin: invoice.customer_gstin || "",
        orderDetails: invoice.order_details || "",
        invoiceNo: invoice.invoice_no || "",
        date: invoice.invoice_date || "",
        reverseCharge: Boolean(invoice.reverse_charge),
        totalInvoiceAmount: invoice.invoice_total || 0,
        itemDetails: [],
        transportName: invoice.transport_name || "",
        vehicleRegistrationNo: invoice.vehicle_registration_no || "",
        dateOfSupply: invoice.date_of_supply || "",
        placeOfSupply: invoice.place_of_supply || "",
        siteEngineerName: invoice.site_engineer_name || "",
        siteVisitDay: invoice.site_engineer_visit_date || "",
        billingAddress: invoice.customer_address || "",
        shippingAddress: invoice.customer_address || ""
      }));
      
      console.log("Raw backend data:", data);
      console.log("Mapped frontend data:", mappedInvoices);
      console.log("Number of invoices:", mappedInvoices.length);
      
      // Verify that all invoices have the correct sales_closed_order_id
      if (closedOrderId && data && Array.isArray(data)) {
        const mismatchedInvoices = data.filter((invoice: any) => invoice.sales_closed_order_id !== Number(closedOrderId));
        if (mismatchedInvoices.length > 0) {
          console.error("WARNING: Found invoices with mismatched sales_closed_order_id:", mismatchedInvoices);
          console.error("Expected sales_closed_order_id:", closedOrderId);
        } else {
          console.log("✅ All invoices have correct sales_closed_order_id:", closedOrderId);
        }
      }
      
      setInvoices(mappedInvoices);
    } catch (error: any) {
      console.error("Error fetching invoices:", error);
      console.error("Error details:", error.response?.data);
      console.error("Error status:", error.response?.status);
      toast.error(`Failed to fetch invoices: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  }, [closedOrderId]);

  const handleEdit = (id: string) => {
    // Find the invoice to determine its type
    const invoice = invoices.find(inv => inv.id === id);
    if (!invoice) {
      toast.error("Invoice not found");
      return;
    }

    // Navigate to the appropriate edit page based on invoice type
    switch (invoice.type) {
      case "manufacturing":
        navigate(`/crm/sales-order/invoice/manufacturing/edit/${id}`);
        break;
      case "service":
        navigate(`/crm/sales-order/invoice/service/edit/${id}`);
        break;
      case "trading":
        navigate(`/crm/sales-order/invoice/trading/edit/${id}`);
        break;
      default:
        toast.error("Unknown invoice type");
        break;
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this invoice?")) return;
    
    try {
      await deleteInvoice(id);
      toast.success("Invoice deleted successfully");
      fetchInvoices(); // Refresh the list
    } catch (error: any) {
      console.error("Error deleting invoice:", error);
      toast.error(error.response?.data?.message || "Failed to delete invoice");
    }
  };

  const cols = columns(handleEdit, handleDelete) as any;

  // Calculate statistics
   const totalAmount = invoices.reduce((sum, inv) => {
    const amount = Number(inv.totalInvoiceAmount) || 0;
    return sum + amount;
  }, 0);
  const thisMonthInvoices = invoices.filter(inv => {
    const invoiceDate = new Date(inv.date);
    const now = new Date();
    return invoiceDate.getMonth() === now.getMonth() && 
           invoiceDate.getFullYear() === now.getFullYear();
  }).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => navigate(`/crm/closed-order/information/${closedOrderId}`)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </Button>
              <div className="flex items-center space-x-3">
                <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                <h1 className="text-2xl font-semibold text-gray-900">Loading Invoices...</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => navigate(`/crm/closed-order/information/${closedOrderId}`)}
              className="w-10 h-10 bg-gray-100 hover:bg-gray-200 border-0"
            >
              <ArrowLeft className="w-5 h-5 text-gray-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-r from-amber-600 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
              <p className="text-gray-600 mt-1">Closed Order #{closedOrderId}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Invoices */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Invoices</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{invoices.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <FileText className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* This Month */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{thisMonthInvoices}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Total Amount */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Amount</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">
                  ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="px-8 pb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Table Header */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Invoice List</h3>
                <p className="text-sm text-gray-600">All invoices for this closed order</p>
              </div>
            </div>
          </div>

          {/* Table Content */}
          <div className="p-6">
            <CrmInvoiceTable
              columns={cols}
              data={invoices}
              isLoading={loading}
              navigationContext="closed-order"
              closedOrderId={closedOrderId}
            />
          </div>
        </div>
      </div>
    </div>
  );
}