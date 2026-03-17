import { useNavigate, useParams } from "react-router-dom";
import MachineMaintenanceForm from "@/components/forms/machine_maintenance_add";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "react-query";
import { getUniqueMachines, updateMachineMaintenance } from "@/lib/api";
import { toast } from "sonner";

export default function EditMachineMaintenance() {
  const navigate = useNavigate();
  const { id } = useParams(); // route param: /edit/:id
  const queryClient = useQueryClient();

  // ✅ Default values for edit mode
  const [defaultValues, setDefaultValues] = useState<any>({
    machineID: "",
    name: "",
    type: "",
    modelNo: "",
    hsnNo: "",
    itemCode: "",
    specifications: "",
    criticalityLevel: "",
    installationDate: "",
    warrantyExpiryDate: "",
  });

  const { data: machinesRaw = [], isLoading } = useQuery(
    "uniqueMachines",
    getUniqueMachines,
    {
      onError: (error: any) => {
        console.error("Error fetching machines:", error);
        toast.error("Failed to load machine data");
      }
    }
  );

  // Transform the data to match frontend expectations (same as main page)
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

  // Helper function to format date for input field
  const formatDateForInput = (dateString: string) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return date.toISOString().split('T')[0]; // Format as YYYY-MM-DD
  };

  useEffect(() => {
    if (machines.length > 0 && id) {
      const machine = machines.find((m: any) => m.machineID === id);
      if (machine) {
        setDefaultValues({
          machineID: machine.machineID,
          name: machine.name,
          type: machine.type,
          modelNo: machine.modelNo,
          hsnNo: machine.hsnNo,
          itemCode: machine.itemCode,
          specifications: machine.specifications,
          criticalityLevel: machine.criticalityLevel,
          installationDate: formatDateForInput(machine.installationDate),
          warrantyExpiryDate: formatDateForInput(machine.warrantyExpiryDate),
        });
      }
    }
  }, [machines, id]);

  const updateMachineMutation = useMutation(
    (data: any) => {
      // First, find the machine record ID from the machines list
      const machine = machines.find((m: any) => m.machineID === id);
      if (!machine) {
        throw new Error("Machine not found");
      }
      
      // Transform the form data to match backend expectations
      const machineData = {
        machine_id: data.machineID,
        machine_name: data.name,
        machine_type: data.type,
        model_number: data.modelNo,
        hsn_number: data.hsnNo,
        item_code: data.itemCode,
        specifications: data.specifications,
        criticality_level: data.criticalityLevel,
        installation_date: data.installationDate,
        warranty_expiry_date: data.warrantyExpiryDate,
        status: 'active',
        updated_by: 'system' // TODO: Get from auth context
      };
      
      return updateMachineMaintenance(machine.id, machineData);
    },
    {
      onSuccess: () => {
        toast.success("Machine updated successfully");
        queryClient.invalidateQueries("uniqueMachines");
        navigate(-1);
      },
      onError: (error: any) => {
        console.error("Error updating machine:", error);
        toast.error("Failed to update machine");
      }
    }
  );

  // ✅ Handle update submission
  const handleSubmit = (data: any) => {
    updateMachineMutation.mutate(data);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl mb-4">Edit Machine Maintenance Record</h1>
      {isLoading ? (
        <div>Loading...</div>
      ) : (
        <MachineMaintenanceForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
        />
      )}
    </div>
  );
}
