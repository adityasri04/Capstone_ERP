import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FileText,
  ArrowLeft,
  CheckCircle,
  User,
  Package,
  Shield,
  Loader2,
} from "lucide-react";
import { ClosedOrder } from "@/types/crm_closedorder";
import { ClosedItemsTable } from "@/components/tables/crmClosedOrderItemsTable";
import { columns } from "./columns";
import { DealerEndCustomerSelector } from "@/components/dealer-end-customer-selector";
import {
  getClosedOrderById,
  getSCOrderItems,
  deleteSCOrderItem,
  updateSalesOrder,
} from "@/lib/api";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export default function CRMClosedOrderInfo() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [closedOrder, setClosedOrder] = useState<ClosedOrder | null>(null);
  const [items, setItems] = useState<any[]>([]);
  const [itemsMasterList, setItemsMasterList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [itemsLoading, setItemsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const row = await getClosedOrderById(id);
        if (row) {
          setClosedOrder({
            sales_order_id: String(row.sales_closed_order_id),
            customer_name: row.customer_name,
            proposed_delivery_date: row.proposed_delivery_date,
            delivery_challan: row.delivery_challan,
            payment_method: row.payment_method,
            delivery_by: row.delivery_by,
            date: row.date,
            address: row.address,
            price_basis: row.price_basis,
            delivery_schedule: row.delivery_schedule,
            payment_terms: row.payment_terms,
            transportation: row.transportation,
            warranty_period: row.warranty_period,
            expected_delivery_date: row.proposed_delivery_date,
            dealer_name: row.dealer_name,
            end_customer_name: row.end_customer_name,
          } as any);
        }
      } catch (err: any) {
        console.error("Error fetching closed order:", err);
        toast.error(
          err?.response?.data?.message || "Failed to load closed order"
        );
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchItems();
      fetchItemsMaster();
    }
  }, [id]);

  const fetchItems = async () => {
    try {
      setItemsLoading(true);
      const itemsData = await getSCOrderItems(id!);
      setItems(itemsData);
    } catch (error) {
      console.error("Error fetching items:", error);
      toast.error("Failed to fetch items");
    } finally {
      setItemsLoading(false);
    }
  };

  const fetchItemsMaster = async () => {
    try {
      const { getInventoryItems } = await import("@/lib/api");
      const [raw, pack, finished, packed, standard, internal, sub, semi] =
        await Promise.all([
          getInventoryItems({ item_type_id: 1, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 7, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 5, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 8, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 2, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 3, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 4, inventory_type_id: 4 }).catch(
            () => []
          ),
          getInventoryItems({ item_type_id: 6, inventory_type_id: 4 }).catch(
            () => []
          ),
        ]);
      setItemsMasterList([
        ...raw,
        ...pack,
        ...finished,
        ...packed,
        ...standard,
        ...internal,
        ...sub,
        ...semi,
      ]);
    } catch (error) {
      console.error("Error fetching inventory items:", error);
    }
  };

  const handleEditItem = (itemId: string) => {
    navigate(`/crm/closed-order/information/${id}/edit-item/${itemId}`);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await deleteSCOrderItem(itemId);
      toast.success("Item deleted successfully");
      fetchItems();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to delete item");
    }
  };

  const handleEndCustomerChange = async (value: string) => {
    if (!id || !closedOrder) return;
    try {
      await updateSalesOrder(id, { ...closedOrder, end_customer_name: value });
      toast.success("End customer updated successfully");
      const row = await getClosedOrderById(id);
      if (row) {
        setClosedOrder({
          ...closedOrder,
          end_customer_name: value,
        } as any);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to update end customer");
    }
  };

  const cols = columns(handleEditItem, handleDeleteItem);

  /* ----------------------------- Loading state ---------------------------- */
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-blue-600 rounded-lg flex items-center justify-center mb-4">
          <Loader2 className="w-8 h-8 text-white animate-spin" />
        </div>
        <h1 className="text-xl font-semibold text-gray-700">
          Loading Closed Order Details...
        </h1>
      </div>
    );
  }

  /* ----------------------------- Empty state ------------------------------ */
  if (!closedOrder) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 bg-red-600 rounded-lg flex items-center justify-center mb-4">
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
              d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-gray-700 font-medium mb-2">
          Closed Order Not Found
        </p>
        <Button
          onClick={() => navigate(-1)}
          className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
        >
          Go Back
        </Button>
      </div>
    );
  }

  /* ----------------------------- Page Layout ------------------------------ */
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="w-10 h-10 bg-white border border-gray-200 hover:bg-gray-50 rounded-lg flex items-center justify-center transition-all"
            >
              <ArrowLeft className="w-5 h-5 text-gray-700" />
            </button>
            <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Closed Order Details
              </h1>
              <p className="text-gray-600 mt-1">
                Order #{closedOrder.sales_order_id}
              </p>
            </div>
          </div>

          <Link
            to={`/crm/closed-order/information/${id}/invoice`}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white py-2.5 px-4 rounded-lg shadow-md hover:from-purple-700 hover:to-indigo-700 transition-all"
          >
            <FileText className="w-5 h-5" />
            View Invoices
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="p-8 space-y-8">
        {/* General Information */}
        <CardSection
          title="General Information"
          subtitle="Customer and order details"
          icon={<User className="w-4 h-4 text-white" />}
          iconBg="bg-blue-600"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Field label="Sales Order ID">{closedOrder.sales_order_id}</Field>
            <Field label="Customer Name">{closedOrder.customer_name}</Field>
            <Field label="Proposed Delivery Date">
              {closedOrder.proposed_delivery_date}
            </Field>
            <Field label="Delivery Challan">
              {closedOrder.delivery_challan || "-"}
            </Field>
            <Field label="Payment Method">
              {closedOrder.payment_method || "-"}
            </Field>
            <Field label="Delivery By">
              {closedOrder.delivery_by || "-"}
            </Field>
            <Field label="Date">{closedOrder.date}</Field>
            <Field label="Expected Delivery Date">
              {closedOrder.expected_delivery_date || "-"}
            </Field>
            <Field label="Address" full>
              {closedOrder.address || "-"}
            </Field>
            
            {/* End Customer Selector */}
            <div className="md:col-span-3">
              <DealerEndCustomerSelector
                endCustomerValue={(closedOrder as any)?.end_customer_name}
                onEndCustomerChange={handleEndCustomerChange}
              />
            </div>
          </div>
        </CardSection>

        {/* Additional Information */}
        <CardSection
          title="Additional Information"
          subtitle="Terms and conditions"
          icon={<Shield className="w-4 h-4 text-white" />}
          iconBg="bg-indigo-600"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Field label="Price Basis">{closedOrder.price_basis || "-"}</Field>
            <Field label="Delivery Schedule">
              {closedOrder.delivery_schedule || "-"}
            </Field>
            <Field label="Payment Terms">
              {closedOrder.payment_terms || "-"}
            </Field>
            <Field label="Transportation">
              {closedOrder.transportation || "-"}
            </Field>
            <Field label="Warranty Period" full>
              {closedOrder.warranty_period || "-"}
            </Field>
          </div>
        </CardSection>

        {/* Items */}
        <CardSection
          title="Items List"
          subtitle="Products included in this order"
          icon={<Package className="w-4 h-4 text-white" />}
          iconBg="bg-green-600"
        >
          <ClosedItemsTable
            columns={cols as any}
            data={items as any}
            isLoading={itemsLoading}
            addText="Add Item"
            closedOrderId={id!}
            itemsMasterList={itemsMasterList}
            onItemAdded={fetchItems}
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
  full,
}: {
  label: string;
  children: React.ReactNode;
  full?: boolean;
}) {
  return (
    <div className={`space-y-2 ${full ? "md:col-span-2" : ""}`}>
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 bg-blue-600 rounded-full" />
        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
      </div>
      <p className="text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
        {children}
      </p>
    </div>
  );
}
