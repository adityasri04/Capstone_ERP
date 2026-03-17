import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getMaintenanceLogs, updateMachineMaintenance, getMachineMaintenanceById } from "@/lib/api";
import { toast } from "sonner";
import MaintenanceLogsForm from "@/components/forms/maintenence_logs_add";

export default function EditMaintenanceRecord() {
  const navigate = useNavigate();
  const { id: machineId, logId } = useParams<{ id: string; logId: string }>();
  const queryClient = useQueryClient();

  // ✅ Default empty values
  const [defaultValues, setDefaultValues] = useState<any>({
    maintenanceDate: "",
    maintenanceType: "",
    performedBy: "",
    nextScheduledDate: "",
    downTime: "",
    observations: [{ text: "", status: "normal" }],
  });

  // ✅ Fetch maintenance logs for the machine
  const { data: logs = [], isLoading } = useQuery(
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

  // ✅ Update form with fetched data
  useEffect(() => {
    if (logs.length > 0 && logId) {
      const log = logs.find((l: any) => l.logID === logId);
      if (log) {
        setDefaultValues({
          maintenanceDate: log.maintenanceDate ? new Date(log.maintenanceDate).toISOString().slice(0, 10) : "",
          maintenanceType: log.maintenanceType || "",
          performedBy: log.performedBy || "",
          nextScheduledDate: log.nextScheduledDate ? new Date(log.nextScheduledDate).toISOString().slice(0, 10) : "",
          downTime: log.downTime || "",
          observations: log.observations || [{ text: "", status: "normal" }],
        });
      }
    }
  }, [logs, logId]);

  // ✅ Update maintenance log mutation
  const updateLogMutation = useMutation(
    async (data: any) => {
      // First, find the machine record ID from the logs list
      const log = logs.find((l: any) => l.logID === logId);
      if (!log) {
        throw new Error("Log not found");
      }

      // Get the current machine maintenance record to preserve existing data
      const currentRecord = await getMachineMaintenanceById(log.id);
      if (!currentRecord) {
        throw new Error("Current record not found");
      }

      // Transform the form data to match backend expectations, preserving existing machine details
      const logData = {
        // Preserve existing machine details
        machine_id: currentRecord.machine_id || machineId,
        machine_name: currentRecord.machine_name,
        machine_type: currentRecord.machine_type,
        model_number: currentRecord.model_number,
        hsn_number: currentRecord.hsn_number,
        item_code: currentRecord.item_code,
        specifications: currentRecord.specifications,
        criticality_level: currentRecord.criticality_level,
        installation_date: currentRecord.installation_date ? new Date(currentRecord.installation_date).toISOString().slice(0, 10) : null,
        warranty_expiry_date: currentRecord.warranty_expiry_date ? new Date(currentRecord.warranty_expiry_date).toISOString().slice(0, 10) : null,
        
        // Preserve existing schedule data if present
        schedule_id: currentRecord.schedule_id,
        maintenance_type: currentRecord.maintenance_type,
        frequency: currentRecord.frequency,
        last_maintenance_date: currentRecord.last_maintenance_date ? new Date(currentRecord.last_maintenance_date).toISOString().slice(0, 10) : null,
        due_date: currentRecord.due_date ? new Date(currentRecord.due_date).toISOString().slice(0, 10) : null,
        alert_before_days: currentRecord.alert_before_days,
        assigned_to: currentRecord.assigned_to,
        
        // Update log-specific fields
        log_id: data.logID || logId,
        maintenance_date: data.maintenanceDate ? new Date(data.maintenanceDate).toISOString().slice(0, 10) : null,
        performed_by: data.performedBy,
        next_scheduled_date: data.nextScheduledDate ? new Date(data.nextScheduledDate).toISOString().slice(0, 10) : null,
        down_time: data.downTime,
        observations: data.observations || [],
        
        status: 'active',
        updated_by: 'system' // TODO: Get from auth context
      };

      return updateMachineMaintenance(log.id, logData);
    },
    {
      onSuccess: () => {
        toast.success("Maintenance log updated successfully");
        queryClient.invalidateQueries(["maintenanceLogs", machineId]);
        navigate(-1);
      },
      onError: (error: any) => {
        console.error("Error updating maintenance log:", error);
        toast.error("Failed to update maintenance log");
      }
    }
  );

  // ✅ Submit handler
  const handleSubmit = (data: any) => {
    console.log("Updated Maintenance Record:", data);
    updateLogMutation.mutate(data);
  };


  if (isLoading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl mb-4">Edit Maintenance Record</h1>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Loading log data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Edit Maintenance Record</h1>
      <MaintenanceLogsForm
        key={`${logId}-${Object.keys(defaultValues).length}`}
        onSubmit={handleSubmit}
        defaultValues={defaultValues}
        onCancel={() => navigate(`/inventory-stock/machine-maintenance/information/${machineId}`)}
        isEditMode={true}
      />
    </div>
  );
}
