import LabourDailyAttendanceForm from "@/components/forms/hrms_labour_dailyattendance";
import { useNavigate } from "react-router-dom";
import { createDailyAttendance, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { HardHat } from "lucide-react";

export default function AddLabourDailyAttendance() {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getEmployees();
        const labourOnly = (data || []).filter((e: any) => {
          const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
          return d === "labour" || d === "labor";
        });
        setEmployees(labourOnly.map((e: any) => ({ id: e.id, name: e.name })));
      } catch (error) {
        console.error("Error fetching labour employees:", error);
      }
    })();
  }, []);

  async function handleSubmit(data: any) {
    try {
      await createDailyAttendance({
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
      toast.success("Daily attendance created");
      navigate(-1);
    } catch (error) {
      console.error("Error creating labour attendance:", error);
      toast.error("Failed to create daily attendance");
    }
  }

  return (
    <HrmsFormPage
      icon={<HardHat className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Labour Daily Attendance"
      subtitle="Record daily attendance for labour employees"
    >
      <HrmsFormSection
        icon={<HardHat className="h-5 w-5" strokeWidth={1.8} />}
        title="Attendance Entry"
        subtitle="Fill in labour attendance, timing, and tour details"
        tone="blue"
      >
        <LabourDailyAttendanceForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} employees={employees} />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
