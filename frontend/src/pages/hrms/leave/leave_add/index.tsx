import LeaveAddForm from "@/components/forms/hrms_leave_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createLeave } from "@/lib/api";
import { toast } from "sonner";
import { CalendarPlus } from "lucide-react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";

export default function AddLeave() {
  const navigate = useNavigate();

  async function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined) {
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
      application_received_by: null,
    };
    try {
      await createLeave(payload);
      toast.success("Leave submitted");
      navigate(-1);
    } catch (e) {
      toast.error("Failed to submit leave");
    }
  }

  return (
    <HrmsFormPage
      icon={<CalendarPlus className="h-6 w-6" strokeWidth={1.8} />}
      title="Leave Application"
      subtitle="Submit a new leave request"
    >
      <HrmsFormSection
        icon={<CalendarPlus className="h-5 w-5" strokeWidth={1.8} />}
        title="Leave Details"
        subtitle="Fill in the leave information below"
        tone="blue"
      >
        <LeaveAddForm onSubmit={handleSubmit} onCancel={() => navigate(-1)} />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
