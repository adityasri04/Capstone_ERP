import { useNavigate, useParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getMaintenanceSchedules, updateMachineMaintenance, getMachineMaintenanceById } from "@/lib/api";
import { toast } from "sonner";
import MaintenanceScheduleForm from "@/components/forms/maintenance_schedule_add";

export default function EditMaintenanceSchedule() {
  const navigate = useNavigate();
  const { id: machineId, scheduleId } = useParams<{ id: string; scheduleId: string }>();
  const queryClient = useQueryClient();

  // ✅ Default empty values
  const [defaultValues, setDefaultValues] = useState<any>({
    scheduleID: "",
    machineID: "",
    maintenanceType: "",
    frequency: "",
    lastMaintenanceDate: "",
    dueDate: "",
    alertbeforeDays: "",
    assignedTo: "",
  });

  // ✅ Fetch maintenance schedules for the machine
  const { data: schedules = [], isLoading } = useQuery(
    ["maintenanceSchedules", machineId],
    () => getMaintenanceSchedules(machineId!),
    {
      enabled: !!machineId,
      onSuccess: (data) => {
        console.log("Fetched schedules:", data);
      },
      onError: (error: any) => {
        console.error("Error fetching schedules:", error);
        toast.error("Failed to load maintenance schedules");
      }
    }
  );

  // ✅ Update form with fetched data
  useEffect(() => {
    if (schedules.length > 0 && scheduleId) {
      const schedule = schedules.find((s: any) => s.scheduleID === scheduleId);
      if (schedule) {
        const formData = {
          scheduleID: schedule.scheduleID,
          machineID: schedule.machineID,
          maintenanceType: schedule.maintenanceType,
          frequency: schedule.frequency,
          lastMaintenanceDate: schedule.lastMaintenanceDate ? new Date(schedule.lastMaintenanceDate).toISOString().slice(0, 10) : "",
          dueDate: schedule.dueDate ? new Date(schedule.dueDate).toISOString().slice(0, 10) : "",
          alertbeforeDays: schedule.alertbeforeDays?.toString() || "",
          assignedTo: schedule.assignedTo || "",
        };
        setDefaultValues(formData);
      }
    }
  }, [schedules, scheduleId]);

  // ✅ Update maintenance schedule mutation
  const updateScheduleMutation = useMutation(
    async (data: any) => {
      // First, find the machine record ID from the schedules list
      const schedule = schedules.find((s: any) => s.scheduleID === scheduleId);
      if (!schedule) {
        throw new Error("Schedule not found");
      }

      // Get the current machine maintenance record to preserve existing data
      const currentRecord = await getMachineMaintenanceById(schedule.id);
      if (!currentRecord) {
        throw new Error("Current record not found");
      }

      // Transform the form data to match backend expectations, preserving existing machine details
      const scheduleData = {
        // Preserve existing machine details
        machine_id: currentRecord.machine_id || data.machineID,
        machine_name: currentRecord.machine_name,
        machine_type: currentRecord.machine_type,
        model_number: currentRecord.model_number,
        hsn_number: currentRecord.hsn_number,
        item_code: currentRecord.item_code,
        specifications: currentRecord.specifications,
        criticality_level: currentRecord.criticality_level,
        installation_date: currentRecord.installation_date ? new Date(currentRecord.installation_date).toISOString().slice(0, 10) : null,
        warranty_expiry_date: currentRecord.warranty_expiry_date ? new Date(currentRecord.warranty_expiry_date).toISOString().slice(0, 10) : null,
        
        // Update schedule-specific fields
        schedule_id: data.scheduleID,
        maintenance_type: data.maintenanceType,
        frequency: data.frequency,
        last_maintenance_date: data.lastMaintenanceDate ? new Date(data.lastMaintenanceDate).toISOString().slice(0, 10) : null,
        due_date: data.dueDate ? new Date(data.dueDate).toISOString().slice(0, 10) : null,
        alert_before_days: parseInt(data.alertbeforeDays || "0"),
        assigned_to: data.assignedTo,
        
        // Preserve existing log data if present
        log_id: currentRecord.log_id,
        maintenance_date: currentRecord.maintenance_date ? new Date(currentRecord.maintenance_date).toISOString().slice(0, 10) : null,
        performed_by: currentRecord.performed_by,
        next_scheduled_date: currentRecord.next_scheduled_date ? new Date(currentRecord.next_scheduled_date).toISOString().slice(0, 10) : null,
        down_time: currentRecord.down_time,
        observations: currentRecord.observations,
        
        status: 'active',
        updated_by: 'system' // TODO: Get from auth context
      };

      return updateMachineMaintenance(schedule.id, scheduleData);
    },
    {
      onSuccess: () => {
        toast.success("Maintenance schedule updated successfully");
        queryClient.invalidateQueries(["maintenanceSchedules", machineId]);
        navigate(-1);
      },
      onError: (error: any) => {
        console.error("Error updating maintenance schedule:", error);
        toast.error("Failed to update maintenance schedule");
      }
    }
  );

  // ✅ Handle form submit
  const handleSubmit = (data: any) => {
    console.log("Updated Maintenance Schedule:", data);
    updateScheduleMutation.mutate(data);
  };


  if (isLoading) {
    return (
      <div className="p-8">
        <h1 className="text-3xl mb-4">Edit Maintenance Schedule</h1>
        <div className="flex justify-center items-center h-64">
          <div className="text-lg">Loading schedule data...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Edit Maintenance Schedule</h1>
      <MaintenanceScheduleForm
        key={`${scheduleId}-${Object.keys(defaultValues).length}`}
        onSubmit={handleSubmit}
        defaultValues={defaultValues}
        onCancel={() => navigate(`/inventory-stock/machine-maintenance/information/${machineId}`)}
        isEditMode={true}
      />
    </div>
  );
}
