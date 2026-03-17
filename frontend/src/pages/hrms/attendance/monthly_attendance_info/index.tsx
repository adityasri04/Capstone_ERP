import { useEffect, useMemo, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { getMonthlyAttendanceById } from "@/lib/api";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  HRMS_DETAIL_ACTION_BUTTON_CLASS,
  HRMS_DETAIL_CONTAINER_CLASS,
  HRMS_DETAIL_PAGE_CLASS,
  HrmsDetailField,
  HrmsDetailHeader,
  HrmsDetailSection,
} from "@/components/hrms/detailComponents";
import { CalendarDays } from "lucide-react";

const SECONDARY_BUTTON_CLASS =
  "inline-flex items-center gap-2 rounded-[10px] border border-[#d7dcf0] bg-white px-4 py-2 text-sm font-semibold text-[#2f4aff] shadow-[0_8px_20px_-18px_rgba(63,76,125,0.25)] transition hover:bg-[#f3f5ff]";

export default function MonthlyAttendanceInfo() {
  const { id } = useParams();
  const location = useLocation();
  const fallbackRow = useMemo(() => {
    const state = location.state as { row?: any } | undefined;
    return state?.row ?? null;
  }, [location.state]);
  const [attendance, setAttendance] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const [openTourDialog, setOpenTourDialog] = useState(false);
  const [openSafetyDialog, setOpenSafetyDialog] = useState(false);

  const [tourDays, setTourDays] = useState(() => (fallbackRow?.tour_days ?? fallbackRow?.tourDays ?? "").toString());
  const [safetyAudit, setSafetyAudit] = useState(() => (fallbackRow?.safety_audit ?? fallbackRow?.safetyAudit ?? "").toString());

  useEffect(() => {
    (async () => {
      try {
        if (!id) return;
        setLoading(true);
        const data = await getMonthlyAttendanceById(id);
        setAttendance(data);
        setTourDays(data?.tour_days !== undefined && data?.tour_days !== null ? String(data.tour_days) : "");
        setSafetyAudit(data?.safety_audit !== undefined && data?.safety_audit !== null ? String(data.safety_audit) : "");
      } catch (error: any) {
        console.error("Failed to load monthly attendance", error);
        if (!fallbackRow) {
          toast.error("Failed to load monthly attendance");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [id, fallbackRow]);

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Monthly Attendance Information"
          subtitle="View and manage monthly attendance details"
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

  const displayRecord = attendance || fallbackRow;

  if (!displayRecord) {
    return renderStateMessage("Monthly attendance not found");
  }

  const tourDisplay = tourDays || displayRecord.tour_days || displayRecord.tourDays || "-";
  const safetyDisplay = safetyAudit || displayRecord.safety_audit || displayRecord.safetyAudit || "-";
  const canUpdate = Boolean(attendance && attendance.id);
  const monthYear = displayRecord.month_year || displayRecord.monthYear || "-";
  const employeeName = displayRecord.employee_name || displayRecord.employee || "-";
  const totalDays = displayRecord.total_days ?? displayRecord.totalDays ?? 0;
  const presentDays = displayRecord.present_days ?? displayRecord.presentDays ?? 0;
  const percentage = displayRecord.present_percentage ?? displayRecord.percentage ?? 0;
  const leaves = displayRecord.leaves ?? 0;
  const score = displayRecord.score ?? 0;
  const lateMarks = displayRecord.late_marks ?? displayRecord.lateMarks ?? 0;
  const lateMarkScore = displayRecord.late_marks_score ?? displayRecord.lateMarkScore ?? 0;
  const leaveScore = displayRecord.leaves_score ?? displayRecord.leaveScore ?? 0;
  const absentism = displayRecord.absenteeism ?? displayRecord.absentism ?? 0;
  const grandTotal = displayRecord.grand_total ?? 0;

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Monthly Attendance Information"
          subtitle="View and manage monthly attendance details"
        />

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="General Information"
          subtitle="Employee and month details"
          tone="blue"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Attendance ID" value={displayRecord.id || "-"} tone="blue" />
            <HrmsDetailField label="Employee" value={employeeName} tone="purple" />
            <HrmsDetailField label="Month" value={monthYear} tone="orange" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Attendance Summary"
          subtitle="Monthly attendance statistics and metrics"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Total Days" value={totalDays} tone="blue" />
            <HrmsDetailField label="Present Days" value={presentDays} tone="green" />
            <HrmsDetailField label="Attendance %" value={`${percentage}%`} tone="teal" />
            <HrmsDetailField label="Leaves" value={leaves} tone="orange" />
            <HrmsDetailField label="Score" value={score} tone="purple" />
            <HrmsDetailField label="Late Marks" value={lateMarks} tone="amber" />
            <HrmsDetailField label="Late Mark Score" value={lateMarkScore} tone="amber" />
            <HrmsDetailField label="Leave Score" value={leaveScore} tone="pink" />
            <HrmsDetailField label="Absent" value={absentism} tone="slate" />
            <HrmsDetailField label="Grand Total" value={grandTotal} tone="slate" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Additional Tracking"
          subtitle="Tour days and safety audit entries"
          tone="green"
          actions={
            canUpdate ? (
              <div className="flex flex-wrap items-center gap-3">
                <Button onClick={() => setOpenTourDialog(true)} className={SECONDARY_BUTTON_CLASS}>
                  Update Tour Days
                </Button>
                <Button onClick={() => setOpenSafetyDialog(true)} className={SECONDARY_BUTTON_CLASS}>
                  Update Safety Audit
                </Button>
              </div>
            ) : undefined
          }
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <HrmsDetailField label="Tour Days" value={tourDisplay} tone="amber" />
            <HrmsDetailField label="Safety Audit No." value={safetyDisplay} tone="pink" />
          </div>
        </HrmsDetailSection>
      </div>

      <Dialog open={openTourDialog && canUpdate} onOpenChange={setOpenTourDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Tour Days</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Enter number of tour days"
            value={tourDays}
            onChange={(e) => setTourDays(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenTourDialog(false)}>
              Cancel
            </Button>
            <Button
              className={HRMS_DETAIL_ACTION_BUTTON_CLASS}
              onClick={() => {
                toast.success("Tour days updated!");
                setOpenTourDialog(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSafetyDialog && canUpdate} onOpenChange={setOpenSafetyDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Safety Audit Number</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Enter safety audit number"
            value={safetyAudit}
            onChange={(e) => setSafetyAudit(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenSafetyDialog(false)}>
              Cancel
            </Button>
            <Button
              className={HRMS_DETAIL_ACTION_BUTTON_CLASS}
              onClick={() => {
                toast.success("Safety audit updated!");
                setOpenSafetyDialog(false);
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
