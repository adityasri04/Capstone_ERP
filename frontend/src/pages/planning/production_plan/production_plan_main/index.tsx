import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { PPTable } from "@/components/tables/ppTable";
import { PP } from "@/types/planning_PP";
import { getAllBomForProductionPlan } from "@/lib/api";
import { toast } from "sonner";

export default function PPMain() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PP[]>([]);

  useEffect(() => {
    fetchBoms();
  }, []);

  async function fetchBoms() {
    try {
      setLoading(true);
      const boms = await getAllBomForProductionPlan();
      console.log("Fetched BOMs:", boms); // Debug log
      
      // Transform the BOM data into PP format
      const formattedData = boms.map((bom: any) => {
        
        let status: 'pending' | 'completed' | 'in_progress' = 'pending';
        if (bom.plan_count > 0) {
          status = bom.completed_plans === bom.plan_count 
            ? 'completed' 
            : bom.completed_plans > 0 ? 'in_progress' : 'pending';
        }

        return {
          id: bom.bom_id,
          bom_id: bom.bom_id,
          SO_id: bom.sales_order_id,
          customer_name: bom.customer_name,
          company_name: bom.company_name,
          product_name: bom.product_name || `Products: ${bom.product_count}`,
          plan_name: `${bom.customer_name}'s Order`,
          steps_count: bom.plan_count || 0,
          completed_steps: bom.completed_plans || 0,
          status,
          plan_start_date: bom.so_date,
          plan_end_date: bom.proposed_delivery_date
        };
      });

      console.log("Formatted data:", formattedData); // Debug log
      setData(formattedData);
    } catch (error) {
      console.error("Error fetching BOMs:", error);
      toast.error("Failed to load production plans");
    } finally {
      setLoading(false);
    }
  }

  function onEdit(id: string) {
    console.log("Navigating to BOM with ID:", id); // Debug log
    navigate(`/planning/production-plan/bom/${id}`);
  }

  function onDelete(_id: string) {
    toast.error("Delete functionality not implemented yet");
  }

  const cols = columns(onEdit, onDelete);

  const totalPlans = data.length;
  const completedPlans = data.filter(p => p.status === 'completed').length;
  const inProgressPlans = data.filter(p => p.status === 'in_progress').length;
  const pendingPlans = data.filter(p => p.status === 'pending').length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Production Plan</h1>
                <p className="text-gray-600 mt-1">Production Planning & Scheduling</p>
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
                    <div className="text-sm font-medium text-blue-700">Total Plans</div>
                    <div className="text-xl font-bold text-blue-900">{totalPlans}</div>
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
                    <div className="text-sm font-medium text-green-700">Completed</div>
                    <div className="text-xl font-bold text-green-900">{completedPlans}</div>
                  </div>
                </div>
              </div>
              <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-purple-700">In Progress</div>
                    <div className="text-xl font-bold text-purple-900">{inProgressPlans}</div>
                  </div>
                </div>
              </div>
              <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/>
                    </svg>
                  </div>
                  <div>
                    <div className="text-sm font-medium text-orange-700">Pending</div>
                    <div className="text-xl font-bold text-orange-900">{pendingPlans}</div>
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
            <PPTable
              columns={cols}
              data={data || []}
              isLoading={loading}
            />
          </div>
        </div>
      </div>
    </div>
  );
}