import { useNavigate, useParams } from "react-router-dom";
import MonthlyAttendanceForm from "@/components/forms/hrms_monthlyAttendance_add";
import { useState, useEffect } from "react";
import { getMonthlyAttendanceById, updateMonthlyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { CalendarDays } from "lucide-react";

export default function EditMonthlyAttendance() {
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

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const attendance = await getMonthlyAttendanceById(id);
      setDefaultValues({
        employee: attendance.employee_id,
        totalDays: attendance.total_days || 0,
        presentDays: attendance.present_days || 0,
        presentPercentage: attendance.present_percentage || 0,
        score: attendance.score || 0,
        lateMarks: attendance.late_marks || 0,
        lateMarksScore: attendance.late_marks_score || 0,
        leaves: attendance.leaves || 0,
        leavesScore: attendance.leaves_score || 0,
        absenteeism: attendance.absenteeism || 0,
        audit1: attendance.audit1 || 0,
        safetyAudit: attendance.safety_audit || 0,
      });
    } catch (error: any) {
      console.error("Error fetching monthly attendance:", error);
      toast.error("Failed to load monthly attendance");
      setDefaultValues(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      await updateMonthlyAttendance(id, data);
      toast.success("Monthly attendance updated successfully");
      navigate("/hrms/attendance-tracking");
    } catch (error: any) {
      console.error("Error updating monthly attendance:", error);
      toast.error(error?.response?.data?.message || "Failed to update monthly attendance");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Monthly Attendance"
      subtitle="Update monthly attendance details and information"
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
    return renderStateMessage("Monthly attendance not found");
  }

  return (
    <HrmsFormPage
      icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Monthly Attendance"
      subtitle="Update monthly attendance details and information"
    >
      <HrmsFormSection
        icon={<CalendarDays className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Summary"
        subtitle="Modify the monthly roll-up metrics"
        tone="blue"
      >
        <MonthlyAttendanceForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
          employees={employees}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
