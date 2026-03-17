import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Invoice } from "@/types/crm_invoice";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { manufacturingColumns } from "./manufacturingCols";
import { CrmInvoiceItemTable } from "@/components/tables/crmInvoiceItemDetails";
import { tradingColumns } from "./tradingCols";
import { useEffect, useState } from "react";
import {
  getInvoiceWithPaymentsById,
  getInvoiceItems,
  getInvoicePayments,
  createInvoicePayment,
  updateInvoicePayment,
  deleteInvoicePayment,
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
import { InvoicePaymentTable } from "@/components/tables/invoicePaymentTable";
import { paymentColumns } from "./paymentCols";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatCurrency } from "@/lib/utils";
import {
  ArrowLeft,
  FileText,
  Truck,
  QrCode,
  Upload,
  Package,
  DollarSign,
  Banknote,
  X,
  Loader2,
} from "lucide-react"; // Added icons

export default function InvoiceInfoMain() {
  // --- States and Hooks (Unchanged) ---
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [invoiceItems, setInvoiceItems] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingItems, setLoadingItems] = useState(true);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const [isEwayOpen, setIsEwayOpen] = useState(false);
  const [ewayNo, setEwayNo] = useState("");

  const [isChallanOpen, setIsChallanOpen] = useState(false);
  const [challanFile, setChallanFile] = useState<File | null>(null);

  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [currentPayment, setCurrentPayment] = useState<any>(null);
  const [paymentAmount, setPaymentAmount] = useState<string>("");
  const [paymentDate, setPaymentDate] =
    useState<string>(new Date().toISOString().split("T")[0]);
  const [paymentMethod, setPaymentMethod] = useState<string>("CASH");
  const [transactionId, setTransactionId] = useState<string>("");
  const [isSubmittingPayment, setIsSubmittingPayment] = useState(false);

  // --- Payment Dialog Logic (Unchanged) ---
  function openDialogForEdit(rowData: any) {
    console.log("Editing payment:", rowData);
    setCurrentPayment(rowData);
    setPaymentAmount(String(rowData.payment_received || ""));
    setPaymentDate(
      rowData.received_date
        ? new Date(rowData.received_date).toISOString().split("T")[0]
        : new Date().toISOString().split("T")[0]
    );
    setPaymentMethod(rowData.payment_method || "CASH");
    setTransactionId(rowData.transaction_id || "");
    setIsPaymentDialogOpen(true);
  }

  function openDialogForAdd() {
    console.log("Opening dialog to add new payment");
    setCurrentPayment(null);
    const balanceDue =
      (invoice?.invoice_total ?? 0) -
      (payments?.reduce((sum, p) => sum + parseFloat(p.payment_received), 0) ||
        0);
    setPaymentAmount(balanceDue > 0 ? String(balanceDue) : "");
    setPaymentDate(new Date().toISOString().split("T")[0]);
    setPaymentMethod("CASH");
    setTransactionId("");
    setIsPaymentDialogOpen(true);
  }

  const handlePaymentSubmit = async () => {
    if (!paymentAmount || parseFloat(paymentAmount) <= 0) {
      toast.error("Please enter a valid payment amount");
      return;
    }
    if (!paymentDate) {
      toast.error("Please enter a payment date");
      return;
    }
    if (!paymentMethod) {
      toast.error("Please select a payment method");
      return;
    }

    setIsSubmittingPayment(true);
    try {
      console.log("Processing payment submission for invoice:", id);
      const paymentData = {
        payment_received: parseFloat(paymentAmount),
        received_date: paymentDate,
        payment_method: paymentMethod,
        transaction_id: transactionId || null,
      };
      console.log("Payment data:", paymentData);

      if (currentPayment) {
        await updateInvoicePayment(currentPayment.id, paymentData);
        toast.success("Payment updated successfully!");
      } else {
        await createInvoicePayment({
          invoice_id: Number(id),
          ...paymentData,
        });
        toast.success("Payment recorded successfully!");
      }
      setIsPaymentDialogOpen(false);
      await fetchPayments();
      await fetchInvoice();
    } catch (error: any) {
      console.error("Error with payment:", error);
      toast.error(
        `Failed to ${
          currentPayment ? "update" : "record"
        } payment: ${error.message || "Unknown error"}`
      );
    } finally {
      setIsSubmittingPayment(false);
    }
  };

  const handleDeletePayment = async (paymentId: string) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) {
      return;
    }
    try {
      console.log("Deleting payment:", paymentId);
      await deleteInvoicePayment(paymentId);
      toast.success("Payment deleted successfully!");
      await fetchPayments();
      await fetchInvoice();
    } catch (error: any) {
      console.error("Error deleting payment:", error);
      toast.error(`Failed to delete payment: ${error.message}`);
    }
  };

  // --- Other Handlers (Unchanged) ---
  const handleEwaySubmit = async () => {
    if (!ewayNo.trim()) {
      toast.error("Please enter an E-way number");
      return;
    }
    try {
      await updateInvoiceEwayNo(id!, ewayNo);
      if (invoice) setInvoice({ ...invoice, eway_no: ewayNo });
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

  // --- Data Fetching (Unchanged) ---
  const fetchInvoice = async () => {
    try {
      setLoading(true);
      console.log("Fetching invoice with payments, ID:", id);
      const data = await getInvoiceWithPaymentsById(id!);
      console.log("Invoice with payments data:", data);
      setInvoice(data);
    } catch (error) {
      console.error("Error fetching invoice with payments:", error);
      toast.error("Failed to fetch invoice details");
    } finally {
      setLoading(false);
    }
  };

  const fetchInvoiceItems = async () => {
    try {
      setLoadingItems(true);
      const data = await getInvoiceItems(Number(id));
      setInvoiceItems(data || []);
    } catch (error) {
      console.error("Error fetching invoice items:", error);
      toast.error("Failed to fetch invoice items");
    } finally {
      setLoadingItems(false);
    }
  };

  const fetchPayments = async () => {
    try {
      setLoadingPayments(true);
      console.log("Fetching payments for invoice:", id);
      const data = await getInvoicePayments(Number(id));
      console.log("Payments data received:", data);
      setPayments(data || []);
    } catch (error) {
      console.error("Error fetching payments:", error);
      toast.error("Failed to fetch payment history");
    } finally {
      setLoadingPayments(false);
    }
  };

  // --- Effects (Unchanged) ---
  useEffect(() => {
    if (id) {
      fetchInvoice();
      fetchInvoiceItems();
      fetchPayments();
    }
  }, [id]);

  useEffect(() => {
    const refresh = searchParams.get("refresh");
    if (refresh === "true" && id) {
      setRefreshTrigger((prev) => prev + 1);
      navigate(`/invoice/information/${id}`, { replace: true });
    }
  }, [searchParams, id, navigate]);

  useEffect(() => {
    if (refreshTrigger > 0 && id) {
      fetchInvoiceItems();
    }
  }, [refreshTrigger, id]);

  // --- Item Deletion (Unchanged) ---
  function onEdit(_id: string): void {}

  function onDelete(id: string): void {
    if (window.confirm("Are you sure you want to delete this invoice item?")) {
      deleteInvoiceItem(id);
    }
  }

  const deleteInvoiceItem = async (id: string) => {
    try {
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

  // --- Data Mapping (Unchanged) ---
  const mappedInvoice: Invoice = {
    id: invoice?.id?.toString() || "",
    type: (invoice as any)?.invoice_type?.toLowerCase() as any,
    customerName: (invoice as any)?.customer_name || "",
    address: (invoice as any)?.customer_address || "",
    customerGstin: (invoice as any)?.customer_gstin || "",
    orderDetails: (invoice as any)?.order_details || "",
    invoiceNo: (invoice as any)?.invoice_no || "",
    date: (invoice as any)?.invoice_date || "",
    dueDate: (invoice as any)?.due_date
      ? new Date((invoice as any)?.due_date).toISOString().split("T")[0]
      : "",
    status: (invoice as any)?.payment_status || "PENDING",
    reverseCharge: Boolean((invoice as any)?.reverse_charge),
    invoice_total: (invoice as any)?.invoice_total || 0,
    totalInvoiceAmount: (invoice as any)?.invoice_total || 0,
    itemDetails: invoiceItems,
    transportName: (invoice as any)?.transport_name || "",
    vehicleRegistrationNo: (invoice as any)?.vehicle_registration_no || "",
    dateOfSupply: (invoice as any)?.date_of_supply || "",
    placeOfSupply: (invoice as any)?.place_of_supply || "",
    siteEngineerName: (invoice as any)?.site_engineer_name || "",
    siteVisitDay: (invoice as any)?.site_engineer_visit_date || "",
    billingAddress: (invoice as any)?.customer_address || "",
    shippingAddress: (invoice as any)?.customer_address || "",
  };

  const cols1 = manufacturingColumns(onEdit, onDelete);
  const cols2 = tradingColumns(onEdit, onDelete);
  const cols3 = paymentColumns(openDialogForEdit, handleDeletePayment);

  const totalPaid =
    payments?.reduce((sum, p) => sum + parseFloat(p.payment_received), 0) || 0;
  const balanceDue = mappedInvoice.invoice_total - totalPaid;

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Invoice...
                </h1>
                <p className="text-gray-600 mt-1">
                  Please wait while we fetch the details
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
                <p className="text-gray-600">Loading details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Error State ---
  if (!invoice) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Invoice
                </h1>
                <p className="text-gray-600 mt-1">
                  This invoice could not be found.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex flex-col justify-center items-center h-64">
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
                <p className="text-red-600 font-medium mb-4">
                  Invoice not found
                </p>
                <Button
                  onClick={() => navigate(-1)}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  Go Back
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className=" border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => navigate(-1)}
                className="w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center justify-center transition-all duration-200"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <FileText className="w-6 h-6 text-white" />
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

      {/* Themed Dialogs */}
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
          <div className="p-6">
            <Input
              placeholder="Enter E-way No."
              value={ewayNo}
              onChange={(e) => setEwayNo(e.target.value)}
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setIsEwayOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleEwaySubmit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isChallanOpen} onOpenChange={setIsChallanOpen}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-purple-500 to-indigo-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <Upload className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  Upload Delivery Challan (PDF)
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
          <div className="p-6">
            <Input
              type="file"
              accept="application/pdf"
              onChange={(e) => setChallanFile(e.target.files?.[0] || null)}
              className="border-gray-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-100 file:text-purple-700 hover:file:bg-purple-200"
            />
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setIsChallanOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleChallanSubmit}
              className="bg-gradient-to-r from-purple-500 to-indigo-600 text-white hover:from-purple-600 hover:to-indigo-700"
            >
              Upload
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog
        open={isPaymentDialogOpen}
        onOpenChange={setIsPaymentDialogOpen}
      >
        <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-2xl">
          <DialogHeader className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-white" />
                </div>
                <DialogTitle className="text-lg font-semibold text-white">
                  {currentPayment ? "Edit Payment" : "Add Payment"}
                </DialogTitle>
              </div>
              <button
                onClick={() => setIsPaymentDialogOpen(false)}
                className="text-white hover:bg-white/20 rounded-lg p-1 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </DialogHeader>
          <div className="p-6 space-y-4">
            <div className="space-y-2">
              <label
                htmlFor="payment-amount"
                className="text-sm font-semibold text-gray-700"
              >
                Payment Amount (₹)
              </label>
              <Input
                id="payment-amount"
                type="number"
                step="0.01"
                placeholder="Enter amount"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="payment-date"
                className="text-sm font-semibold text-gray-700"
              >
                Payment Date
              </label>
              <Input
                id="payment-date"
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
            <div className="space-y-2">
              <label
                htmlFor="payment-method"
                className="text-sm font-semibold text-gray-700"
              >
                Payment Method
              </label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                <SelectTrigger id="payment-method" className="border-gray-300">
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CASH">Cash</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Bank Transfer</SelectItem>
                  <SelectItem value="CHEQUE">Cheque</SelectItem>
                  <SelectItem value="ONLINE">Online Payment</SelectItem>
                  <SelectItem value="CREDIT_CARD">Credit Card</SelectItem>
                  <SelectItem value="OTHER">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label
                htmlFor="transaction-id"
                className="text-sm font-semibold text-gray-700"
              >
                Transaction ID (optional)
              </label>
              <Input
                id="transaction-id"
                placeholder="Enter transaction ID"
                value={transactionId}
                onChange={(e) => setTransactionId(e.target.value)}
                className="border-gray-300 focus:border-green-500 focus:ring-green-500"
              />
            </div>
          </div>
          <DialogFooter className="bg-gray-50 px-6 py-4">
            <Button
              variant="outline"
              onClick={() => setIsPaymentDialogOpen(false)}
              disabled={isSubmittingPayment}
            >
              Cancel
            </Button>
            <Button
              onClick={handlePaymentSubmit}
              className="gap-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white hover:from-green-700 hover:to-emerald-700"
              disabled={isSubmittingPayment}
            >
              {isSubmittingPayment && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {isSubmittingPayment
                ? "Processing..."
                : currentPayment
                ? "Update Payment"
                : "Add Payment"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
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
                  Customer and invoice details
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    Invoice No
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.invoiceNo}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {mappedInvoice.date}
                </p>
              </div>
              {"address" in mappedInvoice && mappedInvoice.address && (
                <div className="col-span-1 md:col-span-2 space-y-2">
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
              {"billingAddress" in mappedInvoice &&
                mappedInvoice.billingAddress && (
                  <>
                    <div className="col-span-1 md:col-span-2 space-y-2">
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
                    <div className="col-span-1 md:col-span-2 space-y-2">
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

        {/* Payment Summary Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Total Amount
            </span>
            <span className="text-3xl font-bold text-gray-900 mt-2">
              {formatCurrency(mappedInvoice.invoice_total)}
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Amount Paid
            </span>
            <span className="text-3xl font-bold text-green-600 mt-2">
              {formatCurrency(totalPaid)}
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Balance Due
            </span>
            <span className="text-3xl font-bold text-red-600 mt-2">
              {formatCurrency(balanceDue)}
            </span>
          </div>
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-6 flex flex-col">
            <span className="text-sm font-semibold text-gray-500 uppercase">
              Status
            </span>
            <div className="mt-2">
              <span
                className={`inline-flex items-center px-4 py-2 rounded-lg text-base font-bold capitalize ${
                  mappedInvoice.status === "PAID"
                    ? "bg-green-100 text-green-800"
                    : mappedInvoice.status === "PAID_LATE"
                    ? "bg-yellow-100 text-yellow-800"
                    : mappedInvoice.status === "PARTIALLY_PAID"
                    ? "bg-blue-100 text-blue-800"
                    : mappedInvoice.status === "OVERDUE"
                    ? "bg-red-100 text-red-800"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {mappedInvoice.status.replace("_", " ")}
              </span>
            </div>
            {mappedInvoice.dueDate && (
               <span className="text-sm text-gray-500 mt-2">
                Due: {mappedInvoice.dueDate}
              </span>
            )}
          </div>
        </div>

        {/* Additional Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Truck className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Additional Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Type-specific details for the invoice
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                        Vehicle No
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
                      {mappedInvoice.dateOfSupply}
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
                      {mappedInvoice.siteVisitDay}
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
                        Vehicle No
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
                      {mappedInvoice.dateOfSupply}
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

        {/* Item Details Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Package className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Item Details
                </h2>
                <p className="text-gray-600 text-sm">
                  Items included in this invoice
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <CrmInvoiceItemTable
              columns={
                mappedInvoice.type === "trading" ? cols2 : cols1
              }
              data={invoiceItems}
              isLoading={loadingItems}
              onAddItem={() =>
                navigate(`/invoice/information/${id}/add-item`)
              }
            />
          </div>
        </div>

        {/* Payment History Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Banknote className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  Payment History
                </h2>
                <p className="text-gray-600 text-sm">
                  Record of all payments received
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <InvoicePaymentTable
              columns={cols3}
              data={payments}
              isLoading={loadingPayments}
              onAddItem={openDialogForAdd}
              addText="Add Payment"
            />
          </div>
        </div>
      </div>
    </div>
  );
}