import MaintenanceScheduleForm from "@/components/forms/maintenance_schedule_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createMaintenanceSchedule } from "@/lib/api";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "react-query";

export default function AddMaintenanceSchedule() {
    const navigate = useNavigate();
    const { id: machineId } = useParams<{ id: string }>();
    const queryClient = useQueryClient();
    
    const createScheduleMutation = useMutation(createMaintenanceSchedule, {
        onSuccess: () => {
            toast.success("Maintenance schedule added successfully");
            queryClient.invalidateQueries(["maintenanceSchedules", machineId]);
            navigate(-1);
        },
        onError: (error: any) => {
            console.error("Error creating maintenance schedule:", error);
            toast.error("Failed to add maintenance schedule");
        }
    });
    
    function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): void {
        console.log("Schedule data to submit:", data);
        
        // Transform the form data to match backend expectations
        const scheduleData = {
            machine_id: machineId,
            schedule_id: data.scheduleID,
            maintenance_type: data.maintenanceType,
            frequency: data.frequency,
            last_maintenance_date: data.lastMaintenanceDate,
            due_date: data.dueDate,
            alert_before_days: data.alertbeforeDays,
            assigned_to: data.assignedTo,
            status: 'active',
            created_by: 'system' // TODO: Get from auth context
        };
        
        createScheduleMutation.mutate(scheduleData);
    }

    return(
        <div className="min-h-screen bg-gray-50">
            {/* Header Section */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <div>
                            
                            <h1 className="text-3xl font-bold text-gray-900">Add Maintenance Schedule</h1>
                            <p className="text-gray-600 mt-1">Create new maintenance schedule for machine</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <MaintenanceScheduleForm
                            onSubmit={handleSubmit}
                            onCancel={() => navigate(-1)}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
