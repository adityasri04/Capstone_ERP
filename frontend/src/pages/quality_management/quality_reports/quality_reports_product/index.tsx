import { useNavigate, useParams } from "react-router-dom";
import { columns } from "./columns";
import { qualityReportProductTable as QualityReportProductTable } from "@/components/tables/qualityReportProductTable";
import { useState } from "react";
import { useQuery } from "react-query";
import { getCompletedItemsBySalesOrder } from "@/lib/api";
import { toast } from "sonner";
import { Loader2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function QualityReportProduct() {
    const navigate = useNavigate();
    const { salesOrderId } = useParams<{ salesOrderId: string }>();
    const [isLoading] = useState(false);

    // Fetch completed items for the selected sales order
    const { data: completedItems, error, isLoading: isItemsLoading } = useQuery(
        ["quality-reports-completed-items", salesOrderId],
        () => getCompletedItemsBySalesOrder(salesOrderId as string),
        {
            enabled: !!salesOrderId,
            onSuccess: (data) => {
                console.log("Fetched completed items:", data);
                if (data && data.length === 0) {
                    toast.info("No completed items found for this sales order");
                }
            },
            onError: (err: any) => {
                console.error("Error fetching completed items:", err);
                toast.error(`Failed to fetch completed items: ${err?.message || 'Unknown error'}`);
            }
        }
    );

    const cols = columns(onViewItem, onDelete);

    function onViewItem(id: string): void {
        navigate(`/quality-management/quality-reports/item/${id}`);
    }

    function onDelete(_id: string): void {
        toast.error("Delete functionality is not available for quality reports");
    }

    // Handle row click to navigate to item details
    function handleRowClick(itemId: string) {
        navigate(`/quality-management/quality-reports/information/item/${itemId}`);
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <h1 className="text-3xl font-bold text-gray-700">Quality Report Items</h1>
                    </div>
                </div>
                <div className="p-8">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
                        <div className="flex flex-col items-center justify-center h-64">
                            <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
                            <p className="text-red-500 font-medium mb-2">Failed to load completed items</p>
                            <p className="text-gray-500 mb-4">{(error as any)?.message || 'Unknown error occurred'}</p>
                            <Button 
                                className="mt-4"
                                onClick={() => navigate(-1)}
                            >
                                Back to Reports
                            </Button>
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
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">
                                    Quality Report Items
                                </h1>
                                <p className="text-gray-600 mt-1">View completed production items for quality inspection</p>
                            </div>
                        </div>
                        
                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Items</div>
                                        <div className="text-xl font-bold text-blue-900">{completedItems?.length ?? 0}</div>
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
                                        <div className="text-xl font-bold text-green-900">{completedItems?.length ?? 0}</div>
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
                        {isItemsLoading ? (
                            <div className="flex justify-center items-center h-64">
                                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                            </div>
                        ) : completedItems && completedItems.length > 0 ? (
                            <QualityReportProductTable
                                columns={cols}
                                data={completedItems}
                                isLoading={isLoading}
                                onRowClick={(item: any) => handleRowClick(item.quality_id ? item.quality_id : `new/${item.product_item_id}`)}
                            />
                        ) : (
                            <div className="border rounded-md p-8 flex flex-col items-center justify-center">
                                <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
                                <p className="text-lg font-medium mb-2">No completed items found</p>
                                <p className="text-gray-500 mb-4 text-center">
                                    This sales order doesn't have any items with completed production,<br /> 
                                    or there might be an issue with the production status.
                                </p>
                                <Button 
                                    onClick={() => navigate(-1)}
                                    variant="outline"
                                >
                                    Back to Sales Orders
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}