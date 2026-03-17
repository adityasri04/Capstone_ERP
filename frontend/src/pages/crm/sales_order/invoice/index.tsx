import { CrmInvoiceTable } from "@/components/tables/crmInvoiceTable";
import { useNavigate, useSearchParams } from "react-router-dom";
import { columns } from "./columns";
import { Invoice } from "@/types/crm_invoice";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getInvoices, deleteInvoice } from "@/lib/api";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { FileText, TrendingUp, DollarSign, Package, ArrowLeft } from "lucide-react";

export default function SalesInvoice() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const [salesOrderId, setSalesOrderId] = useState<number | undefined>(undefined);

  useEffect(() => {
    const salesOrderIdParam = searchParams.get('sales_order_id');
    const id = salesOrderIdParam ? Number(salesOrderIdParam) : undefined;
    setSalesOrderId(id);
  }, [searchParams]);

  // Fetch data using useQuery
  const { data: invoices = [], isLoading } = useQuery<Invoice[]>(
    ["invoices", salesOrderId],
    async () => {
      const data = await getInvoices(salesOrderId);
      
      return (data || []).map((invoice: any) => ({
        id: invoice.id?.toString() || "",
        type: invoice.invoice_type?.toLowerCase() as any,
        customerName: invoice.customer_name || "",
        address: invoice.customer_address || "",
        customerGstin: invoice.customer_gstin || "",
        orderDetails: invoice.order_details || "",
        invoiceNo: invoice.invoice_no || "",
        date: invoice.invoice_date ? new Date(invoice.invoice_date).toLocaleDateString() : "",
        reverseCharge: Boolean(invoice.reverse_charge),
        totalInvoiceAmount: invoice.invoice_total || 0,
        transportName: invoice.transport_name || "",
        vehicleRegistrationNo: invoice.vehicle_registration_no || "",
        dateOfSupply: invoice.date_of_supply ? new Date(invoice.date_of_supply).toLocaleDateString() : "",
        placeOfSupply: invoice.place_of_supply || "",
        siteEngineerName: invoice.site_engineer_name || "",
        siteVisitDay: invoice.site_engineer_visit_date ? new Date(invoice.site_engineer_visit_date).toLocaleDateString() : "",
        billingAddress: invoice.customer_address || "",
        shippingAddress: invoice.customer_address || ""
      }));
    },
    {
      onError: (error: any) => {
        toast.error(`Failed to fetch invoices: ${error.response?.data?.message || error.message}`);
      }
    }
  );

  // Setup delete mutation
  const deleteMutation = useMutation({
    mutationFn: deleteInvoice,
    onSuccess: () => {
      toast.success("Invoice deleted successfully.");
      queryClient.invalidateQueries(["invoices", salesOrderId]);
    },
    onError: (error: any) => {
      toast.error(`Failed to delete invoice: ${error.response?.data?.message || error.message}`);
    },
  });

  const handleEdit = (id: string) => {
    const invoice = invoices.find(inv => inv.id === id);
    if (!invoice) {
      toast.error("Invoice not found");
      return;
    }
    const navParams = `?sales_order_id=${salesOrderId || ''}`;
    switch (invoice.type) {
      case "manufacturing":
        navigate(`/crm/sales-order/invoice/manufacturing/edit/${id}${navParams}`);
        break;
      case "service":
        navigate(`/crm/sales-order/invoice/service/edit/${id}${navParams}`);
        break;
      case "trading":
        navigate(`/crm/sales-order/invoice/trading/edit/${id}${navParams}`);
        break;
      default:
        toast.error("Unknown invoice type");
        break;
    }
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this invoice? This action cannot be undone.")) {
      deleteMutation.mutate(id);
    }
  };

  const cols = columns(handleEdit, handleDelete) as any;

  // Calculate statistics
   const totalInvoices = invoices.length;
  const totalAmount = invoices.reduce((sum, inv) => {
    const amount = Number(inv.totalInvoiceAmount) || 0;
    return sum + amount;
  }, 0);
  const manufacturingCount = invoices.filter(inv => inv.type === 'manufacturing').length;
  const serviceCount = invoices.filter(inv => inv.type === 'service').length;
  const tradingCount = invoices.filter(inv => inv.type === 'trading').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {salesOrderId && (
                <button 
                  onClick={() => navigate(`/crm/sales-order/information/${salesOrderId}`)} 
                  className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all duration-200"
                >
                  <ArrowLeft className="w-5 h-5 text-gray-600" />
                </button>
              )}
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Invoices</h1>
                <p className="text-gray-600 mt-1">
                  {salesOrderId ? `Sales Order #${salesOrderId} Invoices` : 'Manage all invoices'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Invoices Card */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <span className="text-xs font-semibold text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                  TOTAL
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{totalInvoices}</h3>
              <p className="text-gray-600 text-sm">Total Invoices</p>
            </div>
            <div className="h-2 bg-gradient-to-r from-blue-400 to-blue-600"></div>
          </div>

          {/* Total Amount Card */}
         <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
                <span className="text-xs font-semibold text-green-600 bg-green-100 px-2 py-1 rounded-full">
                  AMOUNT
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">
                ₹{totalAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h3>
              <p className="text-gray-600 text-sm">Total Invoice Value</p>
            </div>
            <div className="h-2 bg-gradient-to-r from-green-400 to-green-600"></div>
          </div>

          {/* Manufacturing Invoices */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Package className="w-6 h-6 text-purple-600" />
                </div>
                <span className="text-xs font-semibold text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                  MFG
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{manufacturingCount}</h3>
              <p className="text-gray-600 text-sm">Manufacturing</p>
            </div>
            <div className="h-2 bg-gradient-to-r from-purple-400 to-purple-600"></div>
          </div>

          {/* Service & Trading */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-orange-600" />
                </div>
                <span className="text-xs font-semibold text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                  OTHER
                </span>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-1">{serviceCount + tradingCount}</h3>
              <p className="text-gray-600 text-sm">Service & Trading</p>
            </div>
            <div className="h-2 bg-gradient-to-r from-orange-400 to-orange-600"></div>
          </div>
        </div>

        {/* Invoice Types Info Card */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 p-6 mb-8">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Invoice Types</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                  <span className="text-sm text-gray-700"><span className="font-semibold text-purple-600">{manufacturingCount}</span> Manufacturing Invoices</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                  <span className="text-sm text-gray-700"><span className="font-semibold text-blue-600">{serviceCount}</span> Service Invoices</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-600 rounded-full"></div>
                  <span className="text-sm text-gray-700"><span className="font-semibold text-green-600">{tradingCount}</span> Trading Invoices</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <CrmInvoiceTable
            key={`invoice-table-${salesOrderId || 'all'}`}
            columns={cols}
            data={invoices}
            isLoading={isLoading}
            onAddManufacturing={() => navigate(`manufacturing/add?sales_order_id=${salesOrderId || ''}`)}
            onAddService={() => navigate(`service/add?sales_order_id=${salesOrderId || ''}`)}
            onAddTrading={() => navigate(`trading/add?sales_order_id=${salesOrderId || ''}`)}
          />
        </div>
      </div>
    </div>
  );
}