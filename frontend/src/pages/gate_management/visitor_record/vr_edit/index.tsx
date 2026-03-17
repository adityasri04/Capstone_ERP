import { useNavigate, useParams } from "react-router-dom";
import VisitorRecordsForm from "@/components/forms/gm_VR_add";
import { useState, useEffect } from "react";
import { getVisitorRecordById, updateVisitorRecord } from "@/lib/api";
import { toast } from "sonner";

export default function EditVisitorRecord() {
  const navigate = useNavigate();
  const { id } = useParams(); // route param: /edit/:id

  // ✅ Default values for edit
  const [defaultValues, setDefaultValues] = useState<any>({
    visitor_id: "",
    visitor_name: "",
    contact_no: "",
    purpose_of_visit: "",
    department_to_visit: "",
    authorized_by: "",
    gate_pass_no: "",
    entry_date: "",
    entry_time: "",
    pass_issued: "",
    visitor_type: "",
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchVisitorRecord() {
      if (!id) return;
      
      try {
        setLoading(true);
        console.log(`Fetching visitor record with ID: ${id}`);
        
        const visitorRecord = await getVisitorRecordById(id);
        console.log("Fetched visitor record:", visitorRecord);
        
        if (visitorRecord) {
          // Format dates for HTML input fields
          const formatDate = (dateString: string) => {
            if (!dateString) return "";
            try {
              const date = new Date(dateString);
              return date.toISOString().slice(0, 10); // YYYY-MM-DD format
            } catch (error) {
              console.error("Error formatting date:", error);
              return "";
            }
          };

          const formatTime = (timeString: string) => {
            if (!timeString) return "";
            try {
              // If timeString is in HH:MM:SS format, extract HH:MM
              if (timeString.includes(":")) {
                return timeString.slice(0, 5); // HH:MM format
              }
              return timeString;
            } catch (error) {
              console.error("Error formatting time:", error);
              return "";
            }
          };

          setDefaultValues({
            visitor_id: visitorRecord.visitor_id || "",
            visitor_name: visitorRecord.visitor_name || "",
            contact_no: visitorRecord.contact_no || "",
            purpose_of_visit: visitorRecord.purpose_of_visit || "",
            department_to_visit: visitorRecord.department_to_visit || "",
            authorized_by: visitorRecord.authorized_by || "",
            gate_pass_no: visitorRecord.gate_pass_no || "",
            entry_date: formatDate(visitorRecord.entry_date),
            entry_time: formatTime(visitorRecord.entry_time),
            pass_issued: visitorRecord.pass_issued || "",
            visitor_type: visitorRecord.visitor_type || "",
          });
        }
      } catch (error: any) {
        console.error("Error fetching visitor record:", error);
        toast.error(error.response?.data?.message || "Failed to fetch visitor record");
      } finally {
        setLoading(false);
      }
    }

    fetchVisitorRecord();
  }, [id]);

  // ✅ Submit Handler
  const handleSubmit = async (data: any) => {
    if (!id) return;
    
    try {
      console.log("Updating visitor record:", data);
      
      const result = await updateVisitorRecord(id, data);
      console.log("Visitor record updated:", result);
      
      toast.success("Visitor record updated successfully!");
      navigate(-1);
    } catch (error: any) {
      console.error("Error updating visitor record:", error);
      toast.error(error.response?.data?.message || "Failed to update visitor record");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 shadow-sm">
          <div className="px-8 py-6">
            <h1 className="text-3xl font-bold text-gray-700">Edit Visitor Record</h1>
          </div>
        </div>
        <div className="p-8">
          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
            <div className="flex items-center justify-center py-8">
              <div className="text-lg text-gray-600">Loading visitor record...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header Section */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-700">Edit Visitor Record</h1>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden p-6">
          <VisitorRecordsForm
            onSubmit={handleSubmit}
            defaultValues={defaultValues}
            onCancel={() => navigate(-1)}
          />
        </div>
      </div>
    </div>
  );
}
