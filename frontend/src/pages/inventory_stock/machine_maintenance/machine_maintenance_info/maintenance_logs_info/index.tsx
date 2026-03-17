import { useNavigate, useParams } from "react-router-dom";
import { Pencil } from "lucide-react";
import { useQuery } from "react-query";
import { getMaintenanceLogs } from "@/lib/api";
import { toast } from "sonner";

export default function MaintenanceLogsInfo() {
  const navigate = useNavigate();
  const { id: machineId, logId } = useParams<{ id: string; logId: string }>();

  // Fetch maintenance logs for the machine
  const { data: logs = [], isLoading } = useQuery(
    ["maintenanceLogs", machineId],
    () => getMaintenanceLogs(machineId!),
    {
      enabled: !!machineId,
      onError: (error: any) => {
        console.error("Error fetching logs:", error);
        toast.error("Failed to load maintenance logs");
      }
    }
  );

  // Find the specific log by logId
  const record = logs.find((log: any) => log.logID === logId);

  const handleEdit = () => {
    if (record) {
      navigate(
        `/inventory-stock/machine-maintenance/information/${machineId}/maintenance-logs/edit/${record.logID}`
      );
    }
  };

  const handleBack = () => navigate(-1);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 bg-cyan-600 rounded-lg mx-auto mb-4 flex items-center justify-center">
            <svg className="w-4 h-4 text-white animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </div>
          <p className="text-gray-600">Loading maintenance log details...</p>
        </div>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-semibold mb-4">Maintenance Record Details</h1>
          <p className="text-red-600">Maintenance log not found</p>
        </div>
      </div>
    );
  }

  const generalFields = [
    { label: "Log ID", value: record.logID },
    { label: "Machine ID", value: record.machineID },
    { label: "Maintenance Date", value: record.maintenanceDate },
    { label: "Maintenance Type", value: record.maintenanceType },
    { label: "Performed By", value: record.performedBy },
    { label: "Next Scheduled Date", value: record.nextScheduledDate },
    { label: "Down Time", value: record.downTime },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-lg flex items-center justify-center shadow-md">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Maintenance Record Details</h1>
                <p className="text-gray-600 mt-1 text-sm">View details and observations for this maintenance record</p>
              </div>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleEdit}
                className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <Pencil size={14} />
                <span>Edit</span>
              </button>
              <button
                onClick={handleBack}
                className="px-4 py-2 bg-gradient-to-r from-gray-500 to-gray-600 text-white rounded-lg shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-105 flex items-center space-x-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                <span>Back</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8 space-y-6">
        {/* General Information Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">General Information</h2>
                <p className="text-gray-600 text-sm">Key fields for this maintenance log</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {generalFields.map(({ label, value }) => (
                <div className="space-y-2" key={label}>
                  <div className="flex items-center space-x-2">
                    <span className="w-2 h-2 bg-cyan-500 rounded-full"></span>
                    <h3 className="text-sm font-semibold text-gray-700">{label}</h3>
                  </div>
                  <p className="text-lg font-medium text-gray-900 bg-gray-50 px-4 py-3 rounded-lg border">{value ?? "N/A"}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Observations Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-cyan-50 px-8 py-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-cyan-600 rounded-lg flex items-center justify-center">
                <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Observations</h2>
                <p className="text-gray-600 text-sm">Notes and statuses captured during maintenance</p>
              </div>
            </div>
          </div>

          <div className="p-8">
            <div className="space-y-3">
              {record.observations && record.observations.length > 0 ? (
                record.observations.map((obs: any, index: number) => (
                  <div
                    key={index}
                    className="flex justify-between items-start border rounded-lg p-4 bg-gray-50"
                  >
                    <div className="w-full">
                      <p className="font-medium text-gray-900">{obs.text}</p>
                      <p
                        className={`mt-2 text-sm inline-block px-3 py-1 rounded-full ${
                          obs.status === "critical"
                            ? "bg-red-50 text-red-600 font-semibold"
                            : obs.status === "completed"
                            ? "bg-blue-50 text-blue-600 font-semibold"
                            : "bg-green-50 text-green-600"
                        }`}
                      >
                        {obs.status === "critical"
                          ? "Critical"
                          : obs.status === "completed"
                          ? "Completed"
                          : "Normal"}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-gray-500">No observations recorded for this maintenance log.</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
