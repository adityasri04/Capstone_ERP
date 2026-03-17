import { useNavigate, useParams } from "react-router-dom";
import LeaveAddForm from "@/components/forms/hrms_leave_add";
import { useState, useEffect } from "react";
import { getLeaveById, updateLeave } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { CalendarPlus } from "lucide-react";

export default function EditLeave() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState<boolean>(true);
  const [defaultValues, setDefaultValues] = useState<any>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const l = await getLeaveById(id);
        const fmtDate = (v: any) => {
          if (!v) return "";
          const s = String(v);
          if (s.includes("T")) return s.slice(0, 10);
          if (s.includes("/")) {
            const [dd, mm, yyyy] = s.split("/");
            if (yyyy && mm && dd) return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
          }
          return s;
        };
        const fmtTime = (v: any) => {
          if (!v) return "";
          const s = String(v);
          if (s.includes("T")) return s.split("T")[1].slice(0, 5);
          if (s.length >= 5 && s[2] === ":") return s.slice(0, 5);
          return s;
        };

        setDefaultValues({
          employeeName: l.employee_name,
          leavesRequired: l.leaves_required,
          startDate: fmtDate(l.start_date),
          startTime: fmtTime(l.start_time),
          endDate: fmtDate(l.end_date),
          endTime: fmtTime(l.end_time),
          leavesTaken: l.leaves_taken,
          reason: l.reason,
          approvedBy: l.approved_by,
          leaveType: l.leave_type,
        });
      } catch (error: any) {
        console.error("Failed to load leave", error);
        toast.error("Failed to load leave");
        setDefaultValues(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      const payload = {
        employee_name: data.employeeName,
        leaves_required: Number(data.leavesRequired),
        start_date: data.startDate,
        start_time: data.startTime,
        end_date: data.endDate,
        end_time: data.endTime,
        leaves_taken: Number(data.leavesTaken),
        reason: data.reason,
        approved_by: data.approvedBy,
        leave_type: data.leaveType,
      };
      await updateLeave(id, payload);
      toast.success("Leave updated");
      navigate(-1);
    } catch (error: any) {
      console.error("Failed to update leave", error);
      toast.error("Failed to update leave");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<CalendarPlus className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Leave"
      subtitle="Update leave request details and information"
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
    return renderStateMessage("Leave not found");
  }

  return (
    <HrmsFormPage
      icon={<CalendarPlus className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Leave"
      subtitle="Update leave request details and information"
    >
      <HrmsFormSection
        icon={<CalendarPlus className="h-5 w-5" strokeWidth={1.8} />}
        title="Leave Details"
        subtitle="Modify the leave request values and save"
        tone="blue"
      >
        <LeaveAddForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
