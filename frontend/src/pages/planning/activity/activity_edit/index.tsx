import { useNavigate, useParams } from "react-router-dom";
import AddActivityForm from "@/components/forms/activity_add";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { getStepWithActivities, deleteActivity, createStepWithActivities } from "@/lib/api";

interface Activity {
  activity_number: number;
  activity_name: string;
  step_name: string;
}

interface StepWithActivities {
  step_name: string;
  activities: Activity[];
}

export default function ActivityEdit() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [stepData, setStepData] = useState<StepWithActivities | null>(null);

  useEffect(() => {
    if (id) {
      fetchStepData();
    }
  }, [id]);

  async function fetchStepData() {
    if (!id) return;
    
    try {
      setIsLoading(true);
      const decodedStepName = decodeURIComponent(id);
      const data = await getStepWithActivities(decodedStepName);
      setStepData(data);
    } catch (error: any) {
      console.error("Error fetching step:", error);
      toast.error(error.response?.data?.message || "Failed to fetch step data");
      navigate("/planning/activity");
    } finally {
      setIsLoading(false);
    }
  }

  async function handleSubmit(data: any) {
    if (!stepData) return;

    setIsSubmitting(true);

    try {
      // Delete all existing activities for this step
      const deletePromises = stepData.activities.map(activity => 
        deleteActivity(activity.activity_number)
      );
      await Promise.all(deletePromises);

      // Create the step with new activities
      const formattedData = {
        step_name: data.activityName,
        activities: data.steps.map((s: any) => ({
          activity_name: s.stepName,
        })),
      };

      await createStepWithActivities(formattedData);

      toast.success("Activity updated successfully");
      navigate("/planning/activity");
    } catch (error: any) {
      console.error("Error updating activity:", error);
      toast.error(error.response?.data?.message || "Failed to update activity");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="flex justify-center items-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
          </div>
        </div>
      </div>
    );
  }

  if (!id || !stepData) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6 text-center">
          <div className="text-red-600 font-medium">Activity not found</div>
          <div className="mt-4">
            <Button onClick={() => navigate("/planning/activity")}>Back to Activities</Button>
          </div>
        </div>
      </div>
    );
  }

  const defaultValues = {
    activityName: stepData.step_name,
    steps: stepData.activities.map((activity, index) => ({
      no: index + 1,
      stepName: activity.activity_name,
    })),
  };

  return (
    <div className="p-8">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-semibold">Edit Activity</h1>
              <p className="text-sm text-gray-600 mt-1">Modify step and its activities</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate("/planning/activity")}>
                Back
              </Button>
            </div>
          </div>
        </div>

        <div className="p-6">
          <AddActivityForm
            onSubmit={handleSubmit}
            onCancel={() => navigate("/planning/activity")}
            isSubmitting={isSubmitting}
            defaultValues={defaultValues}
          />
        </div>
      </div>
    </div>
  );
}