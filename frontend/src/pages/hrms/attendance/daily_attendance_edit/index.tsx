import { useNavigate, useParams } from "react-router-dom";
import DailyAttendanceForm from "@/components/forms/hrms_dailyAttendance_add";
import { useState, useEffect } from "react";
import { getDailyAttendanceById, updateDailyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { Clock4 } from "lucide-react";

export default function EditDailyAttendance() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [defaultValues, setDefaultValues] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
    fetchEmployees();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchEmployees = async () => {
    try {
      const data = await getEmployees();
      const filtered = (data || []).filter((emp: any) => {
        const d = (emp.designation || emp.Designation || "").toString().trim().toLowerCase();
        return d !== "labour" && d !== "labor";
      });
      setEmployees(filtered.map((emp: any) => ({ id: emp.id, name: emp.name })));
    } catch (error: any) {
      console.error("Error fetching employees:", error);
    }
  };

  const normalizeTime = (timeValue: string | null | undefined): string => {
    if (!timeValue) return "";
    if (timeValue.includes(":") && timeValue.split(":").length === 3) {
      return timeValue.substring(0, 5);
    }
    return timeValue;
  };

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const attendance = await getDailyAttendanceById(id);
      setDefaultValues({
        employee: attendance.employee_id,
        date: attendance.date || "",
        status: attendance.status || "Present",
        shiftType: attendance.shift_type || "General",
        scheduledIn: normalizeTime(attendance.scheduled_in),
        scheduledOut: normalizeTime(attendance.scheduled_out),
        actualIn: normalizeTime(attendance.actual_in),
        actualOut: normalizeTime(attendance.actual_out),
      });
    } catch (error: any) {
      console.error("Error fetching daily attendance:", error);
      toast.error("Failed to load daily attendance");
      setDefaultValues(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      await updateDailyAttendance(id, data);
      toast.success("Daily attendance updated successfully");
      navigate("/hrms/attendance-tracking");
    } catch (error: any) {
      console.error("Error updating daily attendance:", error);
      toast.error(error?.response?.data?.message || "Failed to update daily attendance");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Daily Attendance"
      subtitle="Update daily attendance details and information"
    >
      <div className="rounded-[20px] border border-[#e4e8f5] bg-white px-8 py-14 text-center text-[#6b759a] shadow-[0_12px_38px_-28px_rgba(63,76,125,0.22)]">
        {message}
      </div>
    </HrmsFormPage>
  );

  if (loading) {
    return renderStateMessage("Loading...");
  }

  if (!defaultValues) {
    return renderStateMessage("Daily attendance not found");
  }

  return (
    <HrmsFormPage
      icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Daily Attendance"
      subtitle="Update daily attendance details and information"
    >
      <HrmsFormSection
        icon={<Clock4 className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Entry"
        subtitle="Modify the attendance record"
        tone="blue"
      >
        <DailyAttendanceForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
          employees={employees}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
