import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { columns } from "./columns";
import { CrmSalesOrderTable } from "@/components/tables/crmSalesOrderTable";
import { SalesOrder } from "@/types/crm_salesorder";
import { deleteSalesOrder, getSalesOrders } from "@/lib/api";
import { toast } from "sonner";

export default function SalesOrderMain() {
  const navigate = useNavigate();
  const [data, setData] = useState<SalesOrder[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  const load = async () => {
    setLoading(true);
    try {
      const rows = await getSalesOrders();
      const mapped: SalesOrder[] = (rows || []).map((r: any) => ({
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
      }));
      setData(mapped);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to fetch sales orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleEdit = (id: string) => {
    navigate(`/crm/sales-order/edit/${id}`);
  };

  const onDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this sales order? This action cannot be undone.")) {
      try {
        await deleteSalesOrder(id);
        toast.success("Sales order deleted successfully");
        await load();
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Failed to delete sales order");
      }
    }
  };

  const cols = columns(handleEdit, onDelete) as any;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Sales Orders
              </h1>
              <p className="text-gray-600 mt-1">Manage and track all sales orders</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Sales Orders List</h2>
                <p className="text-gray-600 text-sm">View and manage all sales orders</p>
              </div>
            </div>
          </div>
          
          <div className="p-8">
            <CrmSalesOrderTable 
              columns={cols} 
              data={data} 
              isLoading={loading} 
              onAddItem={() => navigate("add")}
              addText="Add Sales Order"
            />
          </div>
        </div>
      </div>
    </div>
  );
}