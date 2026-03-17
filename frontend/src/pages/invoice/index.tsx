import { useNavigate, useSearchParams } from "react-router-dom";
import { columns } from "./columns";
import { Invoice } from "@/types/crm_invoice";
import { useEffect, useState, useCallback } from "react";
import { getInvoices, deleteInvoice } from "@/lib/api";
import { toast } from "sonner";
import { InvoiceTable } from "@/components/tables/invoiceMainTable";

export default function InvoiceMain() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [salesOrderId, setSalesOrderId] = useState<number | undefined>(undefined);

  useEffect(() => {
    // Get sales order ID from URL query parameters
    const salesOrderIdParam = searchParams.get("sales_order_id");

    if (salesOrderIdParam) {
      const id = Number(salesOrderIdParam);
      setSalesOrderId(id);
    } else {
      setSalesOrderId(undefined);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchInvoices();
  }, [salesOrderId]);

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getInvoices(salesOrderId);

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
        totalInvoiceAmount: Number(invoice.invoice_total) || 0,
        transportName: invoice.transport_name || "",
        vehicleRegistrationNo: invoice.vehicle_registration_no || "",
        dateOfSupply: invoice.date_of_supply || "",
        placeOfSupply: invoice.place_of_supply || "",
        siteEngineerName: invoice.site_engineer_name || "",
        siteVisitDay: invoice.site_engineer_visit_date || "",
        billingAddress: invoice.customer_address || "",
        shippingAddress: invoice.customer_address || "",
        // Add new payment-related fields
        status: invoice.payment_status || "PENDING",
        dueDate: invoice.due_date || "",
        totalPaid: Number(invoice.total_paid) || 0,
        balanceDue: Number(invoice.balance_due) || 0,
      }));

      setInvoices(mappedInvoices);
    } catch (error: any) {
      console.error("Error fetching invoices:", error);
      toast.error(`Failed to fetch invoices: ${error.response?.data?.message || error.message}`);
    } finally {
      setLoading(false);
    }
  }, [salesOrderId]);

  const handleEdit = (id: string) => {
  // Find the invoice to determine its type
  const invoice = invoices.find((inv) => inv.id === id);
  if (!invoice) {
    toast.error("Invoice not found");
    return;
  }

  console.log("Editing invoice:", invoice);

  // Navigate to the appropriate edit page based on invoice type
  switch (invoice.type.toLowerCase()) {
    case "manufacturing":
      console.log("Navigating to manufacturing edit:", `/invoice/manufacturing/edit/${id}`);
      navigate(`/invoice/manufacturing/edit/${id}`);
      break;
    case "service":
      navigate(`/invoice/service/edit/${id}`);
      break;
    case "trading":
      navigate(`/invoice/trading/edit/${id}`);
      break;
    default:
      toast.error(`Unknown invoice type: ${invoice.type}`);
      break;
  }
};

  const handleDelete = async (id: string) => {
    if (
      window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")
    ) {
      try {
        await deleteInvoice(id);
        toast.success("Invoice deleted successfully!");
        fetchInvoices();
      } catch (error: any) {
        console.error("Error deleting invoice:", error);
        toast.error(`Failed to delete invoice: ${error.response?.data?.message || error.message}`);
      }
    }
  };

  const cols = columns(handleEdit, handleDelete) as any;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">
                  Invoice Management
                </h1>
                <p className="text-gray-600 mt-1">Create and manage invoices for sales orders</p>
              </div>
            </div>
            
            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-blue-700">Total Invoices</div>
                    <div className="text-xl font-bold text-blue-900">{invoices.length}</div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-green-700">Total Amount</div>
                    <div className="text-xl font-bold text-green-900">
                      ₹{invoices.reduce((sum, inv) => sum + (Number(inv.totalInvoiceAmount) || 0), 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-amber-50 border border-amber-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-amber-700">Pending</div>
                    <div className="text-xl font-bold text-amber-900">
                      {invoices.filter(inv => inv.status === 'PENDING').length}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <InvoiceTable
              key={`invoice-table-${salesOrderId || "all"}`}
              columns={cols}
              data={invoices}
              isLoading={loading}
              onAddManufacturing={() => {
                console.log("Adding manufacturing invoice");
                navigate(`/invoice/manufacturing/add${salesOrderId ? `?sales_order_id=${salesOrderId}` : ''}`);
              }}
              onAddService={() => navigate(`/invoice/service/add${salesOrderId ? `?sales_order_id=${salesOrderId}` : ''}`)}
              onAddTrading={() => navigate(`/invoice/trading/add${salesOrderId ? `?sales_order_id=${salesOrderId}` : ''}`)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
