import MonthlyAttendanceForm from "@/components/forms/hrms_monthlyAttendance_add";
import { useNavigate } from "react-router-dom";
import { createMonthlyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { CalendarDays } from "lucide-react";

export default function AddMonthlyAttendance() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    fetchEmployees();
  }, []);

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

  const handleSubmit = async (data: any) => {
    try {
      await createMonthlyAttendance(data);
      toast.success("Monthly attendance created successfully");
      navigate("/hrms/attendance-tracking");
    } catch (error: any) {
      console.error("Error creating monthly attendance:", error);
      toast.error(error?.response?.data?.message || "Failed to create monthly attendance");
    }
  };

  return (
    <HrmsFormPage
      icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Monthly Attendance"
      subtitle="Record monthly attendance for employees"
    >
      <HrmsFormSection
        icon={<CalendarDays className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Summary"
        subtitle="Provide the monthly roll-up metrics"
        tone="blue"
      >
        <MonthlyAttendanceForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} employees={employees} />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
