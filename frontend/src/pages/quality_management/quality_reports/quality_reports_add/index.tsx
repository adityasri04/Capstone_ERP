import AddQualityReportForm from "@/components/forms/quality_reports_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function AddQualityReport() {
      const navigate = useNavigate();
    
    function handleSubmit(_data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined): unknown {
        throw new Error("Function not implemented.");
    }

    return(
        <div className="p-8">
              <h1 className="text-3xl">Add Quality Reports</h1>
              <div className="mt-8">
                <AddQualityReportForm
                  onSubmit={handleSubmit}
                  onCancel={() => navigate(-1)}
                />
              </div>
            </div>
    )
}
