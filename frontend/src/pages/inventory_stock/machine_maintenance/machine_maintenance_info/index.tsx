import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { MachineDetails } from "@/types/machine_maintenance";
import { MaintenanceScheduleTable } from "@/components/tables/maintenanceScheduleTable";
import { columns } from "./scheduleCols";
import { logscolumns as getLogsColumns } from "./logsCols";
import { MaintenanceLogsTable } from "@/components/tables/maintenanceLogsTable";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getUniqueMachines, getMaintenanceSchedules, getMaintenanceLogs, deleteMaintenanceSchedule, deleteMaintenanceLog } from "@/lib/api";
import { toast } from "sonner";

export default function MachineMaintenanceInfo() {
    const navigate = useNavigate();
    const { id: machineId } = useParams<{ id: string }>();
    const queryClient = useQueryClient();

    const [machineDetails, setMachineDetails] = useState<MachineDetails | null>(null);

    // Fetch machine details
    const { data: machines = [], isLoading: machinesLoading } = useQuery(
        "uniqueMachines",
        getUniqueMachines,
        {
            onError: (error: any) => {
                console.error("Error fetching machines:", error);
                toast.error("Failed to load machine data");
            }
        }
    );

    // Fetch maintenance schedules
    const { data: schedules = [], isLoading: schedulesLoading } = useQuery(
        ["maintenanceSchedules", machineId],
        () => getMaintenanceSchedules(machineId!),
        {
            enabled: !!machineId,
            onError: (error: any) => {
                console.error("Error fetching schedules:", error);
                toast.error("Failed to load maintenance schedules");
            }
        }
    );

    // Fetch maintenance logs
    const { data: logs = [], isLoading: logsLoading } = useQuery(
        ["maintenanceLogs", machineId],
        () => getMaintenanceLogs(machineId!),
        {
            enabled: !!machineId,
            onError: (error: any) => {
                console.error("Error fetching logs:", error);
                toast.error("Failed to load maintenance logs");
            }
        }
    );

    useEffect(() => {
        if (machines.length > 0 && machineId) {
            const machine = machines.find((m: any) => m.machine_id === machineId);
            if (machine) {
                setMachineDetails({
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
                });
            }
        }
    }, [machines, machineId]);

    const handleEdit = () => {
        if (machineDetails) {
            navigate(`/machine-maintenance/edit/${machineDetails.machineID}`);
        }
    };

    const logscolumns = getLogsColumns(onEditLog, onDeleteLog);
    const cols2 = columns(onEditSchedule, onDeleteSchedule);

    function onEditSchedule(scheduleID: string): void {
        navigate(`/machine-maintenance/information/${machineId}/maintenance-schedule/edit/${scheduleID}`);
    }

    // Delete schedule mutation
    const deleteScheduleMutation = useMutation(
        async (scheduleID: string) => {
            const schedule = schedules.find((s: any) => s.scheduleID === scheduleID);
            if (!schedule) {
                throw new Error("Schedule not found");
            }
            return deleteMaintenanceSchedule(schedule.id, schedule.scheduleID);
        },
        {
            onSuccess: () => {
                toast.success("Maintenance schedule deleted successfully");
                queryClient.invalidateQueries(["maintenanceSchedules", machineId]);
            },
            onError: (error: any) => {
                console.error("Error deleting maintenance schedule:", error);
                toast.error("Failed to delete maintenance schedule");
            }
        }
    );

    function onDeleteSchedule(scheduleID: string): void {
        if (window.confirm("Are you sure you want to delete this maintenance schedule? This action cannot be undone.")) {
            deleteScheduleMutation.mutate(scheduleID);
        }
    }

    function onEditLog(logID: string): void {
        navigate(`/machine-maintenance/information/${machineId}/maintenance-logs/edit/${logID}`);
    }

    // Delete log mutation
    const deleteLogMutation = useMutation(
        async (logID: string) => {
            const log = logs.find((l: any) => l.logID === logID);
            if (!log) {
                throw new Error("Log not found");
            }
            return deleteMaintenanceLog(log.id, log.logID);
        },
        {
            onSuccess: () => {
                toast.success("Maintenance log deleted successfully");
                queryClient.invalidateQueries(["maintenanceLogs", machineId]);
            },
            onError: (error: any) => {
                console.error("Error deleting maintenance log:", error);
                toast.error("Failed to delete maintenance log");
            }
        }
    );

    function onDeleteLog(logID: string): void {
        if (window.confirm("Are you sure you want to delete this maintenance log? This action cannot be undone.")) {
            deleteLogMutation.mutate(logID);
        }
    }

    if (machinesLoading || !machineDetails) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 bg-cyan-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                        <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                    </div>
                    <p className="text-gray-600">Loading machine details...</p>
                </div>
            </div>
        );
    }


    const handleBack = () => {
        navigate(-1);
    };

    const basicFields = [
        { label: "Machine ID", key: "machineID" },
        { label: "Machine Name", key: "name" },
        { label: "Type", key: "type" },
        { label: "Model Number", key: "modelNo" },
        { label: "HSN Number", key: "hsnNo" },
        { label: "Item Code", key: "itemCode" },
    ];

    const detailFields = [
        { label: "Specifications", key: "specifications" },
        { label: "Criticality Level", key: "criticalityLevel" },
        { label: "Installation Date", key: "installationDate" },
        { label: "Warranty Expiry Date", key: "warrantyExpiryDate" },
    ];

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center shadow-md">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    Machine Maintenance Details
                                </h1>
                                <p className="text-gray-600 mt-1">View and manage machine maintenance information</p>
                            </div>
                        </div>
                        <div className="flex space-x-3">
                            <button 
                                onClick={handleEdit}
                                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                                <span>Edit</span>
                            </button>
                            <button className="px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                <span>Download Excel</span>
                            </button>
                            <button 
                                onClick={handleBack} 
                                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
                            >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                                <span>Back</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8 space-y-6">
                {/* Basic Information Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Basic Information</h2>
                                <p className="text-gray-600 text-sm">Machine identification and type details</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {basicFields.map(({ label, key }) => (
                                <div className="space-y-2" key={label}>
                                    <div className="flex items-center space-x-2">
                                        <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                                        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                                    </div>
                                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                                        {machineDetails?.[key as keyof typeof machineDetails] || "N/A"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Technical Details Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                                </svg>
                            </div>
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Technical Details</h2>
                                <p className="text-gray-600 text-sm">Specifications and warranty information</p>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {detailFields.map(({ label, key }) => (
                                <div className="space-y-2" key={label}>
                                    <div className="flex items-center space-x-2">
                                        <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                                        <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                                    </div>
                                    <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                                        {machineDetails?.[key as keyof typeof machineDetails] || "N/A"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Maintenance Schedule Section */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">Maintenance Schedule</h2>
                                    <p className="text-gray-600 text-sm">Scheduled maintenance activities and timelines</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <MaintenanceScheduleTable
                            columns={cols2 as any}
                            data={schedulesLoading ? [] : schedules}
                            onAddItem={() => navigate(`/machine-maintenance/information/${machineId}/maintenance-schedule/add`)}
                        />
                    </div>
                </div>

                {/* Maintenance Logs Section */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </div>
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-900">Maintenance Logs</h2>
                                    <p className="text-gray-600 text-sm">Historical maintenance records and activities</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="p-8">
                        <MaintenanceLogsTable
                            columns={logscolumns as any}
                            data={logsLoading ? [] : logs}
                            onAddItem={() => navigate(`/machine-maintenance/information/${machineId}/maintenance-logs/add`)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}


