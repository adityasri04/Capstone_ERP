import GateEntryRegistryForm from "@/components/forms/gate_entry_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createGateEntry } from "@/lib/api";
import { toast } from "sonner";

export default function AddGateEntry() {
    const navigate = useNavigate();
    
    async function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined) {
        try {
            console.log("Creating gate entry:", data);
            
            // Generate entry ID if not provided
            if (!data.entry_id) {
                data.entry_id = `GE-${Date.now()}`;
            }
            
            // Set default values
            data.status = data.status || 'active';
            data.pass_issued = data.pass_issued || 'pending';
            
            const result = await createGateEntry(data);
            console.log("Gate entry created:", result);
            
            toast.success("Gate entry created successfully!");
            navigate(-1);
        } catch (error: any) {
            console.error("Error creating gate entry:", error);
            toast.error(error.response?.data?.message || "Failed to create gate entry");
        }
    }

    return(
        <div className="p-8">
              <h1 className="text-3xl">Add Gate Entry</h1>
              <div className="mt-8">
                <GateEntryRegistryForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate(-1)}
                />
              </div>
            </div>
    )
}
