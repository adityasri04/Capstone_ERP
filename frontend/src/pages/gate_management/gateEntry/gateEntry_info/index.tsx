import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { Pencil, Trash2, ShieldCheck, Loader2 } from "lucide-react"; // Added icons
import { Button } from "@/components/ui/button";
import { getGateEntryById, deleteGateEntry } from "@/lib/api";
import { toast } from "sonner";

export default function GateEntryRegistryInfo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [gateEntry, setGateEntry] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // --- Data Fetching and Logic (Unchanged) ---
  useEffect(() => {
    async function fetchGateEntry() {
      if (!id) return;

      try {
        setLoading(true);
        console.log(`Fetching gate entry with ID: ${id}`);
        const gateEntryData = await getGateEntryById(id);
        console.log("Fetched gate entry:", gateEntryData);

        if (gateEntryData) {
          setGateEntry(gateEntryData);
        }
      } catch (error: any) {
        console.error("Error fetching gate entry:", error);
        toast.error(
          error.response?.data?.message || "Failed to fetch gate entry"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchGateEntry();
  }, [id]);

  const handleEdit = () => {
    if (gateEntry) {
      navigate(`/gate-management/gate-entry/edit/${gateEntry.id}`);
    }
  };

  const handleDelete = async () => {
    if (!id || !gateEntry) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete gate entry for ${gateEntry.employee_name}?`
    );
    if (!confirmed) return;

    try {
      await deleteGateEntry(id);
      toast.success("Gate entry deleted successfully!");
      navigate(-1); // Go back to the previous page
    } catch (error: any) {
      console.error("Error deleting gate entry:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete gate entry"
      );
    }
  };

  // --- Themed Loading State ---
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Gate Entry...
                </h1>
                <p className="text-gray-600 mt-1">
                  Please wait while we fetch the details
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-white animate-spin" />
                </div>
                <p className="text-gray-600">Loading details...</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Error State ---
  if (!gateEntry) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Entry
                </h1>
                <p className="text-gray-600 mt-1">
                  This gate entry could not be found.
                </p>
              </div>
            </div>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="flex flex-col justify-center items-center h-64">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <svg
                    className="w-8 h-8 text-white"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                    />
                  </svg>
                </div>
                <p className="text-red-600 font-medium mb-4">
                  Gate entry not found
                </p>
                <Button
                  onClick={() => navigate("/gate-management/gate-entry")}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  Back to Gate Entry List
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Themed Main Content ---
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center shadow-md">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Gate Entry Details
                </h1>
                <p className="text-gray-600 mt-1">
                  {gateEntry.employee_name || "N/A"}
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleEdit}
                className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Pencil size={16} />
                Edit
              </Button>
              <Button
                onClick={handleDelete}
                className="gap-2 bg-gradient-to-r from-red-500 to-rose-600 text-white hover:from-red-600 hover:to-rose-700 shadow-lg transition-all duration-200 hover:shadow-xl"
              >
                <Trash2 size={16} />
                Delete
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Details for this gate entry
                </p>
              </div>
            </div>
          </div>
          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Entry ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.entry_id || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Entry Type
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.entry_type || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Entry Date
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.entry_date || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Entry Time
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.entry_time || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Employee Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.employee_name || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    ID Type
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.id_type || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    ID Number
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.id_number || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Contact Number
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.contact_number || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Purpose of Visit
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.purpose_of_visit || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Department to Visit
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.department_to_visit || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Authorized By
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.authorized_by || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Gate Pass No
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.gate_pass_no || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Status
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.status || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Pass Issued
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.pass_issued || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Remarks
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.remarks || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Created At
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.created_at
                    ? new Date(gateEntry.created_at).toLocaleString()
                    : "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Updated At
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {gateEntry.updated_at
                    ? new Date(gateEntry.updated_at).toLocaleString()
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}