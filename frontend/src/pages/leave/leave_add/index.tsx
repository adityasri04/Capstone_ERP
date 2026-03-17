import LeaveAddForm from "@/components/forms/hrms_leave_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function AddLeave() {
      const navigate = useNavigate();
    
    function handleSubmit(_data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): unknown {
        throw new Error("Function not implemented.");
    }

    return(
        <div className="p-8">
              <h1 className="text-3xl">Leave Application</h1>
              <div className="mt-8">
                <LeaveAddForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate(-1)}
                />
              </div>
            </div>
    )
}
