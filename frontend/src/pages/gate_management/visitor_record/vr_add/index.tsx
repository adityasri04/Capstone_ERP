import VisitorRecordsForm from "@/components/forms/gm_VR_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createVisitorRecord } from "@/lib/api";
import { toast } from "sonner";

export default function AddVisitorRecord() {
    const navigate = useNavigate();
    
    async function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined) {
        try {
            console.log("Creating visitor record:", data);
            
            // Generate visitor ID if not provided
            if (!data.visitor_id) {
                data.visitor_id = `V-${Date.now()}`;
            }
            
            // Set default values
            data.status = data.status || 'active';
            data.pass_issued = data.pass_issued || 'pending';
            data.visitor_type = data.visitor_type || 'staff_visitor';
            
            const result = await createVisitorRecord(data);
            console.log("Visitor record created:", result);
            
            toast.success("Visitor record created successfully!");
            navigate(-1);
        } catch (error: any) {
            console.error("Error creating visitor record:", error);
            toast.error(error.response?.data?.message || "Failed to create visitor record");
        }
    }

    return(
        <div className="p-8">
              <h1 className="text-3xl">Add Visitor Record</h1>
              <div className="mt-8">
                <VisitorRecordsForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate(-1)}
                />
              </div>
            </div>
    )
}
