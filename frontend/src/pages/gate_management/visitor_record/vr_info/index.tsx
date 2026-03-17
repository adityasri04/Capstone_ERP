import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { VisitorRecords } from "@/types/gate_management";
// import LabelItem from "@/components/labelItem"; // Removed for theming
import { Pencil, Trash2, User, Loader2 } from "lucide-react"; // Added icons
import { Button } from "@/components/ui/button";
import { getVisitorRecordById, deleteVisitorRecord } from "@/lib/api";
import { toast } from "sonner";

export default function VisitorRecordsInfo() {
  const navigate = useNavigate();
  const { id } = useParams();

  // --- State and Data Fetching (Unchanged) ---
  const [visitor, setVisitor] = useState<VisitorRecords | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVisitorRecord() {
      if (!id) return;

      try {
        setLoading(true);
        console.log(`Fetching visitor record with ID: ${id}`);
        console.log(`ID type: ${typeof id}, value: ${id}`);

        const visitorRecord = await getVisitorRecordById(id);
        console.log("Fetched visitor record:", visitorRecord);

        if (visitorRecord) {
          setVisitor({
            entryId: visitorRecord.entry_id || "",
            visitorId: visitorRecord.visitor_id || "",
            visitorName: visitorRecord.visitor_name || "",
            contactNo: visitorRecord.contact_no || "",
            purposeOfVisit: visitorRecord.purpose_of_visit || "",
            departmentToVisit: visitorRecord.department_to_visit || "",
            authorizedBy: visitorRecord.authorized_by || "",
            gatePassNo: visitorRecord.gate_pass_no || "",
            entryDate: visitorRecord.entry_date || "",
            entryTime: visitorRecord.entry_time || "",
            passIssued: visitorRecord.pass_issued || "",
            visitorType: visitorRecord.visitor_type || "",
          });
        }
      } catch (error: any) {
        console.error("Error fetching visitor record:", error);
        toast.error(
          error.response?.data?.message || "Failed to fetch visitor record"
        );
      } finally {
        setLoading(false);
      }
    }

    fetchVisitorRecord();
  }, [id]);

  // --- Event Handlers (Unchanged) ---
  const handleEdit = () => {
    if (visitor) {
      navigate(`/gate-management/visitor-records/edit/${id}`);
    }
  };

  const handleDelete = async () => {
    if (!id || !visitor) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete visitor record for ${visitor.visitorName}?`
    );
    if (!confirmed) return;

    try {
      await deleteVisitorRecord(id);
      toast.success("Visitor record deleted successfully!");
      navigate(-1); // Go back to the previous page
    } catch (error: any) {
      console.error("Error deleting visitor record:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete visitor record"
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
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Loading Visitor Record...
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
  if (!visitor) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-sky-100 border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-red-600 to-rose-600 rounded-lg flex items-center justify-center shadow-md">
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Error Loading Record
                </h1>
                <p className="text-gray-600 mt-1">
                  This visitor record could not be found.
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
                  Visitor record not found
                </p>
                <Button
                  onClick={() => navigate("/gate-management/visitor-records")}
                  className="gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700"
                >
                  Back to Visitor List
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
                <User className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  Visitor Record Details
                </h1>
                <p className="text-gray-600 mt-1">
                  Visitor: {visitor.visitorName}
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
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">
                  General Information
                </h2>
                <p className="text-gray-600 text-sm">
                  Details for this visitor entry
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
                    Visitor ID
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {visitor.visitorId}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Visitor Name
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {visitor.visitorName}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Contact No.
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {visitor.contactNo}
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
                  {visitor.purposeOfVisit}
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
                  {visitor.departmentToVisit}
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
                  {visitor.authorizedBy}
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
                  {visitor.gatePassNo}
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
                  {visitor.entryDate}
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
                  {visitor.entryTime}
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
                  {visitor.passIssued}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                  <h3 className="text-sm font-semibold text-gray-700">
                    Visitor Type
                  </h3>
                </div>
                <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">
                  {visitor.visitorType}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}