import MachineMaintenanceForm from "@/components/forms/machine_maintenance_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createMachine } from "@/lib/api";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "react-query";

export default function AddMachineMaintenance() {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    
    const createMachineMutation = useMutation(createMachine, {
        onSuccess: () => {
            toast.success("Machine added successfully");
            queryClient.invalidateQueries("uniqueMachines");
            navigate("/inventory-stock/machine-maintenance");
        },
        onError: (error: any) => {
            console.error("Error creating machine:", error);
            toast.error("Failed to add machine");
        }
    });
    
    function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): void {
        console.log("Machine data to submit:", data);
        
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
            created_by: 'system' // TODO: Get from auth context
        };
        
        createMachineMutation.mutate(machineData);
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-white">
            {/* Header Section */}
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="px-8 py-6">
                    <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-lg">
                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-cyan-600 tracking-wide uppercase">Machine Management</p>
                            <h1 className="text-3xl font-bold text-gray-900 mt-1">Add New Machine</h1>
                            <p className="text-gray-600 mt-1">Create a new machine maintenance record</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <div className="p-8">
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-8">
                        <MachineMaintenanceForm
                            onSubmit={handleSubmit}
                            onCancel={() => navigate(-1)}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
