import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLeaveById } from "@/lib/api";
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
  approved: "border border-[#c5f1d9] bg-[#effcf4] text-[#1c8b52]",
  pending: "border border-[#fce3b8] bg-[#fff7e6] text-[#b46915]",
  rejected: "border border-[#f7c6cc] bg-[#ffeff1] text-[#c53b50]",
};

const formatDate = (value: any) => {
  const str = String(value ?? "");
  return str.includes("T") ? str.slice(0, 10) : str;
};

const formatTime = (value: any) => {
  const str = String(value ?? "");
  if (!str) return "-";
  if (str.includes("T")) {
    return str.split("T")[1]?.slice(0, 5) || "-";
  }
  return str.slice(0, 5);
};

export default function LeaveInfo() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [leave, setLeave] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    (async () => {
      try {
        setLoading(true);
        const record = await getLeaveById(id);
        setLeave({
          id: record.id,
          employeeName: record.employee_name,
          leavesRequired: record.leaves_required,
          startDate: formatDate(record.start_date),
          startTime: formatTime(record.start_time),
          endDate: formatDate(record.end_date),
          endTime: formatTime(record.end_time),
          leavesTaken: record.leaves_taken,
          reason: record.reason,
          approvedBy: record.approved_by,
          leaveType: record.leave_type,
          status: record.status,
        });
      } catch (error) {
        console.error("Failed to fetch leave info", error);
        setLeave(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleEdit = () => {
    if (leave) {
      navigate(`/hrms/leave-tracking/edit/${leave.id}`);
    }
  };

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<Calendar className="h-6 w-6" strokeWidth={1.8} />}
          title="Leave Information"
          subtitle="View and manage leave details"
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

  if (!leave) {
    return renderStateMessage("Leave not found");
  }

  const statusKey = String(leave.status ?? "").toLowerCase();
  const statusClasses = STATUS_STYLES[statusKey] ?? STATUS_STYLES.pending;

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<Calendar className="h-6 w-6" strokeWidth={1.8} />}
          title="Leave Information"
          subtitle="View and manage leave details"
          actions={
            <Button onClick={handleEdit} className={HRMS_DETAIL_ACTION_BUTTON_CLASS}>
              <Pencil size={16} strokeWidth={1.8} />
              Edit
            </Button>
          }
        />

        <HrmsDetailSection
          icon={<Calendar className="h-6 w-6" strokeWidth={1.8} />}
          title="Basic Information"
          subtitle="Leave request and employee details"
          tone="blue"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Leave ID" value={leave.id} tone="blue" />
            <HrmsDetailField label="Employee Name" value={leave.employeeName} tone="purple" />
            <HrmsDetailField label="Leave Type" value={leave.leaveType} tone="teal" />
            <HrmsDetailField label="Leaves Required" value={leave.leavesRequired} tone="orange" />
            <HrmsDetailField label="Leaves Taken" value={leave.leavesTaken} tone="green" />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#546086]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#f97393]" />
                <span className="tracking-tight">Status</span>
              </div>
              <span
                className={`inline-flex items-center rounded-full px-4 py-1.5 text-xs font-semibold uppercase tracking-wide shadow-[0_10px_24px_-22px_rgba(55,63,106,0.28)] ${statusClasses}`}
              >
                {formatDetailValue(leave.status)}
              </span>
            </div>
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<Calendar className="h-6 w-6" strokeWidth={1.8} />}
          title="Leave Period"
          subtitle="Start and end dates and times"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <HrmsDetailField label="Start Date" value={leave.startDate} tone="blue" />
            <HrmsDetailField label="Start Time" value={leave.startTime} tone="teal" />
            <HrmsDetailField label="End Date" value={leave.endDate} tone="orange" />
            <HrmsDetailField label="End Time" value={leave.endTime} tone="pink" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<Calendar className="h-6 w-6" strokeWidth={1.8} />}
          title="Reason & Approval"
          subtitle="Leave reason and approval information"
          tone="green"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <HrmsDetailField label="Reason" value={leave.reason || "-"} tone="slate" />
            <HrmsDetailField label="Approved By" value={leave.approvedBy || "Pending"} tone="purple" />
          </div>
        </HrmsDetailSection>
      </div>
    </div>
  );
}
