import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { gmMGPTable as GmMGPTable } from "@/components/tables/gmMGPTable";
import { getAllMaterialGatePasses, deleteMaterialGatePass } from "@/lib/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function MGPMain() {
    const navigate = useNavigate();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const cols = columns(onEdit, onDelete);

    async function fetchMaterialGatePasses() {
        try {
            setLoading(true);
            console.log("Fetching material gate passes...");
            const materialGatePasses = await getAllMaterialGatePasses();
            console.log("Fetched material gate passes:", materialGatePasses);
            
            const transformedData = materialGatePasses.map((entry: any) => ({
                passId: entry.pass_id,
                databaseId: entry.id,
                passType: entry.pass_type,
                entryDate: entry.pass_date,
                entryTime: entry.pass_time,
                materialDescription: entry.material_description || "",
                vehicleNo: entry.vehicle_no || "",
                vendorOrCustomerName: entry.vendor_customer_name || "",
                status: entry.status || "open",
                // Keep all original fields for other operations
                id: entry.id,
                pass_id: entry.pass_id,
                pass_type: entry.pass_type,
                pass_date: entry.pass_date,
                pass_time: entry.pass_time,
                material_description: entry.material_description,
                quantity: entry.quantity,
                unit: entry.unit,
                vehicle_no: entry.vehicle_no,
                vendor_customer_name: entry.vendor_customer_name,
                vendor_customer_type: entry.vendor_customer_type,
                approved_by: entry.approved_by,
                remarks: entry.remarks,
                created_at: entry.created_at
            }));
            
            console.log("Transformed data for table:", transformedData);
            setData(transformedData);
        } catch (error: any) {
            console.error("Error fetching material gate passes:", error);
            toast.error(error.response?.data?.message || "Failed to fetch material gate passes");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchMaterialGatePasses();
    }, []);

    function onEdit(entryId: string): void {
        console.log("Navigating to edit material gate pass with ID:", entryId);
        navigate(`/gate-management/material-pass/edit/${entryId}`);
    }

    async function onDelete(entryId: string): Promise<void> {
        try {
            const confirmed = window.confirm("Are you sure you want to delete this material gate pass?");
            if (!confirmed) return;
            
            await deleteMaterialGatePass(entryId);
            toast.success("Material gate pass deleted successfully!");
            fetchMaterialGatePasses(); // Refresh the data
        } catch (error: any) {
            console.error("Error deleting material gate pass:", error);
            toast.error(error.response?.data?.message || "Failed to delete material gate pass");
        }
    }


    const totalPasses = data.length;
    const inwardPasses = data.filter((p: any) => p.passType === 'Inward').length;
    const outwardPasses = data.filter((p: any) => p.passType === 'Outward').length;
    const openPasses = data.filter((p: any) => p.status === 'open').length;

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Material Gate Pass</h1>
                                <p className="text-gray-600 mt-1">Material Movement & Pass Management</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8 flex justify-center items-center h-64">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-green-500 border-t-transparent"></div>
                        <p className="text-lg font-medium text-green-600">Loading material gate passes...</p>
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
                            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Material Gate Pass</h1>
                                <p className="text-gray-600 mt-1">Material Movement & Pass Management</p>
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
                                        <div className="text-sm font-medium text-blue-700">Total Passes</div>
                                        <div className="text-xl font-bold text-blue-900">{totalPasses}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16l-4-4m0 0l4-4m-4 4h18" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-green-700">Inward</div>
                                        <div className="text-xl font-bold text-green-900">{inwardPasses}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-purple-700">Outward</div>
                                        <div className="text-xl font-bold text-purple-900">{outwardPasses}</div>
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
                                        <div className="text-sm font-medium text-orange-700">Open</div>
                                        <div className="text-xl font-bold text-orange-900">{openPasses}</div>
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
                        <GmMGPTable
                            columns={cols}
                            onAddItem={() => navigate("add")}
                            data={data || []}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}


