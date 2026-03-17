import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { gmVRTable as GmVRTable } from "@/components/tables/gmVisitorRecord";
import { useState, useEffect } from "react";
import { getAllVisitorRecords, deleteVisitorRecord } from "@/lib/api";
import { toast } from "sonner";

export default function VRMain() {
    const navigate = useNavigate();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchVisitorRecords();
    }, []);

    async function fetchVisitorRecords() {
        try {
            setLoading(true);
            console.log("Fetching visitor records...");
            
            const visitorRecords = await getAllVisitorRecords();
            console.log("Fetched visitor records:", visitorRecords);
            
            // Transform data to match table format
            const transformedData = visitorRecords.map((record: any) => ({
                entryId: record.id,
                visitorId: record.visitor_id,
                visitorName: record.visitor_name,
                contactNo: record.contact_no,
                entryDate: record.entry_date,
                entryTime: record.entry_time,
                passIssued: record.pass_issued,
                visitorType: record.visitor_type,
                status: record.status
            }));
            
            console.log("Transformed data for table:", transformedData);
            setData(transformedData);
        } catch (error: any) {
            console.error("Error fetching visitor records:", error);
            toast.error(error.response?.data?.message || "Failed to fetch visitor records");
        } finally {
            setLoading(false);
        }
    }

    const cols = columns(onEdit, onDelete);

    function onEdit(entryId: string): void {
        navigate(`/gate-management/visitor-records/edit/${entryId}`);
    }


    async function onDelete(entryId: string): Promise<void> {
        const confirmed = window.confirm("Are you sure you want to delete this visitor record?");
        if (!confirmed) return;
        
        try {
            await deleteVisitorRecord(entryId);
            toast.success("Visitor record deleted successfully!");
            fetchVisitorRecords(); // Refresh the list
        } catch (error: any) {
            console.error("Error deleting visitor record:", error);
            toast.error(error.response?.data?.message || "Failed to delete visitor record");
        }
    }

    const totalVisitors = data.length;
    const activeVisitors = data.filter((v: any) => v.status === 'active' || v.status === 'in').length;
    const dailyVisitors = data.filter((v: any) => v.visitorType === 'Daily').length;
    const guestVisitors = data.filter((v: any) => v.visitorType === 'Guest').length;

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <div className="bg-white border-b border-gray-200 shadow-sm">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Visitor Records</h1>
                                <p className="text-gray-600 mt-1">Visitor Tracking & Management</p>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="p-8 flex justify-center items-center h-64">
                    <div className="flex flex-col items-center gap-3">
                        <div className="animate-spin rounded-full h-12 w-12 border-4 border-purple-500 border-t-transparent"></div>
                        <p className="text-lg font-medium text-purple-600">Loading visitor records...</p>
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
                            <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-700">Visitor Records</h1>
                                <p className="text-gray-600 mt-1">Visitor Tracking & Management</p>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="flex items-center space-x-4">
                            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-blue-700">Total Visitors</div>
                                        <div className="text-xl font-bold text-blue-900">{totalVisitors}</div>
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
                                        <div className="text-sm font-medium text-green-700">Active</div>
                                        <div className="text-xl font-bold text-green-900">{activeVisitors}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.11 0-1.99.9-1.99 2L3 19c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-purple-700">Daily</div>
                                        <div className="text-xl font-bold text-purple-900">{dailyVisitors}</div>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-pink-50 border border-pink-200 px-4 py-3 rounded-lg">
                                <div className="flex items-center space-x-3">
                                    <div className="w-8 h-8 bg-pink-100 rounded-full flex items-center justify-center">
                                        <svg className="w-4 h-4 text-pink-600" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
                                        </svg>
                                    </div>
                                    <div>
                                        <div className="text-sm font-medium text-pink-700">Guests</div>
                                        <div className="text-xl font-bold text-pink-900">{guestVisitors}</div>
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
                        <GmVRTable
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


