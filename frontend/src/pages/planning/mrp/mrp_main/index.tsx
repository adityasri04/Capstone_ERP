import { useEffect, useState } from "react";
import { columns } from "./columns";
import { MRPMainTable } from "@/components/tables/MRPMainTable";
import { getAllBomsForMrp } from "@/lib/api";
import { toast } from "sonner";

interface BomForMrp {
  id: string;
  bom_id: string;
  sales_id: string;
  customer_name: string;
  company_name: string;
  so_date: string;
  order_date: string;
  products_count: number;
  allocated_items: number;
  pending_items: number;
  partially_allocated_items: number;
  total_items: number;
}

export default function mrpMain() {
  const [data, setData] = useState<BomForMrp[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchBoms();
  }, []);

  async function fetchBoms() {
    try {
      setLoading(true);
      setError(null);
      const boms = await getAllBomsForMrp();
      setData(boms);
    } catch (err: any) {
      setError(err.message || "Failed to fetch BOMs");
      toast.error("Failed to fetch BOMs");
    } finally {
      setLoading(false);
    }
  }

  const totalBoms = data.length;
  const totalItems = data.reduce((sum, bom) => sum + bom.total_items, 0);
  const allocatedItems = data.reduce((sum, bom) => sum + bom.allocated_items, 0);
  const pendingItems = data.reduce((sum, bom) => sum + bom.pending_items, 0);

  function onEdit(bomId: string): void {
    window.location.href = `/planning/mrp/information/${bomId}`;
  }

  function onDelete(bomId: string): void {
    console.log("Delete BOM:", bomId);
  }

  const cols = columns(onEdit, onDelete);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Material Requirements Planning</h1>
                <p className="text-gray-600 mt-1">MRP & Resource Allocation</p>
              </div>
            </div>

            {/* Stats Cards */}
            <div className="flex items-center space-x-4">
              <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-blue-700">Total BOMs</div>
                    <div className="text-xl font-bold text-blue-900">{totalBoms}</div>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M20 6h-2.18c.11-.31.18-.65.18-1a2.996 2.996 0 00-5.5-1.65l-.5.67-.5-.68C10.96 2.54 10.05 2 9 2 7.34 2 6 3.34 6 5c0 .35.07.69.18 1H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-5-2c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zM9 4c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1zm11 15H4v-2h16v2zm0-5H4V8h5.08L7 10.83 8.62 12 11 8.76l1-1.36 1 1.36L15.38 12 17 10.83 14.92 8H20v6z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-purple-700">Total Items</div>
                    <div className="text-xl font-bold text-purple-900">{totalItems}</div>
                  </div>
                </div>
              </div>
              <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-green-700">Allocated</div>
                    <div className="text-xl font-bold text-green-900">{allocatedItems}</div>
                  </div>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-orange-700">Pending</div>
                    <div className="text-xl font-bold text-orange-900">{pendingItems}</div>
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
            <MRPMainTable
              columns={cols as any}
              data={data}
              isLoading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
