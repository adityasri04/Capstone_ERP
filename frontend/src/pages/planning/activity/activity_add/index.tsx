import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AddActivityForm from "@/components/forms/activity_add";
import { toast } from "sonner";
import { createStepWithActivities } from "@/lib/api";

export default function AddActivity() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(data: any) {
    setIsSubmitting(true);

    try {
      // Transform the data to match the backend API format
      const formattedData = {
        step_name: data.activityName,
        activities: data.steps.map((s: any) => ({
          activity_name: s.stepName,
        })),
      };

      console.log("Submit Payload:", formattedData);
      
      await createStepWithActivities(formattedData);
      
      toast.success("Activity created successfully");
      navigate("/planning/activity");
    } catch (error: any) {
      console.error("Error creating activity:", error);
      toast.error(error.response?.data?.message || "Failed to create activity");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-semibold">Add Activity</h1>
              <p className="text-sm text-gray-600 mt-1">Create a new step with multiple activities</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          <div className="mt-2">
            <AddActivityForm
              onSubmit={handleSubmit}
              onCancel={() => navigate("/planning/activity")}
              isSubmitting={isSubmitting}
            />
          </div>
        </div>
      </div>
    </div>
  );
}