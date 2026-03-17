import { BOMTable } from "@/components/tables/bomTable";
import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { useEffect, useState } from "react";
import { getAllBoms, deleteBom } from "@/lib/api";
import { toast } from "sonner";

export default function BomMain() {
    const navigate = useNavigate();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const load = async () => {
        setLoading(true);
        try {
            const rows = await getAllBoms();
            const mapped = (rows || []).map((r: any) => ({
                id: r.bom_id,
                sales_id: r.sales_order_id,
                customer_name: r.customer_name,
                company_name: r.company_name,
                date: r.so_date ? new Date(r.so_date).toLocaleDateString() : '',
                order_date: r.order_date ? new Date(r.order_date).toLocaleDateString() : '',
            }));
            setData(mapped);
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Failed to fetch BOMs");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, []);

    function onEdit(id: string): void {
        navigate(`/planning/bom/edit/${id}`);
    }
    
    async function onDelete(id: string): Promise<void> {
        try {
            await deleteBom(id);
            toast.success("BOM deleted successfully");
            load(); // Reload the data after deletion
        } catch (err: any) {
            toast.error(err?.response?.data?.message || "Delete failed");
        }
    }

    const cols = columns(onEdit, onDelete);

    const totalBoms = data.length;
    const uniqueCustomers = new Set(data.map(b => b.customer_name)).size;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Bill of Materials</h1>
                                <p className="text-gray-600 mt-1">BOM Planning & Management</p>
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
                                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-purple-700">Customers</div>
                                        <div className="text-xl font-bold text-purple-900">{uniqueCustomers}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-green-700">Active Orders</div>
                                        <div className="text-xl font-bold text-green-900">{totalBoms}</div>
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
                        <BOMTable
                            columns={cols}
                            data={data || []}
                            onAddItem={() => navigate("add")}
                            isLoading={loading}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}