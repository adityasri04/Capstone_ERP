
import { WorkorderTable } from "@/components/tables/workorderTable";
import { useNavigate } from "react-router-dom";
import { workorderMainColumns } from "./columns";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getAllWorkOrders, deleteWorkorder, getWorkorderById } from "@/lib/api";
import { toast } from "sonner";
import { useState } from "react";

// Preview dialog for Work Order (close visual match to Purchase Order preview)
const WorkorderPreviewDialog = ({ isOpen, onClose, wo }: { isOpen: boolean; onClose: () => void; wo: any | null }) => {
    if (!isOpen || !wo) return null;
    const items = wo.items || wo.workorder_items || [];

    const fmtMoney = (val: any) => {
        if (val === 0) return "0";
        const n = Number(val);
        if (!Number.isFinite(n)) return val || '-';
        return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-5xl w-full mx-4">
                <div className="flex justify-end gap-3 mb-4">
                    <button onClick={() => window.print()} className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Print</button>
                    <button onClick={onClose} className="px-4 py-2 bg-gray-300 text-black rounded hover:bg-gray-400">Close</button>
                </div>

                <div className="text-[14px] leading-tight p-6 bg-white text-black rounded-md shadow-sm border">
                    <div className="flex justify-between border-b pb-3 mb-4 items-start">
                        <div className="flex-1">
                            <div className="inline-flex items-center gap-3">
                                <div className="text-[#b16314] px-3 py-1 text-2xl rounded-md font-semibold">AR ENGG AND <br/> INNOVATIONS PVT. LTD.</div>
                            </div>
                            <div className="mt-3 text-sm text-gray-700">{wo.company_address || wo.address || ""}</div>
                        </div>
                        <div className="w-56 text-right">
                            <div className="font-bold text-xl text-[#b16314]">WORK ORDER</div>
                            <div className="text-sm text-gray-700 mt-1">WO #: <b className="text-gray-900">{wo.wo_number || wo.wo_no || '-'}</b></div>
                            <div className="text-sm text-gray-700">Status: <b className="text-gray-900">{wo.status || '-'}</b></div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-6 mb-4">
                        <div className="p-3 border rounded bg-gray-50">
                            <div className="bg-[#b16314] mb-1"><div className="font-semibold text-white p-2">CONTRACTOR</div></div>
                            <div className="text-gray-800">{wo.contractor_name || wo.contractor || '-'}</div>
                            <div className="text-gray-700">{wo.contractor_address || '-'}</div>
                        </div>
                        <div className="p-3 border rounded bg-gray-50">
                            <div className="bg-[#b16314] mb-1"><div className="font-semibold text-white p-2">SCHEDULE</div></div>
                            <div className="text-gray-800">Start: {wo.start_date ? new Date(wo.start_date).toLocaleDateString() : '-'}</div>
                            <div className="text-gray-700">End: {wo.end_date ? new Date(wo.end_date).toLocaleDateString() : '-'}</div>
                        </div>
                    </div>

                    <div className="overflow-x-auto border rounded">
                        <table className="w-full table-auto text-sm">
                            <thead className="bg-[#b16314] text-white">
                                <tr>
                                    <th className="border px-3 py-2 text-left font-semibold">SR</th>
                                    <th className="border px-3 py-2 text-left font-semibold">DESCRIPTION</th>
                                    <th className="border px-3 py-2 text-right font-semibold">QTY</th>
                                    <th className="border px-3 py-2 text-right font-semibold">UNIT</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {items && items.length > 0 ? (
                                    items.map((it: any, i: number) => (
                                        <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-orange-50/30"}>
                                            <td className="px-3 py-2">{i + 1}</td>
                                            <td className="px-3 py-2">{it.item_name || it.description || it.name || '-'}</td>
                                            <td className="px-3 py-2 text-right">{it.quantity || it.qty || '-'}</td>
                                            <td className="px-3 py-2 text-right">{it.unit || it.uom || '-'}</td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr><td colSpan={4} className="text-center border py-4">No Items</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="flex justify-end mt-4">
                        <div className="w-full sm:w-1/2 border rounded bg-white p-4 shadow-sm ml-auto">
                            <div className="text-sm text-[#b16314] font-semibold mb-3">Workorder Summary</div>
                            <div className="text-sm flex justify-between mb-1"><span className="text-gray-600">Subtotal</span><span className="text-gray-800 font-medium">{fmtMoney(wo.subtotal || wo.sub_total || wo.amount || wo.net_amount || wo.total_amount)}</span></div>
                            <div className="text-sm flex justify-between mb-1"><span className="text-gray-600">Tax Total</span><span className="text-gray-800 font-medium">{fmtMoney(wo.tax_total || wo.taxes || wo.tax)}</span></div>
                            <div className="text-sm flex justify-between mb-1"><span className="text-gray-600">GST</span><span className="text-gray-800 font-medium">{fmtMoney(wo.gst || wo.gst_amount || wo.gst_total)}</span></div>
                            <div className="text-sm flex justify-between mt-3 font-semibold text-gray-900"><span>Total</span><span>{fmtMoney(wo.total || wo.grand_total || wo.net_total || wo.amount_due)}</span></div>
                        </div>
                    </div>

                    <div className="flex justify-between mt-8">
                        <div className="text-center w-1/2">
                            <div className="border-t mt-8 w-64 mx-auto"></div>
                            <div className="text-sm text-gray-600 mt-1">MAKER</div>
                        </div>
                        <div className="text-center w-1/2">
                            <div className="border-t mt-8 w-64 mx-auto"></div>
                            <div className="text-sm text-gray-600 mt-1">AUTHORIZER</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default function WorkorderMain() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [previewOpen, setPreviewOpen] = useState(false);
    const [previewWO, setPreviewWO] = useState<any | null>(null);

    // Fetch work orders
    const { data: workOrders, isLoading, isError } = useQuery({
        queryKey: ["work-orders"],
        queryFn: () => getAllWorkOrders(),
    });

    // Delete mutation
    const deleteMutation = useMutation({
        mutationFn: deleteWorkorder,
        onSuccess: () => {
            queryClient.invalidateQueries("work-orders");
            toast.success("Work order deleted successfully");
        },
        onError: () => {
            toast.error("Failed to delete work order");
        },
    });

    const handlePreview = async (wo_id: string) => {
        try {
            const wo = await getWorkorderById(wo_id);
            setPreviewWO(wo || null);
            setPreviewOpen(!!wo);
        } catch (error) {
            console.error("Failed to fetch workorder details:", error);
            const found = (workOrders || []).find((w: any) => String(w.wo_id) === String(wo_id) || String(w.id) === String(wo_id));
            setPreviewWO(found || null);
            setPreviewOpen(!!found);
            toast.error("Failed to load full work order details for preview");
        }
    };

    const cols = workorderMainColumns(onEdit, onDelete, handlePreview);

    function onEdit(id: string): void {
        navigate(`/planning/workorder/edit/${id}`);
    }

    function onDelete(id: string): void {
        if (window.confirm("Are you sure you want to delete this work order?")) {
            deleteMutation.mutate(id);
        }
    }

    const totalOrders = workOrders?.length || 0;
    const activeOrders = workOrders?.filter((wo: any) => wo.status === 'active' || wo.status === 'in_progress').length || 0;
    const completedOrders = workOrders?.filter((wo: any) => wo.status === 'completed').length || 0;

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-rose-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Work Orders</h1>
                                <p className="text-gray-600 mt-1">Work Order Management & Tracking</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8 text-center">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500 border-t-transparent"></div>
                        <p className="text-lg font-medium text-rose-600">Loading work orders...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-rose-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Work Orders</h1>
                                <p className="text-gray-600 mt-1">Work Order Management & Tracking</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8 text-center">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-6 inline-block">
                        <p className="text-lg text-red-600 font-semibold">Failed to load work orders. Please try again later.</p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <>
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-rose-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Work Orders</h1>
                                <p className="text-gray-600 mt-1">Work Order Management & Tracking</p>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Orders</div>
                                        <div className="text-xl font-bold text-blue-900">{totalOrders}</div>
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
                                        <div className="text-sm font-medium text-purple-700">Active</div>
                                        <div className="text-xl font-bold text-purple-900">{activeOrders}</div>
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
                                        <div className="text-xl font-bold text-green-900">{completedOrders}</div>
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
                        <WorkorderTable
                            columns={cols}
                            data={workOrders || []}
                            onAddWorkorder={() => navigate("/planning/workorder/add")}
                        />
                    </div>
                </div>
            </div>
        </div>
        {/* Workorder Preview Dialog */}
        <WorkorderPreviewDialog isOpen={previewOpen} onClose={() => setPreviewOpen(false)} wo={previewWO} />
        </>
    )
}
