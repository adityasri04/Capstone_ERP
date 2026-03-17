import { MachineMaintenanceTable } from "@/components/tables/machineMaintenanceTable";
import { useNavigate } from "react-router-dom";
import { columns } from "./columns";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getUniqueMachines, deleteMachineMaintenanceByMachineId } from "@/lib/api";
import { toast } from "sonner";

export default function MachineMaintenanceMain() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    const { data: machinesRaw = [], isLoading, error } = useQuery(
        "uniqueMachines",
        getUniqueMachines,
        {
            onError: (error: any) => {
                console.error("Error fetching machines:", error);
                toast.error("Failed to load machine data");
            }
        }
    );

    const deleteMachineMutation = useMutation(
        async (machineId: string) => {
            return deleteMachineMaintenanceByMachineId(machineId);
        },
        {
            onSuccess: () => {
                toast.success("Machine maintenance records deleted successfully");
                queryClient.invalidateQueries(["uniqueMachines"]);
            },
            onError: (error: any) => {
                console.error("Error deleting machine:", error);
                toast.error("Failed to delete machine maintenance records");
            }
        }
    );

    // Transform the data to match frontend expectations
    const machines = machinesRaw.map((machine: any) => ({
        machineID: machine.machine_id,
        name: machine.machine_name,
        type: machine.machine_type,
        modelNo: machine.model_number,
        hsnNo: machine.hsn_number,
        itemCode: machine.item_code,
        specifications: machine.specifications,
        criticalityLevel: machine.criticality_level,
        installationDate: machine.installation_date,
        warrantyExpiryDate: machine.warranty_expiry_date,
        status: machine.status,
        // Include original fields for compatibility
        ...machine
    }));

    const cols = columns(onEdit, onDelete);

    function onEdit(machineID: string): void {
        navigate(`/machine-maintenance/edit/${machineID}`);
    }

    function onDelete(machineID: string): void {
        if (window.confirm("Are you sure you want to delete all maintenance records for this machine? This action cannot be undone.")) {
            deleteMachineMutation.mutate(machineID);
        }
    }

    if (isLoading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
                {/* Header Section */}
                <div className="bg-white shadow-sm border-b border-gray-200">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-cyan-600 tracking-wide uppercase">Inventory & Maintenance</p>
                                <h1 className="text-3xl font-bold text-gray-900 mt-1">Machine Maintenance Records</h1>
                                <p className="text-gray-600 mt-1">Manage and track machine maintenance schedules</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-8">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-center items-center h-64">
                                <div className="text-center">
                                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-600 mx-auto mb-4"></div>
                                    <div className="text-lg text-gray-600">Loading machines...</div>
                                    <p className="text-sm text-gray-500 mt-2">Please wait while we fetch machine data</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
                {/* Header Section */}
                <div className="bg-white shadow-sm border-b border-gray-200">
                    <div className="px-8 py-6">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <p className="text-sm font-medium text-cyan-600 tracking-wide uppercase">Inventory & Maintenance</p>
                                <h1 className="text-3xl font-bold text-gray-900 mt-1">Machine Maintenance Records</h1>
                                <p className="text-gray-600 mt-1">Manage and track machine maintenance schedules</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content Section */}
                <div className="p-8">
                    <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                        <div className="p-6">
                            <div className="flex justify-center items-center h-64">
                                <div className="text-center">
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <div className="text-lg text-red-600 font-semibold">Error loading machines</div>
                                    <p className="text-sm text-gray-500 mt-2">Please try again or contact support if the problem persists</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
            {/* Header Section */}
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-cyan-600 tracking-wide uppercase">Inventory & Maintenance</p>
                            <h1 className="text-3xl font-bold text-gray-900 mt-1">Machine Maintenance Records</h1>
                            <p className="text-gray-600 mt-1">Manage and track machine maintenance schedules and records</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-6">
                        <MachineMaintenanceTable
                            columns={cols}
                            onAddItem={() => navigate("add")}
                            data={machines || []}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
