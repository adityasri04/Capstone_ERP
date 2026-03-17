import { useNavigate, useParams } from "react-router-dom";
import LabourDailyAttendanceForm from "@/components/forms/hrms_labour_dailyattendance";
import { useState, useEffect } from "react";
import { getDailyAttendanceById, updateDailyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { HardHat } from "lucide-react";

export default function EditLabourDailyAttendance() {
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
      const labourOnly = (data || []).filter((e: any) => {
        const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
        return d === "labour" || d === "labor";
      });
      setEmployees(labourOnly.map((e: any) => ({ id: e.id, name: e.name })));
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

  const normalizeDate = (dateValue: string | null | undefined): string => {
    if (!dateValue) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
      return dateValue;
    }
    if (dateValue.includes("T")) {
      return dateValue.split("T")[0];
    }
    if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
      const [dd, mm, yyyy] = dateValue.split("/");
      return `${yyyy}-${mm}-${dd}`;
    }
    try {
      const date = new Date(dateValue);
      if (!isNaN(date.getTime())) {
        const yyyy = date.getFullYear();
        const mm = String(date.getMonth() + 1).padStart(2, "0");
        const dd = String(date.getDate()).padStart(2, "0");
        return `${yyyy}-${mm}-${dd}`;
      }
    } catch (e) {}
    return dateValue;
  };

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const attendance = await getDailyAttendanceById(id);
      setDefaultValues({
        employee: attendance.employee_id || "",
        date: normalizeDate(attendance.date),
        status: attendance.status || "Present",
        scheduledIn: normalizeTime(attendance.scheduled_in),
        scheduledOut: normalizeTime(attendance.scheduled_out),
        actualIn: normalizeTime(attendance.actual_in),
        actualOut: normalizeTime(attendance.actual_out),
        otHours: attendance.ot_hours?.toString() || "",
        tourDays: attendance.tour_days?.toString() || "",
        tourOtHours: attendance.tour_ot_hours?.toString() || "",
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
      await updateDailyAttendance(id, {
        employee: data.employee,
        date: data.date,
        status: data.status,
        shiftType: "General",
        scheduledIn: data.scheduledIn,
        scheduledOut: data.scheduledOut,
        actualIn: data.actualIn,
        actualOut: data.actualOut,
        otHours: data.otHours || 0,
        tourOtHours: data.tourOtHours || 0,
      });
      toast.success("Labour daily attendance updated successfully");
      navigate("/hrms/attendance-tracking");
    } catch (error: any) {
      console.error("Error updating daily attendance:", error);
      toast.error(error?.response?.data?.message || "Failed to update daily attendance");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<HardHat className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Labour Daily Attendance"
      subtitle="Update labour daily attendance details and information"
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
      icon={<HardHat className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Labour Daily Attendance"
      subtitle="Update labour daily attendance details and information"
    >
      <HrmsFormSection
        icon={<HardHat className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Entry"
        subtitle="Modify labour attendance, timing, and tour details"
        tone="blue"
      >
        <LabourDailyAttendanceForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
          employees={employees}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
