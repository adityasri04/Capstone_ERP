import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Invoice } from "@/types/crm_invoice";
import { manufacturingColumns } from "./manufacturingCols";
import { CrmInvoiceItemTable } from "@/components/tables/crmInvoiceItemDetails";
import { tradingColumns } from "./tradingCols";
import { useEffect, useState } from "react";
import { getInvoiceById, getInvoiceItems, deleteInvoiceItem as deleteInvoiceItemAPI } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { 
  ArrowLeft, 
  FileText, 
  User, 
  MapPin,
  Hash,
  Calendar,
  DollarSign,
  Truck,
  Wrench,
  Info,
  Package,
  Loader2
} from "lucide-react";

export default function COInvoiceInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoice, setInvoice] = useState<any>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (id) {
      fetchInvoice();
      fetchInvoiceItems();
    }
  }, [id]);

  // Check for refresh parameter and refresh items if needed
  useEffect(() => {
    const refresh = searchParams.get('refresh');
    if (refresh === 'true' && id) {
      console.log("Refresh parameter detected, refreshing invoice items");
      setRefreshTrigger(prev => prev + 1);
      // Clear the refresh parameter from URL
      navigate(`/crm/closed-order/invoice/invoice-info/${id}`, { replace: true });
    }
  }, [searchParams, id, navigate]);

  // Refresh invoice items when refreshTrigger changes
  useEffect(() => {
    if (refreshTrigger > 0 && id) {
      console.log("Refresh trigger activated, fetching invoice items");
      fetchInvoiceItems();
    }
  }, [refreshTrigger, id]);

  const fetchInvoice = async () => {
    try {
      setLoading(true);
      console.log("Fetching invoice with ID:", id);
      const data = await getInvoiceById(id!);
      console.log("Raw invoice data received:", data);
      setInvoice(data);
    } catch (error) {
      console.error("Error fetching invoice:", error);
      toast.error("Failed to fetch invoice details");
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoiceItems = async () => {
    try {
      setLoadingItems(true);
      console.log("Fetching invoice items for invoice ID:", id);
      const data = await getInvoiceItems(Number(id));
      console.log("Invoice items received:", data);
      setInvoiceItems(data || []);
    } catch (error) {
      console.error("Error fetching invoice items:", error);
      toast.error("Failed to fetch invoice items");
    } finally {
      setLoadingItems(false);
    }
  };

  // Function to refresh invoice items (can be called from child components)
  const refreshInvoiceItems = () => {
    setRefreshTrigger(prev => prev + 1);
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
                <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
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
                <h1 className="text-2xl font-semibold text-gray-900">Invoice Not Found</h1>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Map backend data to frontend format
  const mappedInvoice: Invoice = {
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
    itemDetails: invoiceItems || [],
    transportName: invoice.transport_name || "",
    vehicleRegistrationNo: invoice.vehicle_registration_no || "",
    dateOfSupply: invoice.date_of_supply || "",
    placeOfSupply: invoice.place_of_supply || "",
    siteEngineerName: invoice.site_engineer_name || "",
    siteVisitDay: invoice.site_engineer_visit_date || "",
    billingAddress: invoice.customer_address || "",
    shippingAddress: invoice.customer_address || "",
    dueDate: invoice.due_date || "",
    invoice_total: invoice.invoice_total || 0,
    status: invoice.status || "pending"
  };

  const handleEdit = (id: string) => {
    if (!mappedInvoice) {
      toast.error("Invoice not found");
      return;
    }

    switch (mappedInvoice.type) {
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
    if (!window.confirm("Are you sure you want to delete this invoice item?")) return;
    
    try {
      await deleteInvoiceItemAPI(id);
      toast.success("Invoice item deleted successfully");
      refreshInvoiceItems();
    } catch (error: any) {
      console.error("Error deleting invoice item:", error);
      toast.error(error.response?.data?.message || "Failed to delete invoice item");
    }
  };

  const cols1 = manufacturingColumns(handleEdit, handleDelete);
  const cols2 = tradingColumns(handleEdit, handleDelete);

  // Get invoice type color
  const getTypeColor = () => {
    switch (mappedInvoice.type) {
      case "manufacturing":
        return "from-blue-600 to-indigo-600";
      case "service":
        return "from-green-600 to-emerald-600";
      case "trading":
        return "from-purple-600 to-pink-600";
      default:
        return "from-gray-600 to-gray-700";
    }
  };

  const getTypeIcon = () => {
    switch (mappedInvoice.type) {
      case "manufacturing":
        return <Package className="w-6 h-6 text-white" />;
      case "service":
        return <Wrench className="w-6 h-6 text-white" />;
      case "trading":
        return <FileText className="w-6 h-6 text-white" />;
      default:
        return <FileText className="w-6 h-6 text-white" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className=" border-b border-gray-200 shadow-sm">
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
            <div className={`w-12 h-12 bg-gradient-to-r ${getTypeColor()} rounded-lg flex items-center justify-center shadow-md`}>
              {getTypeIcon()}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 capitalize">{mappedInvoice.type} Invoice Details</h1>
              <p className="text-gray-600 mt-1">Invoice #{mappedInvoice.invoiceNo}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-8 space-y-6">
        {/* General Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Info className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">General Information</h3>
                <p className="text-sm text-gray-600">Basic invoice details</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Hash className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Invoice ID</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">{mappedInvoice.id}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Customer Name</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">{mappedInvoice.customerName}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Hash className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Customer GSTIN</p>
                  <p className="text-base font-mono text-gray-900 mt-1">{mappedInvoice.customerGstin}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <FileText className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Order Details</p>
                  <p className="text-base text-gray-900 mt-1">{mappedInvoice.orderDetails}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <FileText className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Invoice No</p>
                  <p className="text-base font-mono font-semibold text-gray-900 mt-1">{mappedInvoice.invoiceNo}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Amount</p>
                  <p className="text-base font-bold text-green-600 mt-1">₹{Number(mappedInvoice.totalInvoiceAmount).toLocaleString()}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Calendar className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Date</p>
                  <p className="text-base text-gray-900 mt-1">{new Date(mappedInvoice.date).toLocaleDateString()}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <Info className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Reverse Charge</p>
                  <p className="text-base font-semibold text-gray-900 mt-1">
                    {mappedInvoice.reverseCharge ? (
                      <span className="text-red-600">Yes</span>
                    ) : (
                      <span className="text-green-600">No</span>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3 md:col-span-2">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                  <MapPin className="w-5 h-5 text-teal-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Address</p>
                  <p className="text-base text-gray-900 mt-1">
                    {mappedInvoice.type === "trading" ? mappedInvoice.billingAddress : mappedInvoice.address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Information */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Additional Information</h3>
                <p className="text-sm text-gray-600">Invoice-specific details</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mappedInvoice.type === "manufacturing" && (
                <>
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Truck className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Transport Name</p>
                      <p className="text-base text-gray-900 mt-1">{mappedInvoice.transportName || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Hash className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Vehicle No</p>
                      <p className="text-base font-mono text-gray-900 mt-1">{mappedInvoice.vehicleRegistrationNo || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Calendar className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date of Supply</p>
                      <p className="text-base text-gray-900 mt-1">
                        {mappedInvoice.dateOfSupply ? new Date(mappedInvoice.dateOfSupply).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <MapPin className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Place of Supply</p>
                      <p className="text-base text-gray-900 mt-1">{mappedInvoice.placeOfSupply || "N/A"}</p>
                    </div>
                  </div>
                </>
              )}

              {mappedInvoice.type === "service" && (
                <>
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Wrench className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Site Engineer</p>
                      <p className="text-base text-gray-900 mt-1">{mappedInvoice.siteEngineerName || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Calendar className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Site Visit Day</p>
                      <p className="text-base text-gray-900 mt-1">
                        {mappedInvoice.siteVisitDay ? new Date(mappedInvoice.siteVisitDay).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                  </div>
                </>
              )}

              {mappedInvoice.type === "trading" && (
                <>
                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Truck className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Transport Name</p>
                      <p className="text-base text-gray-900 mt-1">{mappedInvoice.transportName || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Hash className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Vehicle No</p>
                      <p className="text-base font-mono text-gray-900 mt-1">{mappedInvoice.vehicleRegistrationNo || "N/A"}</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Calendar className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Date of Supply</p>
                      <p className="text-base text-gray-900 mt-1">
                        {mappedInvoice.dateOfSupply ? new Date(mappedInvoice.dateOfSupply).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <MapPin className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-600">Place of Supply</p>
                      <p className="text-base text-gray-900 mt-1">{mappedInvoice.placeOfSupply || "N/A"}</p>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Invoice Items */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Invoice Items</h3>
                <p className="text-sm text-gray-600">List of all items in this invoice</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            <CrmInvoiceItemTable
              columns={mappedInvoice.type === "trading" ? cols2 : cols1}
              data={invoiceItems}
              isLoading={loadingItems}
            />
          </div>
        </div>
      </div>
    </div>
  );
}