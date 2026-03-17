import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Invoice } from "@/types/crm_invoice";
import { manufacturingColumns } from "./manufacturingCols";
import { CrmInvoiceItemTable } from "@/components/tables/crmInvoiceItemDetails";
import { tradingColumns } from "./tradingCols";
import { useEffect, useState } from "react";
import {
  getInvoiceById,
  getInvoiceItems,
  deleteInvoiceItem as deleteInvoiceItemAPI,
  updateInvoiceEwayNo,
} from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  FileText,
  Upload,
  QrCode,
  Package,
  X, // Added for dialog close button
} from "lucide-react";

export default function InvoiceInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isEwayOpen, setIsEwayOpen] = useState(false);
  const [ewayNo, setEwayNo] = useState("");
  const [isChallanOpen, setIsChallanOpen] = useState(false);
  const [challanFile, setChallanFile] = useState<File | null>(null);

  // --- Logic (Unchanged) ---
  const handleEwaySubmit = async () => {
    if (!ewayNo.trim()) {
      toast.error("Please enter an E-way number");
      return;
    }

    try {
      await updateInvoiceEwayNo(id!, ewayNo);

      if (invoice) {
        setInvoice({ ...invoice, eway_no: ewayNo });
      }

      toast.success("E-way number added successfully!");
      setIsEwayOpen(false);
    } catch (error) {
      console.error("Error updating E-way number:", error);
      toast.error("Failed to update E-way number");
    }
  };
  const handleChallanSubmit = () => {
    if (!challanFile) {
      toast.error("Please upload a PDF file");
      return;
    }
    console.log("Challan uploaded:", challanFile);
    toast.success("Delivery challan uploaded!");
    setIsChallanOpen(false);
  };
  useEffect(() => {
    if (id) {
      fetchInvoice();
      fetchInvoiceItems();
    }
  }, [id]);
  useEffect(() => {
    const refresh = searchParams.get("refresh");
    if (refresh === "true" && id) {
      console.log("Refresh parameter detected, refreshing invoice items");
      setRefreshTrigger((prev) => prev + 1);
      navigate(`/crm/sales-order/invoice/invoice-info/${id}`, { replace: true });
    }
  }, [searchParams, id, navigate]);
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
  // --- Loading / Error States (Unchanged) ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-white animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          </div>
          <p className="text-gray-600">Loading invoice details...</p>
        </div>
      </div>
    );
  }
  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <p className="text-red-600 font-medium">Invoice not found</p>
          <Button
            onClick={() => navigate("/crm/sales-order/invoice")}
            className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
          >
            Back to Invoices
          </Button>
        </div>
      </div>
    );
  }
  // --- Data Mapping & Columns (Unchanged) ---
  const mappedInvoice: Invoice = {
    id: invoice.id?.toString() || "",
    type: (invoice as any).invoice_type?.toLowerCase() as any,
    customerName: (invoice as any).customer_name || "",
    address: (invoice as any).customer_address || "",
    customerGstin: (invoice as any).customer_gstin || "",
    orderDetails: (invoice as any).order_details || "",
    invoiceNo: (invoice as any).invoice_no || "",
    date: (invoice as any).invoice_date || "",
    reverseCharge: Boolean((invoice as any).reverse_charge),
    invoice_total: (invoice as any).invoice_total || 0,
    itemDetails: invoiceItems,
    transportName: (invoice as any).transport_name || "",
    vehicleRegistrationNo: (invoice as any).vehicle_registration_no || "",
    dateOfSupply: (invoice as any).date_of_supply || "",
    placeOfSupply: (invoice as any).place_of_supply || "",
    siteEngineerName: (invoice as any).site_engineer_name || "",
    siteVisitDay: (invoice as any).site_engineer_visit_date || "",
    billingAddress: (invoice as any).customer_address || "",
    shippingAddress: (invoice as any).customer_address || "",
    dueDate: (invoice as any).due_date || "",
    status: (invoice as any).status || "pending",
    totalInvoiceAmount: (invoice as any).invoice_total || 0,
  };
  function onEdit(_id: string): void {
    throw new Error("Function not implemented.");
  }
  function onDelete(id: string): void {
    if (window.confirm("Are you sure you want to delete this invoice item?")) {
      deleteInvoiceItem(id);
    }
  }
  const deleteInvoiceItem = async (id: string) => {
    try {
      console.log("Deleting invoice item with ID:", id);
      await deleteInvoiceItemAPI(id);
      toast.success("Invoice item deleted successfully!");
      fetchInvoiceItems();
    } catch (error: any) {
      console.error("Error deleting invoice item:", error);
      toast.error(
        `Failed to delete invoice item: ${
          error.response?.data?.message || error.message
        }`
      );
    }
  };
  const cols1 = manufacturingColumns(onEdit, onDelete);
  const cols2 = tradingColumns(onEdit, onDelete);
  const getInvoiceTypeColor = (type: string) => {
    switch (type) {
      case "manufacturing":
        return "from-purple-600 to-indigo-600";
      case "service":
        return "from-blue-600 to-cyan-600";
      case "trading":
        return "from-green-600 to-emerald-600";
      default:
        return "from-gray-600 to-gray-800";
    }
  };
  const getInvoiceTypeIcon = (type: string) => {
    switch (type) {
      case "manufacturing":
        return "🏭";
      case "service":
        return "💼";
      case "trading":
        return "🛒";
      default:
        return "📄";
    }
  };

  // --- JSX (Themed) ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate("/crm/sales-order/invoice")}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all duration-200"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div
                className={`w-12 h-12 bg-gradient-to-r ${getInvoiceTypeColor(
                  mappedInvoice.type
                )} rounded-lg flex items-center justify-center shadow-md`}
              >
                <span className="text-2xl">
                  {getInvoiceTypeIcon(mappedInvoice.type)}
                </span>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 capitalize">
                  {mappedInvoice.type} Invoice
                </h1>
                <p className="text-gray-600 mt-1">
                  Invoice #{mappedInvoice.invoiceNo}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <Button
                onClick={() => setIsEwayOpen(true)}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <QrCode size={16} />
                Add E-way No.
              </Button>
              <Button
                onClick={() => setIsChallanOpen(true)}
                className="gap-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Upload size={16} />
                Upload Challan
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* E-way Dialog (Themed) */}
      <Dialog open={isEwayOpen} onOpenChange={setIsEwayOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <QrCode className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Add E-way Number
                </DialogTitle>
              </div>
              <button
                onClick={() => setIsEwayOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="space-y-4 p-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                E-way Number
              </label>
              <Input
                placeholder="Enter E-way No. (e.g., 123456789012)"
                value={ewayNo}
                onChange={(e) => setEwayNo(e.target.value)}
                className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setIsEwayOpen(false)}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEwaySubmit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
            >
              Save E-way Number
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Upload Challan Dialog (Themed) */}
      <Dialog open={isChallanOpen} onOpenChange={setIsChallanOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Upload className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Upload Delivery Challan
                </DialogTitle>
              </div>
              <button
                onClick={() => setIsChallanOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="space-y-4 p-6">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-gray-700">
                Select PDF File
              </label>
              <Input
                type="file"
                accept="application/pdf"
                onChange={(e) => setChallanFile(e.target.files?.[0] || null)}
                className="border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200"
              />
              <p className="text-xs text-gray-500">Only PDF files are accepted</p>
            </div>
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setIsChallanOpen(false)}
              className="border-gray-300"
            >
              Cancel
            </Button>
            <Button
              onClick={handleChallanSubmit}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700"
            >
              Upload Document
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card (Themed) */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <FileText className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Invoice and customer details
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* --- Themed Data Items --- */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Invoice ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.id}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Customer Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.customerName}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Customer GSTIN
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.customerGstin}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Order Details
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.orderDetails}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Invoice Number
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.invoiceNo}
                </p>
              </div>

              {/* Special Item: Total Amount (Kept emphasis) */}
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Total Amount
                  </h3>
                </div>
                <p className="text-2xl font-bold text-green-700 bg-green-100 px-4 py-3 rounded-lg border border-green-200">
                  ₹{mappedInvoice.invoice_total?.toLocaleString()}
                </p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Invoice Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {new Date(mappedInvoice.date).toLocaleDateString()}
                </p>
              </div>

              {"address" in mappedInvoice && (
                <div className="md:col-span-2 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">
                      Address
                    </h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                    {mappedInvoice.address}
                  </p>
                </div>
              )}

              {"billingAddress" in mappedInvoice && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Billing Address
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.billingAddress}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Shipping Address
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.shippingAddress}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Additional Information Card (Themed) */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-600 rounded-lg flex items-center justify-center">
                <svg
                  className="w-4 h-4 text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Additional Information
                </h2>
                <p className="text-gray-600 text-sm">Type-specific details</p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {mappedInvoice.type === "manufacturing" && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Transport Name
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.transportName}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Vehicle Number
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.vehicleRegistrationNo}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Date of Supply
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.dateOfSupply
                        ? new Date(
                            mappedInvoice.dateOfSupply
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Place of Supply
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.placeOfSupply}
                    </p>
                  </div>
                </>
              )}
              {mappedInvoice.type === "service" && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Site Engineer
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.siteEngineerName}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Site Visit Day
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.siteVisitDay
                        ? new Date(
                            mappedInvoice.siteVisitDay
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                </>
              )}
              {mappedInvoice.type === "trading" && (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Transport Name
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.transportName}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Vehicle Number
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.vehicleRegistrationNo}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Date of Supply
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.dateOfSupply
                        ? new Date(
                            mappedInvoice.dateOfSupply
                          ).toLocaleDateString()
                        : "N/A"}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                      <h3 className="text-sm font-semibold text-gray-700">
                        Place of Supply
                      </h3>
                    </div>
                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                      {mappedInvoice.placeOfSupply}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Item Details Section (Themed) */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Item Details
                </h2>
                <p className="text-gray-600 text-sm">
                  {invoiceItems.length} items in this invoice
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <CrmInvoiceItemTable
              columns={mappedInvoice.type === "trading" ? cols2 : cols1}
              data={invoiceItems}
              isLoading={loadingItems}
              onAddItem={() => navigate("add-items")}
            />
          </div>
        </div>
      </div>
    </div>
  );
}