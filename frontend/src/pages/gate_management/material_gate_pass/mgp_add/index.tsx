import MaterialGatePassForm from "@/components/forms/gm_MGP_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createMaterialGatePass } from "@/lib/api";
import { toast } from "sonner";

export default function AddMGP() {
    const navigate = useNavigate();
    
    async function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): Promise<void> {
        try {
            console.log("Creating material gate pass:", data);
            
            // Transform frontend data to backend format
            const materialGatePassData = {
                pass_id: data.passId || `MGP-${Date.now()}`,
                pass_type: data.passType,
                pass_date: data.entryDate,
                pass_time: data.entryTime,
                material_description: data.materialDescription,
                quantity: null, // Not in frontend form
                unit: null, // Not in frontend form
                vehicle_no: data.vehicleNo,
                vendor_customer_name: data.vendorOrCustomerName,
                vendor_customer_type: 'vendor', // Default value
                approved_by: null, // Not in frontend form
                status: data.status || 'open',
                remarks: null // Not in frontend form
            };
            
            const result = await createMaterialGatePass(materialGatePassData);
            console.log("Material gate pass created:", result);
            
            toast.success("Material gate pass created successfully!");
            navigate(-1); // Go back to main page
        } catch (error: any) {
            console.error("Error creating material gate pass:", error);
            toast.error(error.response?.data?.message || "Failed to create material gate pass");
        }
    }

    return(
        <div className="p-8">
              <h1 className="text-3xl">Add Material Gate Pass</h1>
              <div className="mt-8">
                <MaterialGatePassForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate(-1)}
                />
              </div>
            </div>
    )
}
