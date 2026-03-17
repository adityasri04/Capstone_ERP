import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getDailyAttendanceById } from "@/lib/api";
import { toast } from "sonner";
import { Pencil, Clock4 } from "lucide-react";
import {
  HRMS_DETAIL_ACTION_BUTTON_CLASS,
  HRMS_DETAIL_CONTAINER_CLASS,
  HRMS_DETAIL_PAGE_CLASS,
  HrmsDetailField,
  HrmsDetailHeader,
  HrmsDetailSection,
  formatDetailValue,
} from "@/components/hrms/detailComponents";

const STATUS_STYLES: Record<string, string> = {
  present: "border border-[#c5f1d9] bg-[#effcf4] text-[#1c8b52]",
  absent: "border border-[#f7c6cc] bg-[#ffeff1] text-[#c53b50]",
  "on leave": "border border-[#fce3b8] bg-[#fff7e6] text-[#b46915]",
};

export default function LabourDailyAttendanceInfo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [attendance, setAttendance] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        if (!id) return;
        setLoading(true);
        const data = await getDailyAttendanceById(id);
        setAttendance(data);
      } catch (error) {
        console.error("Failed to load attendance", error);
        toast.error("Failed to load attendance");
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleEdit = () => {
    if (!attendance) return;
    navigate(`/hrms/attendance-tracking/daily-attendance/edit/${attendance.id}`);
  };

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
          title="Labour Daily Attendance Information"
          subtitle="View and manage labour daily attendance details"
        />
        <div className="rounded-[20px] border border-[#e4e8f5] bg-white px-8 py-14 text-center text-[#6b759a] shadow-[0_12px_38px_-28px_rgba(63,76,125,0.22)]">
          {message}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return renderStateMessage("Loading...");
  }

  if (!attendance) {
    return renderStateMessage("Daily attendance not found");
  }

  const statusKey = String(attendance.status ?? "").toLowerCase();
  const statusClasses = STATUS_STYLES[statusKey] ?? STATUS_STYLES.present;

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
          title="Labour Daily Attendance Information"
          subtitle="View and manage labour daily attendance details"
          actions={
            <Button onClick={handleEdit} className={HRMS_DETAIL_ACTION_BUTTON_CLASS}>
              <Pencil size={16} strokeWidth={1.8} />
              Edit
            </Button>
          }
        />

        <HrmsDetailSection
          icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
          title="Attendance Information"
          subtitle="Employee and attendance details"
          tone="blue"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Attendance ID" value={attendance.id} tone="blue" />
            <HrmsDetailField label="Employee" value={attendance.employee_name} tone="purple" />
            <HrmsDetailField label="Date" value={formatDetailValue(attendance.date)} tone="teal" />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#546086]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#4ade80]" />
                <span className="tracking-tight">Status</span>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide shadow-[0_10px_24px_-22px_rgba(55,63,106,0.28)] ${statusClasses}`}
              >
                {formatDetailValue(attendance.status)}
              </span>
            </div>
            <HrmsDetailField label="Shift Type" value={attendance.shift_type || "-"} tone="amber" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<Clock4 className="h-6 w-6" strokeWidth={1.8} />}
          title="Schedule & Overtime"
          subtitle="Work timings and overtime hours"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Scheduled In" value={attendance.scheduled_in || "-"} tone="blue" />
            <HrmsDetailField label="Scheduled Out" value={attendance.scheduled_out || "-"} tone="orange" />
            <HrmsDetailField label="Actual In" value={attendance.actual_in || "-"} tone="green" />
            <HrmsDetailField label="Actual Out" value={attendance.actual_out || "-"} tone="pink" />
            <HrmsDetailField label="OT Hours" value={attendance.ot_hours || 0} tone="teal" />
            <HrmsDetailField label="Tour OT Hours" value={attendance.tour_ot_hours || 0} tone="slate" />
          </div>
        </HrmsDetailSection>
      </div>
    </div>
  );
}
