import MaintenanceLogsForm from "@/components/forms/maintenence_logs_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createMaintenanceLog } from "@/lib/api";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "react-query";

export default function AddMaintenanceLogs() {
    const navigate = useNavigate();
    const { id: machineId } = useParams<{ id: string }>();
    const queryClient = useQueryClient();
    
    const createLogMutation = useMutation(createMaintenanceLog, {
        onSuccess: () => {
            toast.success("Maintenance log added successfully");
            queryClient.invalidateQueries(["maintenanceLogs", machineId]);
            navigate(-1);
        },
        onError: (error: any) => {
            console.error("Error creating maintenance log:", error);
            toast.error("Failed to add maintenance log");
        }
    });
    
    function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): void {
        console.log("Log data to submit:", data);
        
        // Transform the form data to match backend expectations
        const logData = {
            machine_id: machineId,
            log_id: data.logID,
            maintenance_date: data.maintenanceDate,
            maintenance_type: data.maintenanceType,
            performed_by: data.performedBy,
            next_scheduled_date: data.nextScheduledDate,
            down_time: data.downTime,
            observations: data.observations || [],
            status: 'active',
            created_by: 'system' // TODO: Get from auth context
        };
        
        createLogMutation.mutate(logData);
    }

    return(
        <MaintenanceLogsForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
        />
    )
}
