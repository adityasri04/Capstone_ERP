import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { CrmClosedOrderTable } from "@/components/tables/crmClosedTable";
import { ClosedOrder } from "@/types/crm_closedorder";
import { deleteSalesOrder, getClosedOrders } from "@/lib/api";
import { toast } from "sonner";
import { CheckCircle, TrendingUp, Package, Calendar } from "lucide-react";

export default function ClosedOrderMain() {
  const navigate = useNavigate();
  const [data, setData] = useState<ClosedOrder[]>([]);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const rows = await getClosedOrders();
      const mapped: ClosedOrder[] = (rows || []).map((r: any) => ({
        sales_order_id: String(r.sales_closed_order_id),
        customer_name: r.customer_name,
        proposed_delivery_date: r.proposed_delivery_date,
        delivery_challan: r.delivery_challan,
        payment_method: r.payment_method,
        delivery_by: r.delivery_by,
        date: r.date,
        address: r.address,
        price_basis: r.price_basis,
        delivery_schedule: r.delivery_schedule,
        payment_terms: r.payment_terms,
        transportation: r.transportation,
        warranty_period: r.warranty_period,
        expected_delivery_date: r.proposed_delivery_date,
      }));
      setData(mapped);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to fetch closed orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleEdit = (id: string) => {
    navigate(`/crm/closed-order/edit/${id}`);
  };

  const onDelete = async (id: string) => {
    try {
      await deleteSalesOrder(id);
      toast.success("Deleted successfully");
      navigate("/crm/sales-order");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Delete failed");
    }
  };
  
  const cols = columns(handleEdit, onDelete) as any;

  // Calculate statistics
  const thisMonthOrders = data.filter(order => {
    const orderDate = new Date(order.date);
    const now = new Date();
    return orderDate.getMonth() === now.getMonth() && 
           orderDate.getFullYear() === now.getFullYear();
  }).length;

  const thisWeekOrders = data.filter(order => {
    const orderDate = new Date(order.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return orderDate >= weekAgo;
  }).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Closed Orders</h1>
                <p className="text-gray-600 mt-1">View and manage completed sales orders</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Closed Orders */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Closed Orders</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{data.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Package className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* This Month */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Month</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{thisMonthOrders}</p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* This Week */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-3xl font-bold text-gray-900 mt-2">{thisWeekOrders}</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="px-8 pb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Table Header */}
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200 px-6 py-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-green-600 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Order List</h3>
                <p className="text-sm text-gray-600">All completed and delivered orders</p>
              </div>
            </div>
          </div>

          {/* Table Content */}
          <div className="p-6">
            <CrmClosedOrderTable 
              columns={cols} 
              data={data} 
              isLoading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}