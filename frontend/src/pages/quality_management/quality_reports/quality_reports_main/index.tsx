import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { qualityReportTable as QualityReportTable } from "@/components/tables/qualityReportMainTable";
import { useState } from "react";
import { useQuery } from "react-query";
import { getSalesOrdersWithCompletedItems } from "@/lib/api";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function QualityReportMain() {
    const navigate = useNavigate();
    const [isLoading] = useState(false);

    // Fetch sales orders with completed production items
    const { data: salesOrders, error } = useQuery(
        ["quality-reports-sales-orders"],
        getSalesOrdersWithCompletedItems,
        {
            onError: (err: any) => {
                toast.error(`Failed to fetch sales orders: ${err?.message || 'Unknown error'}`);
            }
        }
    );

    const cols = columns(onEdit, onDelete);

    function onEdit(id: string): void {
        navigate(`/quality-management/quality-reports/items/${id}`);
    }

    function onDelete(_id: string): void {
        // Not implementing delete functionality for quality reports
        toast.error("Delete functionality is not available for quality reports");
    }

    // Handle row click to navigate to items page
    // function handleRowClick(salesOrderId: number) {
    //     navigate(`/quality-management/quality-reports/items/${salesOrderId}`);
    // }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <h1 className="text-3xl font-bold text-gray-700">Quality Reports</h1>
                    </div>
                </div>
                <div className="p-8">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
                        <div className="flex flex-col items-center justify-center h-64">
                            <p className="text-red-500">Failed to load quality reports data.</p>
                            <button 
                                className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                                onClick={() => window.location.reload()}
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">
                                    Quality Reports
                                </h1>
                                <p className="text-gray-600 mt-1">Monitor and track quality inspection reports</p>
                            </div>
                        </div>
                        
                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Orders</div>
                                        <div className="text-xl font-bold text-blue-900">{salesOrders?.length ?? 0}</div>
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
                                        <div className="text-xl font-bold text-green-900">{salesOrders?.length ?? 0}</div>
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
                        {isLoading ? (
                            <div className="flex justify-center items-center h-64">
                                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                            </div>
                        ) : (
                            <QualityReportTable
                                columns={cols}
                                data={salesOrders || []}
                                isLoading={isLoading}
                                //onRowClick={handleRowClick}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}