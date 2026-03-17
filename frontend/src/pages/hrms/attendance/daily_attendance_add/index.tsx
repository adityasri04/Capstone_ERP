import DailyAttendanceForm from "@/components/forms/hrms_dailyAttendance_add";
import { useNavigate } from "react-router-dom";
import { createDailyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { Clock4 } from "lucide-react";

export default function AddDailyAttendance() {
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
      await createDailyAttendance(data);
      toast.success("Daily attendance created successfully");
      navigate("/hrms/attendance-tracking");
    } catch (error: any) {
      console.error("Error creating daily attendance:", error);
      toast.error(error?.response?.data?.message || "Failed to create daily attendance");
    }
  };

  return (
    <HrmsFormPage
      icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Daily Attendance"
      subtitle="Record daily attendance for employees"
    >
      <HrmsFormSection
        icon={<Clock4 className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Entry"
        subtitle="Provide attendance details and timings"
        tone="blue"
      >
        <DailyAttendanceForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} employees={employees} />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
