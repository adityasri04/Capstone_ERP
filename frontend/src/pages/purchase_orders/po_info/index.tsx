import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Pencil, Package, FileText, Truck } from "lucide-react";
import { PurchaseOrder, PurchaseOrderItem } from "@/types/purchase_order";
import { POItemsTable } from "@/components/tables/POItemsTable";
import {
  getPurchaseOrderById,
  getPOItems,
  getPOTotal,
  updatePurchaseOrderStatus,
  updatePurchaseOrderGst,
} from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { columns } from "./columns";

export default function PurchaseOrdersInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [, setUpdatingStatus] = useState(false);
  const [purchaseOrder, setPurchaseOrder] = useState<PurchaseOrder | null>(null);
  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [orderTotal, setOrderTotal] = useState<number>(0);
  const [isEditingGst, setIsEditingGst] = useState(false);
  const [gstValue, setGstValue] = useState("");

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const [poData, itemsData] = await Promise.all([
        getPurchaseOrderById(id),
        getPOItems(id),
      ]);
      setPurchaseOrder(poData);
      setItems(itemsData || []);
      const totalResponse = await getPOTotal(id);
      setOrderTotal(totalResponse?.total || 0);
    } catch (error) {
      console.error("Error fetching purchase order data:", error);
      toast.error("Failed to fetch purchase order details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleEdit = () => {
    navigate(`/purchase-order/edit/${id}`);
  };

  const handleAddItem = () => {
    navigate(`/purchase-order/edit/${id}`);
  };

  const handleUpdateGst = async () => {
    try {
      const numericGst = parseFloat(gstValue);
      if (isNaN(numericGst)) {
        toast.error("Please enter a valid GST rate");
        return;
      }
      await updatePurchaseOrderGst(id!, numericGst);
      await fetchData();
      setIsEditingGst(false);
      toast.success("GST rate updated successfully");
    } catch (error) {
      console.error("Error updating GST rate:", error);
      toast.error("Failed to update GST rate");
    }
  };

  const handleTogglePOStatus = async () => {
    if (!id) return;
    try {
      setUpdatingStatus(true);
      const newStatus = purchaseOrder?.status === "Open" ? "Close" : "Open";
      await updatePurchaseOrderStatus(id, newStatus);
      toast.success(
        `Purchase Order ${
          newStatus === "Close" ? "closed" : "reopened"
        } successfully!`
      );
      setPurchaseOrder((prev) =>
        prev ? { ...prev, status: newStatus } : prev
      );
    } catch (error: any) {
      toast.error(
        error.message ||
          `Failed to ${purchaseOrder?.status === "Close" ? "close" : "reopen"} Purchase Order`
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const cols = columns(() => {}, () => {});

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center animate-pulse">
          <Package className="w-8 h-8 text-white" />
        </div>
        <p className="ml-4 text-gray-700 font-medium">
          Loading Purchase Order details...
        </p>
      </div>
    );
  }

  if (!purchaseOrder) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-red-600 rounded-lg flex items-center justify-center mb-4">
          <FileText className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-xl font-semibold text-gray-700">
          Purchase Order not found
        </h1>
        <Button
          onClick={() => navigate("/purchase-order")}
          className="mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
        >
          Back to Purchase Orders
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Purchase Order Details
              </h1>
              <p className="text-gray-600 mt-1">
                Manage and view all order information
              </p>
            </div>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button
              onClick={handleEdit}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg"
            >
              <Pencil className="w-4 h-4 mr-2" /> Edit
            </Button>
            <Button
              onClick={handleTogglePOStatus}
              className={`text-white shadow-lg ${
                purchaseOrder?.status === "Open"
                  ? "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                  : "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              }`}
            >
              {purchaseOrder?.status === "Open" ? "Close PO" : "Open PO"}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-8">
        {/* General Information */}
        <CardSection
          title="General Information"
          subtitle="Vendor and purchase order details"
          icon={<FileText className="w-4 h-4 text-white" />}
          iconBg="bg-blue-600"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Field label="PO No.">{purchaseOrder.po_no || "N/A"}</Field>
            <Field label="Vendor Name">{purchaseOrder.vendor_name}</Field>
            <Field label="Vendor Code">{purchaseOrder.vendor_code || "N/A"}</Field>
            <Field label="Address">{purchaseOrder.address || "N/A"}</Field>
            <Field label="Email">{purchaseOrder.email_id || "N/A"}</Field>
            <Field label="GSTIN">{purchaseOrder.gstin || "N/A"}</Field>
            <Field label="Price Basis">{purchaseOrder.price_basis || "N/A"}</Field>
            <Field label="Delivery Schedule">
              {purchaseOrder.delivery_schedule
                ? new Date(purchaseOrder.delivery_schedule).toLocaleDateString()
                : "N/A"}
            </Field>
            <Field label="Payment Terms">
              {purchaseOrder.payment_terms || "N/A"}
            </Field>
            <Field label="Transportation">
              {purchaseOrder.transportation || "N/A"}
            </Field>

            <Field label="Purchase Order Total (Before GST)">
              <span className="font-semibold text-lg">
                ₹
                {orderTotal
                  ? orderTotal.toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })
                  : "0.00"}
              </span>
            </Field>

            {/* GST Field */}
            <Field label="GST Rate">
              <div className="flex items-center gap-2">
                {isEditingGst ? (
                  <>
                    <input
                      type="number"
                      value={gstValue}
                      onChange={(e) => setGstValue(e.target.value)}
                      className="border rounded px-2 py-1 w-20 focus:ring focus:ring-blue-200"
                      step="0.01"
                      min="0"
                      max="100"
                    />
                    <span className="text-gray-700">%</span>
                    <Button
                      size="sm"
                      onClick={handleUpdateGst}
                      className="bg-gradient-to-r from-green-600 to-emerald-600 text-white"
                    >
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setIsEditingGst(false)}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <>
                    <span>{purchaseOrder.gst || 0}%</span>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setGstValue(purchaseOrder.gst?.toString() || "0");
                        setIsEditingGst(true);
                      }}
                    >
                      <Pencil className="w-3 h-3" />
                    </Button>
                  </>
                )}
              </div>
            </Field>

            <Field label="Grand Total (With GST)">
              <span className="font-semibold text-lg text-green-600">
                ₹
                {purchaseOrder.grand_total
                  ? Number(purchaseOrder.grand_total).toLocaleString("en-IN", {
                      minimumFractionDigits: 2,
                    })
                  : "0.00"}
              </span>
            </Field>
          </div>
        </CardSection>

        {/* Shipping Details */}
        <CardSection
          title="Shipping Details"
          subtitle="Consignee and contact information"
          icon={<Truck className="w-4 h-4 text-white" />}
          iconBg="bg-indigo-600"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Field label="Name">{purchaseOrder.shipping_name || "N/A"}</Field>
            <Field label="Address">
              {purchaseOrder.shipping_address || "N/A"}
            </Field>
            <Field label="Contact No.">
              {purchaseOrder.shipping_contact_no || "N/A"}
            </Field>
            <Field label="Email">
              {purchaseOrder.shipping_email_id || "N/A"}
            </Field>
          </div>
        </CardSection>

        {/* Items */}
        <CardSection
          title="Item Details"
          subtitle="Items included in this Purchase Order"
          icon={<Package className="w-4 h-4 text-white" />}
          iconBg="bg-green-600"
        >
          <POItemsTable
            columns={cols as any}
            data={items}
            isLoading={loading}
            onAddItem={handleAddItem}
            addText="Add Item"
          />
        </CardSection>
      </div>
    </div>
  );
}

/* ----------------------------- Reusable Components ----------------------------- */
function CardSection({
  title,
  subtitle,
  icon,
  iconBg,
  children,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  iconBg: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200 flex items-center gap-3">
        <div className={`w-8 h-8 ${iconBg} rounded-lg flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
          <p className="text-gray-600 text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="p-8">{children}</div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
      </div>
      <p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
        {children}
      </p>
    </div>
  );
}
