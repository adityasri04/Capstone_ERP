import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { gmGateEntryTable as GmGateEntryTable } from "@/components/tables/gmGateEntry";
import { getAllGateEntries, deleteGateEntry } from "@/lib/api";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export default function GateEntryMain() {
    const navigate = useNavigate();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const cols = columns(onEdit, onDelete);

    async function fetchGateEntries() {
        try {
            setLoading(true);
            console.log("Fetching gate entries...");
            const gateEntries = await getAllGateEntries();
            console.log("Fetched gate entries:", gateEntries);
            
            const transformedData = gateEntries.map((entry: any) => ({
                entryId: entry.entry_id, // User-defined Entry ID for display
                databaseId: entry.id, // Database ID for navigation
                entryType: entry.entry_type, // For display in table
                employeeName: entry.employee_name, // For display in table
                entryDateTime: `${entry.entry_date} ${entry.entry_time}`, // Combined for display
                // Keep all original fields for other operations
                entry_id: entry.entry_id,
                entry_type: entry.entry_type,
                entry_date: entry.entry_date,
                entry_time: entry.entry_time,
                employee_name: entry.employee_name,
                id_type: entry.id_type,
                id_number: entry.id_number,
                contact_number: entry.contact_number,
                purpose_of_visit: entry.purpose_of_visit,
                department_to_visit: entry.department_to_visit,
                authorized_by: entry.authorized_by,
                gate_pass_no: entry.gate_pass_no,
                status: entry.status,
                pass_issued: entry.pass_issued,
                remarks: entry.remarks,
                created_at: entry.created_at
            }));
            
            console.log("Transformed data for table:", transformedData);
            setData(transformedData);
        } catch (error: any) {
            console.error("Error fetching gate entries:", error);
            toast.error(error.response?.data?.message || "Failed to fetch gate entries");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchGateEntries();
    }, []);

    function onEdit(entryId: string): void {
        console.log("Navigating to edit gate entry with ID:", entryId);
        navigate(`/gate-management/gate-entry/edit/${entryId}`);
    }

    async function onDelete(entryId: string): Promise<void> {
        try {
            const confirmed = window.confirm("Are you sure you want to delete this gate entry?");
            if (!confirmed) return;
            
            await deleteGateEntry(entryId);
            toast.success("Gate entry deleted successfully!");
            fetchGateEntries(); // Refresh the data
        } catch (error: any) {
            console.error("Error deleting gate entry:", error);
            toast.error(error.response?.data?.message || "Failed to delete gate entry");
        }
    }


    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Gate Entry Registry</h1>
                                <p className="text-gray-600 mt-1">Access Control & Entry Management</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8 flex justify-center items-center h-64">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                        <p className="text-lg font-medium text-blue-600">Loading gate entries...</p>
                    </div>
                </div>
            </div>
        );
    }

    const totalEntries = data.length;
    const employeeEntries = data.filter((e: any) => e.entryType === 'Employee').length;
    const visitorEntries = data.filter((e: any) => e.entryType === 'Visitor').length;
    const contractorEntries = data.filter((e: any) => e.entryType === 'Contractor').length;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Gate Entry Registry</h1>
                                <p className="text-gray-600 mt-1">Access Control & Entry Management</p>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Entries</div>
                                        <div className="text-xl font-bold text-blue-900">{totalEntries}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-green-700">Employees</div>
                                        <div className="text-xl font-bold text-green-900">{employeeEntries}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-purple-700">Visitors</div>
                                        <div className="text-xl font-bold text-purple-900">{visitorEntries}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-orange-50 border border-orange-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-orange-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-orange-700">Contractors</div>
                                        <div className="text-xl font-bold text-orange-900">{contractorEntries}</div>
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
                        <GmGateEntryTable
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


