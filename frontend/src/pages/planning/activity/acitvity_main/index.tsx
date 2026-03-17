import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { toast } from "sonner";

import { columns as activityColumns } from "./columns";
import { activityMasterTable as ActivityTable } from "@/components/tables/activityTable";
import { getAllStepsWithActivities, deleteStep } from "@/lib/api";
import { StepWithActivities, ActivityTableRow } from "@/types/activity";
import { ColumnDef } from "@tanstack/react-table";

export default function ActivityMain() {
  const navigate = useNavigate();
  const [stepsData, setStepsData] = useState<StepWithActivities[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    fetchSteps();
  }, []);

  async function fetchSteps() {
    try {
      setIsLoading(true);
      const data = await getAllStepsWithActivities();
      setStepsData(data || []);
    } catch (error: any) {
      console.error("Error fetching steps:", error);
      toast.error(error.response?.data?.message || "Failed to fetch activities");
    } finally {
      setIsLoading(false);
    }
  }

  function onEdit(id: string) {
    // id here is the step_name
    navigate(`/planning/activity/edit/${encodeURIComponent(id)}`);
  }

  function onDelete(id: string) {
    // id here is the step_name
    setDeleteId(id);
    setDeleteDialogOpen(true);
  }

  async function confirmDelete() {
    if (!deleteId) return;

    try {
      await deleteStep(deleteId);
      toast.success("Activity deleted successfully");
      await fetchSteps(); // Refresh the list
    } catch (error: any) {
      console.error("Error deleting step:", error);
      toast.error(error.response?.data?.message || "Failed to delete activity");
    } finally {
      setDeleteDialogOpen(false);
      setDeleteId(null);
    }
  }

  // Transform data for table display
  // Each step becomes a row with its activities
  const tableData: ActivityTableRow[] = stepsData.map((step) => ({
    id: step.step_name,
    item_name: step.step_name,
    activities: step.activities,
    activity_count: step.activities.length,
  }));

  const cols = activityColumns(onEdit, onDelete) as ColumnDef<ActivityTableRow, unknown>[];

  const totalSteps = stepsData.length;
  const totalActivities = stepsData.reduce((sum, step) => sum + step.activities.length, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-700">Activities</h1>
                <p className="text-gray-600 mt-1">Create and manage procedural activities</p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {/* Statistics */}
              <div className="flex items-center space-x-4 mr-4">
                <div className="text-center px-4 py-2 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{totalSteps}</div>
                  <div className="text-xs text-gray-600">Total Steps</div>
                </div>
                <div className="text-center px-4 py-2 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{totalActivities}</div>
                  <div className="text-xs text-gray-600">Total Activities</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              </div>
            ) : (
              <ActivityTable
                columns={cols}
                onAddItem={() => navigate("add")}
                addText="Add Activity"
                data={tableData}
                isLoading={isLoading}
              />
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this step and all its activities? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}