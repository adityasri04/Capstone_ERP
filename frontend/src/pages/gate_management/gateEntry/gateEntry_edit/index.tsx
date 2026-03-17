import { useNavigate, useParams } from "react-router-dom";
import GateEntryRegistryForm from "@/components/forms/gate_entry_add";
import { useState, useEffect } from "react";
import { getGateEntryById, updateGateEntry } from "@/lib/api";
import { toast } from "sonner";

export default function EditGateEntry() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [defaultValues, setDefaultValues] = useState<any>({
        entry_id: "",
        entry_type: "",
        entry_date: "",
        entry_time: "",
        employee_name: "",
        id_type: "",
        id_number: "",
        contact_number: "",
        purpose_of_visit: "",
        department_to_visit: "",
        authorized_by: "",
        gate_pass_no: "",
        status: "",
        pass_issued: "",
        remarks: "",
    });

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchGateEntry() {
            if (!id) return;
            
            try {
                setLoading(true);
                console.log(`Fetching gate entry with ID: ${id}`);
                
                const gateEntry = await getGateEntryById(id);
                console.log("Fetched gate entry:", gateEntry);
                
                if (gateEntry) {
                    // Format dates for HTML input fields
                    const formatDate = (dateString: string) => {
                        if (!dateString) return "";
                        try {
                            const date = new Date(dateString);
                            return date.toISOString().slice(0, 10); // YYYY-MM-DD format
                        } catch (error) {
                            console.error("Error formatting date:", error);
                            return "";
                        }
                    };

                    const formatTime = (timeString: string) => {
                        if (!timeString) return "";
                        try {
                            // If timeString is in HH:MM:SS format, extract HH:MM
                            if (timeString.includes(":")) {
                                return timeString.slice(0, 5); // HH:MM format
                            }
                            return timeString;
                        } catch (error) {
                            console.error("Error formatting time:", error);
                            return "";
                        }
                    };

                    setDefaultValues({
                        entry_id: gateEntry.entry_id || "",
                        entry_type: gateEntry.entry_type || "",
                        entry_date: formatDate(gateEntry.entry_date),
                        entry_time: formatTime(gateEntry.entry_time),
                        employee_name: gateEntry.employee_name || "",
                        id_type: gateEntry.id_type || "",
                        id_number: gateEntry.id_number || "",
                        contact_number: gateEntry.contact_number || "",
                        purpose_of_visit: gateEntry.purpose_of_visit || "",
                        department_to_visit: gateEntry.department_to_visit || "",
                        authorized_by: gateEntry.authorized_by || "",
                        gate_pass_no: gateEntry.gate_pass_no || "",
                        status: gateEntry.status || "",
                        pass_issued: gateEntry.pass_issued || "",
                        remarks: gateEntry.remarks || "",
                    });
                }
            } catch (error: any) {
                console.error("Error fetching gate entry:", error);
                toast.error(error.response?.data?.message || "Failed to fetch gate entry");
            } finally {
                setLoading(false);
            }
        }

        fetchGateEntry();
    }, [id]);

    const handleSubmit = async (data: any) => {
        if (!id) return;
        
        try {
            console.log("Updating gate entry:", data);
            const result = await updateGateEntry(id, data);
            console.log("Gate entry updated:", result);
            
            toast.success("Gate entry updated successfully!");
            navigate(-1);
        } catch (error: any) {
            console.error("Error updating gate entry:", error);
            toast.error(error.response?.data?.message || "Failed to update gate entry");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-8">
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h1 className="text-3xl mb-4 font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">Edit Gate Entry</h1>
                    <div className="flex justify-center items-center h-64">
                            <div className="flex flex-col items-center gap-3">
                            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
                            <p className="text-lg font-medium text-gray-700">Loading gate entry data...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 p-8">
            <div className="bg-white rounded-2xl shadow-xl p-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg">
                        <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold text-gray-700">Edit Gate Entry</h1>
                </div>
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                    <GateEntryRegistryForm
                        onSubmit={handleSubmit}
                        defaultValues={defaultValues}
                        onCancel={() => navigate(-1)}
                    />
                </div>
            </div>
        </div>
    );
}
