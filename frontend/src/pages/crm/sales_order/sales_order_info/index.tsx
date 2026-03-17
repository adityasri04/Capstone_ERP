import { Link, useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { SalesItemsTable } from "@/components/tables/crmSalesOrderItemsTable";
import { DealerEndCustomerSelector } from "@/components/dealer-end-customer-selector";
import {
  getSalesOrderById,
  closeSalesOrder,
  getSCOrderItems,
  createSCOrderItem,
  deleteSCOrderItem,
  updateSalesOrder,
  pushItemToInstallation,
  pushItemToQuality,
} from "@/lib/api";
import { columns } from "./columns";
import {
  ChevronsLeftRight,
  CheckCheck,
  FileText,
  CircleCheckBig,
  Pencil,
  Package,
} from "lucide-react";

export default function CRMSalesOrderInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [salesOrder, setSalesOrder] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [] = useState<any>(null);

  useEffect(() => {
    if (id) {
      fetchSalesOrder();
      fetchItems();
    }
  }, [id]);

  const fetchSalesOrder = async () => {
    try {
      const data = await getSalesOrderById(id!);
      setSalesOrder(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to fetch sales order");
    } finally {
      setLoading(false);
    }
  };

  const fetchItems = async () => {
    if (!id) return;
    setItemsLoading(true);
    try {
      const itemsData = await getSCOrderItems(id);
      if (itemsData) {
        const mappedItems = itemsData.map((item: any) => ({
          id: String(item.id),
          product_name: item.product_name,
          hsn_code: item.hsn_code,
          batch_no: item.batch_no,
          quantity: item.quantity,
          mrp: item.mrp,
          rate: item.rate,
          sgst: item.sgst,
          cgst: item.cgst,
          igst: item.igst,
          total_gst: item.total_gst_amount,
          amount: item.amount,
        }));
        setItems(mappedItems);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to fetch items");
    } finally {
      setItemsLoading(false);
    }
  };

  const handleClose = async () => {
    if (!window.confirm("Are you sure you want to close this order?")) return;
    try {
      if (!id) return;
      await closeSalesOrder(id);
      toast.success("Order closed successfully");
      navigate("/crm/sales-order");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to close order");
    }
  };

  const handleAddItem = async (newItem: any) => {
    if (!id) return;
    try {
      const quantity = parseInt(newItem.quantity);
      const rate = parseFloat(newItem.rate) || 0;
      const amount = quantity * rate;

      const itemData = {
        sales_order_id: parseInt(id),
        hsn_code: newItem.hsn_code,
        product_name: newItem.product_name,
        batch_no: newItem.batch_no || "",
        quantity: quantity,
        mrp: parseFloat(newItem.mrp) || 0,
        rate: rate,
        amount: amount,
        Item_code: newItem.item_code || newItem.product_name,
      };

      await createSCOrderItem(itemData);
      toast.success("Item added successfully");
      fetchItems();
      fetchSalesOrder();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to add item");
    }
  };

  const handleEditItem = (itemId: string) => {
    navigate(`/crm/sales-order/information/${id}/edit-item/${itemId}`);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await deleteSCOrderItem(itemId);
      toast.success("Item deleted successfully");
      fetchItems();
      fetchSalesOrder();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete item");
    }
  };

  const handleEdit = () => {
    if (!id) return;
    navigate(`/crm/sales-order/edit/${id}`);
  };

  const handleEndCustomerChange = async (value: string) => {
    if (!id || !salesOrder) return;
    try {
      await updateSalesOrder(id, { ...salesOrder, end_customer_name: value });
      toast.success("End customer updated successfully");
      fetchSalesOrder();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update end customer");
    }
  };

  const handlePushToQuality = async (item: any) => {
    if (!window.confirm(`Push ${item.product_name} to Quality?`)) return;
    try {
      await pushItemToQuality({
        product_name: item.product_name,
        hsn_code: item.hsn_code
      });
      toast.success("Item pushed to Quality successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to push item to quality");
    }
  };

  const handlePushToInstallation = async (item: any) => {
    if (!window.confirm(`Push ${item.product_name} to Installation?`)) return;
    try {
      await pushItemToInstallation({
        product_name: item.product_name,
        hsn_code: item.hsn_code
      });
      toast.success("Item pushed to Installation successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.error || "Failed to push item to installation");
    }
  };

  const cols = columns(handleEditItem, handleDeleteItem , handlePushToQuality,
    handlePushToInstallation);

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
          <p className="text-gray-600">Loading sales order details...</p>
        </div>
      </div>
    );
  }

  if (!salesOrder) {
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
          <p className="text-red-600 font-medium">Sales order not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6 flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <Package className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Sales Order Information
              </h1>
              <p className="text-gray-600 mt-1">
                Manage details of Order #{salesOrder.sales_order_id}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <Button
              onClick={handleEdit}
              className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              <Pencil className="w-4 h-4" /> Edit
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-yellow-500 to-orange-600 text-white hover:from-yellow-600 hover:to-orange-700 shadow-lg transition-all duration-200 hover:shadow-xl">
              <ChevronsLeftRight className="w-4 h-4" /> Start Production
            </Button>
            <Button className="gap-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white hover:from-green-600 hover:to-emerald-700 shadow-lg transition-all duration-200 hover:shadow-xl">
              <CheckCheck className="w-4 h-4" /> Production Complete
            </Button>
            <Link to={`/crm/sales-order/invoice?sales_order_id=${id}`}>
              <Button className="gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl">
                <FileText className="w-4 h-4" /> Invoice Table
              </Button>
            </Link>
            <Button
              onClick={handleClose}
              className="gap-2 bg-gradient-to-r from-red-500 to-red-600 text-white hover:from-red-600 hover:to-red-700 shadow-lg transition-all duration-200 hover:shadow-xl"
            >
              <CircleCheckBig className="w-4 h-4" /> Close Order
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-8">
        {/* General Info */}
        <CardSection
          title="General Information"
          subtitle="Customer and delivery details"
          iconColor="bg-blue-600"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <Field label="Sales Order ID">{salesOrder.sales_order_id}</Field>
            <Field label="Customer Name">{salesOrder.customer_name}</Field>
            <Field label="Proposed Delivery Date">{salesOrder.proposed_delivery_date}</Field>
            <Field label="Delivery Challan">{salesOrder.delivery_challan || "-"}</Field>
            <Field label="Payment Method">{salesOrder.payment_method || "-"}</Field>
            <Field label="Delivery By">{salesOrder.delivery_by || "-"}</Field>
            <Field label="Date">{salesOrder.date}</Field>
            <Field label="Address" full>{salesOrder.address || "-"}</Field>
            
            {/* End Customer Selector */}
            <div className="md:col-span-2 lg:col-span-4">
              <DealerEndCustomerSelector
                endCustomerValue={salesOrder?.end_customer_name}
                onEndCustomerChange={handleEndCustomerChange}
              />
            </div>
          </div>
        </CardSection>

        {/* Additional Info */}
        <CardSection
          title="Additional Information"
          subtitle="Terms, conditions and pricing"
          iconColor="bg-indigo-600"
          data={[
            { label: "Price Basis", value: salesOrder.price_basis },
            { label: "Delivery Schedule", value: salesOrder.delivery_schedule },
            { label: "Payment Terms", value: salesOrder.payment_terms },
            { label: "Transportation", value: salesOrder.transportation },
            { label: "Warranty Period", value: salesOrder.warranty_period },
            { label: "Total Amount", value: `₹${salesOrder.total}`, accent: "blue" },
            { label: "Total Amount with GST", value: `₹${salesOrder.grand_total}`, accent: "green", full: true },
          ]}
        />

        {/* Items List */}
        <CardSection
          title="Items List"
          subtitle="Products included in this order"
          iconColor="bg-purple-600"
        >
          <SalesItemsTable
            columns={cols as any}
            data={items}
            isLoading={itemsLoading}
            onAddItem={handleAddItem}
            salesOrderId={id}
          />
        </CardSection>
      </div>
    </div>
  );
}

/* --- Reusable Card Section Component --- */
function CardSection({ title, subtitle, iconColor, data, children }: any) {
  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className={`w-8 h-8 ${iconColor} rounded-lg flex items-center justify-center`}>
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
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <p className="text-gray-600 text-sm">{subtitle}</p>
          </div>
        </div>
      </div>

      <div className="p-8">
        {data ? (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {data.map((item: any, idx: number) => (
              <div
                key={idx}
                className={`space-y-2 ${item.full ? "md:col-span-2 lg:col-span-4" : ""}`}
              >
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">{item.label}</h3>
                </div>
                <p
                  className={`text-lg font-medium px-4 py-3 rounded-lg border ${
                    item.accent === "blue"
                      ? "bg-blue-50 text-blue-700 border-blue-200 font-semibold"
                      : item.accent === "green"
                      ? "bg-green-50 text-green-700 border-green-200 font-semibold"
                      : "bg-gray-50 text-gray-900"
                  }`}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function Field({ label, children, full }: { label: string; children: React.ReactNode; full?: boolean }) {
  return (
    <div className={`space-y-2 ${full ? "md:col-span-2 lg:col-span-4" : ""}`}>
      <div className="flex items-center space-x-2">
        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
      </div>
      <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
        {children}
      </p>
    </div>
  );
}
