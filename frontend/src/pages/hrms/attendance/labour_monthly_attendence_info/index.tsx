import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  getMonthlyAttendanceById,
  updateMonthlyAttendance,
  getMonthlyAttendances,
  getDailyAttendances,
  getEmployees,
  getLeaves,
} from "@/lib/api";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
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

export default function LabourMonthlyAttendanceInfo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const monthYear = searchParams.get("month") || new Date().toISOString().slice(0, 7); // YYYY-MM
  const [attendance, setAttendance] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Dialog States
  const [openTourDialog, setOpenTourDialog] = useState(false);
  const [openSafetyDialog, setOpenSafetyDialog] = useState(false);

  // Input states
  const [tourDays, setTourDays] = useState("");
  const [safetyAudit, setSafetyAudit] = useState("");

  // Helper function to compute monthly attendance from daily records
  const computeMonthlyAttendanceFromDaily = async (employeeId: string, monthYear: string) => {
    try {
      const [dailyRecords, employees, approvedLeaves] = await Promise.all([
        getDailyAttendances({ month_year: monthYear } as any),
        getEmployees(),
        (async () => {
          const monthStart = `${monthYear}-01`;
          const [y, m] = monthYear.split('-').map(Number);
          const last = new Date(y, m, 0);
          const monthEnd = `${y}-${String(m).padStart(2, '0')}-${String(last.getDate()).padStart(2, '0')}`;
          try {
            return await getLeaves({ status: 'Approved', from: monthStart, to: monthEnd } as any);
          } catch {
            return [];
          }
        })()
      ]);

      const employee = employees.find((e: any) => e.id === employeeId);
      if (!employee) return null;

      // Filter daily records by employee_id and ensure they're in the target month
      const employeeDailyRecords = (dailyRecords || []).filter((d: any) => {
        if (d.employee_id !== employeeId) return false;
        const recordDate = String(d.date).slice(0, 10);
        return recordDate.startsWith(monthYear);
      });
      
      // Calculate attendance stats using same logic as attendance_main
      const toMinutes = (t: any) => {
        if (!t) return null;
        const s = String(t);
        const parts = s.split(":");
        if (parts.length < 2) return null;
        const hh = Number(parts[0]);
        const mm = Number(parts[1]);
        return isNaN(hh) || isNaN(mm) ? null : hh * 60 + mm;
      };

      // Group by day to handle duplicates (same as attendance_main)
      const perDay: Record<string, { 
        present: boolean; 
        leave: boolean; 
        absent: boolean; 
        late: boolean;
        otHours?: number;
        tourOtHours?: number;
      }> = {};
      
      for (const d of employeeDailyRecords) {
        const day = String(d.date).slice(0, 10);
        if (!perDay[day]) {
          perDay[day] = { present: false, leave: false, absent: false, late: false };
        }
        const bucket = perDay[day];
        const status = String(d.status || '').toLowerCase();
        
        if (status === 'present') {
          bucket.present = true;
          // Sum OT hours from daily entries
          bucket.otHours = (bucket.otHours || 0) + parseFloat(d.ot_hours || 0);
          bucket.tourOtHours = (bucket.tourOtHours || 0) + parseFloat(d.tour_ot_hours || 0);
          
          // Check for late marks (8:30 AM threshold for labor)
          const actualIn = toMinutes(d.actual_in);
          const schedIn = toMinutes(d.scheduled_in);
          const compareTime = actualIn !== null ? actualIn : schedIn;
          const lateThreshold = 8 * 60 + 30; // 8:30 AM
          if (compareTime !== null && compareTime > lateThreshold) {
            bucket.late = true;
          }
        } else if (status === 'on leave') {
          bucket.leave = true;
        } else if (status === 'absent') {
          bucket.absent = true;
        }
        
        // If no explicit status provided, treat as Present when there is any time data
        if (!bucket.present && !bucket.leave && !bucket.absent) {
          const actualIn = toMinutes(d.actual_in);
          const schedIn = toMinutes(d.scheduled_in);
          if (actualIn !== null || schedIn !== null) {
            bucket.present = true;
            bucket.otHours = (bucket.otHours || 0) + parseFloat(d.ot_hours || 0);
            bucket.tourOtHours = (bucket.tourOtHours || 0) + parseFloat(d.tour_ot_hours || 0);
          }
        }
      }

      // Add approved leaves
      const employeeLeaves = (approvedLeaves || []).filter((l: any) => 
        l.employee_id === employeeId || l.employee_name === employee.name
      );
      for (const lv of employeeLeaves) {
        const start = new Date(lv.start_date);
        const end = new Date(lv.end_date);
        for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          const dayStr = `${yyyy}-${mm}-${dd}`;
          if (dayStr.startsWith(monthYear)) {
            if (!perDay[dayStr]) {
              perDay[dayStr] = { present: false, leave: false, absent: false, late: false };
            }
            // Mark leave only if not already present
            if (!perDay[dayStr].present) {
              perDay[dayStr].leave = true;
            }
          }
        }
      }

      // Calculate totals from grouped data
      let regularDays = 0, otHours = 0, tourOtHours = 0, leaves = 0, lateMarks = 0;
      const presentDaysSet = new Set<string>();
      
      for (const [day, bucket] of Object.entries(perDay)) {
        if (bucket.present) {
          presentDaysSet.add(day);
          regularDays += 1;
          otHours += (bucket.otHours || 0);
          tourOtHours += (bucket.tourOtHours || 0);
          if (bucket.late) lateMarks += 1;
        }
        if (bucket.leave) leaves += 1;
      }

      const totalDays = new Date(parseInt(monthYear.split('-')[0]), parseInt(monthYear.split('-')[1]), 0).getDate();
      const presentDays = presentDaysSet.size;
      const presentPercentage = totalDays > 0 ? parseFloat(((presentDays / totalDays) * 100).toFixed(2)) : 0;

      return {
        id: null, // No database record yet
        employee_id: employeeId,
        employee_name: employee.name,
        month_year: monthYear,
        regular_days: regularDays,
        late_marks: lateMarks,
        leaves: leaves,
        ot_hours: Number(otHours.toFixed(2)),
        tour_days: 0, // Will be set manually
        tour_ot_hours: Number(tourOtHours.toFixed(2)),
        total_worked_days: regularDays,
        total_days: totalDays,
        present_days: presentDays,
        present_percentage: typeof presentPercentage === 'string' ? parseFloat(presentPercentage) : presentPercentage,
        score: 0,
        late_marks_score: 0,
        leaves_score: 0,
        absenteeism: totalDays - presentDays - leaves,
        total_score: 0,
        audit1: 0,
        safety_audit: 0,
        grand_total: 0,
      };
    } catch (error) {
      console.error("Error computing monthly attendance:", error);
      return null;
    }
  };

  useEffect(() => {
    (async () => {
      try {
        if (!id) return;
        setLoading(true);
        
        // First, try to fetch by ID (in case it's a monthly attendance record ID)
        let monthlyRecord;
        let employeeIdForComputation = id;
        try {
          monthlyRecord = await getMonthlyAttendanceById(id);
          // If we got a monthly record, extract the employee_id for recomputation
          employeeIdForComputation = monthlyRecord?.employee_id || id;
        } catch (error: any) {
          // If not found, it might be an employee ID - compute from daily records
          if (error?.response?.status === 404 || error?.response?.status === 400) {
            // Try to find monthly attendance by employee_id and month_year
            const monthlyRecords = await getMonthlyAttendances({ month_year: monthYear });
            const foundRecord = (monthlyRecords || []).find((r: any) => r.employee_id === id);
            
            if (foundRecord) {
              monthlyRecord = foundRecord;
              employeeIdForComputation = foundRecord.employee_id || id;
            }
          } else {
            throw error;
          }
        }

        // Always recompute from daily records to get fresh Regular Days, OT Hours, Tour OT Hours
        const computedData = await computeMonthlyAttendanceFromDaily(employeeIdForComputation, monthYear);
        
        if (!computedData) {
          throw new Error("Could not compute monthly attendance");
        }

        // Merge computed auto-generated values with stored manual values
        // According to schema: Regular Days, OT Hours, Tour OT Hours are AUTO-GENERATED
        // Only Tour Days and Safety Audit are MANUAL entries
        const mergedData = {
          ...computedData,
          // Use stored values for manual fields only
          id: monthlyRecord?.id || null,
          tour_days: monthlyRecord?.tour_days ?? computedData.tour_days,
          safety_audit: monthlyRecord?.safety_audit ?? computedData.safety_audit,
          // Use stored values for score fields if they exist
          score: monthlyRecord?.score ?? computedData.score,
          late_marks_score: monthlyRecord?.late_marks_score ?? computedData.late_marks_score,
          leaves_score: monthlyRecord?.leaves_score ?? computedData.leaves_score,
          total_score: monthlyRecord?.total_score ?? computedData.total_score,
          audit1: monthlyRecord?.audit1 ?? computedData.audit1,
          grand_total: monthlyRecord?.grand_total ?? computedData.grand_total,
          // Always use computed values for auto-generated fields (these are fresh from daily records)
          // regular_days, ot_hours, tour_ot_hours are already from computedData
        };

        // Recalculate total_worked_days based on regular_days + tour_days
        mergedData.total_worked_days = mergedData.regular_days + (mergedData.tour_days || 0);

        setAttendance(mergedData);
        setTourDays(mergedData?.tour_days?.toString() || "");
        setSafetyAudit(mergedData?.safety_audit?.toString() || "");
      } catch (error: any) {
        console.error("Error loading monthly attendance:", error);
        toast.error(error?.response?.data?.message || error?.message || "Failed to load monthly attendance");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, monthYear]);

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Labour Monthly Attendance Information"
          subtitle="View and manage labour monthly attendance details"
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
    return renderStateMessage("Monthly attendance not found");
  }

  const tourDisplay = attendance.tour_days ?? 0;
  const safetyDisplay = attendance.safety_audit ?? 0;

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Labour Monthly Attendance Information"
          subtitle="View and manage labour monthly attendance details"
        />

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="General Information"
          subtitle="Employee and month details"
          tone="blue"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Attendance ID" value={attendance.id || "-"} tone="blue" />
            <HrmsDetailField label="Employee" value={attendance.employee_name || "-"} tone="purple" />
            <HrmsDetailField label="Month" value={attendance.month_year || "-"} tone="orange" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Attendance Summary"
          subtitle="Monthly attendance statistics and metrics"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            <HrmsDetailField label="Regular Days" value={attendance.regular_days ?? attendance.present_days ?? 0} tone="blue" />
            <HrmsDetailField label="Late Marks" value={attendance.late_marks ?? 0} tone="amber" />
            <HrmsDetailField label="Leaves" value={attendance.leaves ?? 0} tone="pink" />
            <HrmsDetailField label="OT Hours" value={attendance.ot_hours ?? 0} tone="teal" />
            <HrmsDetailField label="Tour OT Hours" value={attendance.tour_ot_hours ?? 0} tone="slate" />
            <HrmsDetailField label="Total Worked Days" value={attendance.total_worked_days ?? 0} tone="green" />
            <HrmsDetailField label="Total Days" value={attendance.total_days ?? 0} tone="orange" />
            <HrmsDetailField label="Present Days" value={attendance.present_days ?? 0} tone="purple" />
            <HrmsDetailField label="Present %" value={`${attendance.present_percentage ?? 0}%`} tone="blue" />
            <HrmsDetailField label="Absenteeism" value={attendance.absenteeism ?? 0} tone="pink" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Manual Inputs"
          subtitle="Tour days and safety audit values"
          tone="green"
          actions={
            <div className="flex flex-wrap items-center gap-3">
              <Button onClick={() => setOpenTourDialog(true)} className={SECONDARY_BUTTON_CLASS}>
                Update Tour Days
              </Button>
              <Button onClick={() => setOpenSafetyDialog(true)} className={SECONDARY_BUTTON_CLASS}>
                Update Safety Audit
              </Button>
            </div>
          }
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <HrmsDetailField label="Tour Days" value={tourDisplay} tone="amber" />
            <HrmsDetailField label="Safety Audit No." value={safetyDisplay} tone="pink" />
            <HrmsDetailField
              label="Total + Safety Audit"
              value={(() => {
                const totalDaysValue = Number(attendance.total_days ?? 0);
                const safetyValue = Number(attendance.safety_audit ?? 0);
                return totalDaysValue + safetyValue;
              })()}
              tone="purple"
            />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<CalendarDays className="h-6 w-6" strokeWidth={1.8} />}
          title="Scores & Audits"
          subtitle="Performance scoring and audit details"
          tone="teal"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Score" value={attendance.score ?? 0} tone="purple" />
            <HrmsDetailField label="Late Marks Score" value={attendance.late_marks_score ?? 0} tone="amber" />
            <HrmsDetailField label="Leaves Score" value={attendance.leaves_score ?? 0} tone="green" />
            <HrmsDetailField label="Total Score" value={attendance.total_score ?? 0} tone="teal" />
            <HrmsDetailField label="Audit 1" value={attendance.audit1 ?? 0} tone="slate" />
            <HrmsDetailField label="Grand Total" value={attendance.grand_total ?? 0} tone="orange" />
          </div>
        </HrmsDetailSection>
      </div>

      <Dialog open={openTourDialog} onOpenChange={setOpenTourDialog}>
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
              onClick={async () => {
                if (!id || !attendance) return;
                try {
                  const tourDaysValue = parseInt(tourDays) || 0;
                  const totalWorkedDays = (attendance.regular_days || attendance.present_days || 0) + tourDaysValue;

                  let monthlyId = attendance.id;
                  if (!monthlyId) {
                    const { createMonthlyAttendance } = await import("@/lib/api");
                    const result = await createMonthlyAttendance({
                      employee: attendance.employee_id,
                      monthYear: attendance.month_year,
                      totalDays: attendance.total_days || 0,
                      presentDays: attendance.present_days || 0,
                      presentPercentage: attendance.present_percentage || 0,
                      score: attendance.score || 0,
                      lateMarks: attendance.late_marks || 0,
                      lateMarksScore: attendance.late_marks_score || 0,
                      leaves: attendance.leaves || 0,
                      leavesScore: attendance.leaves_score || 0,
                      absenteeism: attendance.absenteeism || 0,
                      totalScore: attendance.total_score || 0,
                      audit1: attendance.audit1 || 0,
                      safetyAudit: attendance.safety_audit || 0,
                      grandTotal: attendance.grand_total || 0,
                      regularDays: attendance.regular_days || attendance.present_days || 0,
                      tourDays: tourDaysValue,
                      otHours: attendance.ot_hours || 0,
                      tourOtHours: attendance.tour_ot_hours || 0,
                      totalWorkedDays: totalWorkedDays,
                    });
                    monthlyId = result?.payload?.id || result?.id;
                    if (!monthlyId) {
                      toast.error("Failed to create monthly attendance record");
                      return;
                    }
                    setAttendance({
                      ...attendance,
                      id: monthlyId,
                      tour_days: tourDaysValue,
                      total_worked_days: totalWorkedDays,
                    });
                    navigate(
                      `/hrms/attendance-tracking/monthly-attendance/labour/information/${monthlyId}?month=${attendance.month_year}`,
                      { replace: true },
                    );
                    toast.success("Tour days saved successfully!");
                    setOpenTourDialog(false);
                    return;
                  }

                  await updateMonthlyAttendance(monthlyId, {
                    employee: attendance.employee_id,
                    monthYear: attendance.month_year,
                    totalDays: attendance.total_days || 0,
                    presentDays: attendance.present_days || 0,
                    presentPercentage: attendance.present_percentage || 0,
                    score: attendance.score || 0,
                    lateMarks: attendance.late_marks || 0,
                    lateMarksScore: attendance.late_marks_score || 0,
                    leaves: attendance.leaves || 0,
                    leavesScore: attendance.leaves_score || 0,
                    absenteeism: attendance.absenteeism || 0,
                    totalScore: attendance.total_score || 0,
                    audit1: attendance.audit1 || 0,
                    safetyAudit: attendance.safety_audit || 0,
                    grandTotal: attendance.grand_total || 0,
                    regularDays: attendance.regular_days || attendance.present_days || 0,
                    tourDays: tourDaysValue,
                    otHours: attendance.ot_hours || 0,
                    tourOtHours: attendance.tour_ot_hours || 0,
                    totalWorkedDays: totalWorkedDays,
                  });

                  setAttendance({
                    ...attendance,
                    tour_days: tourDaysValue,
                    total_worked_days: totalWorkedDays,
                  });

                  toast.success("Tour days updated successfully!");
                  setOpenTourDialog(false);
                } catch (error: any) {
                  toast.error(error?.response?.data?.message || "Failed to update tour days");
                }
              }}
            >
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={openSafetyDialog} onOpenChange={setOpenSafetyDialog}>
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
              onClick={async () => {
                if (!id || !attendance) return;
                try {
                  const safetyAuditValue = parseFloat(safetyAudit) || 0;

                  let monthlyId = attendance.id;
                  if (!monthlyId) {
                    const { createMonthlyAttendance } = await import("@/lib/api");
                    const createData = {
                      employee: attendance.employee_id,
                      monthYear: attendance.month_year,
                      totalDays: attendance.total_days || 0,
                      presentDays: attendance.present_days || 0,
                      presentPercentage: attendance.present_percentage || 0,
                      score: attendance.score || 0,
                      lateMarks: attendance.late_marks || 0,
                      lateMarksScore: attendance.late_marks_score || 0,
                      leaves: attendance.leaves || 0,
                      leavesScore: attendance.leaves_score || 0,
                      absenteeism: attendance.absenteeism || 0,
                      totalScore: attendance.total_score || 0,
                      audit1: attendance.audit1 || 0,
                      safetyAudit: safetyAuditValue,
                      grandTotal: attendance.grand_total || 0,
                      regularDays: attendance.regular_days || attendance.present_days || 0,
                      tourDays: attendance.tour_days || 0,
                      otHours: attendance.ot_hours || 0,
                      tourOtHours: attendance.tour_ot_hours || 0,
                      totalWorkedDays:
                        attendance.total_worked_days ||
                        (attendance.regular_days || attendance.present_days || 0) + (attendance.tour_days || 0),
                    };
                    const result = await createMonthlyAttendance(createData);
                    monthlyId = result?.payload?.id || result?.id;
                    if (!monthlyId) {
                      toast.error("Failed to create monthly attendance record");
                      return;
                    }
                    setAttendance({
                      ...attendance,
                      id: monthlyId,
                      safety_audit: safetyAuditValue,
                    });
                    navigate(
                      `/hrms/attendance-tracking/monthly-attendance/labour/information/${monthlyId}?month=${attendance.month_year}`,
                      { replace: true },
                    );
                    toast.success("Safety audit saved successfully!");
                    setOpenSafetyDialog(false);
                    return;
                  }

                  await updateMonthlyAttendance(monthlyId, {
                    employee: attendance.employee_id,
                    monthYear: attendance.month_year,
                    totalDays: attendance.total_days || 0,
                    presentDays: attendance.present_days || 0,
                    presentPercentage: attendance.present_percentage || 0,
                    score: attendance.score || 0,
                    lateMarks: attendance.late_marks || 0,
                    lateMarksScore: attendance.late_marks_score || 0,
                    leaves: attendance.leaves || 0,
                    leavesScore: attendance.leaves_score || 0,
                    absenteeism: attendance.absenteeism || 0,
                    totalScore: attendance.total_score || 0,
                    audit1: attendance.audit1 || 0,
                    safetyAudit: safetyAuditValue,
                    grandTotal: attendance.grand_total || 0,
                    regularDays: attendance.regular_days || attendance.present_days || 0,
                    tourDays: attendance.tour_days || 0,
                    otHours: attendance.ot_hours || 0,
                    tourOtHours: attendance.tour_ot_hours || 0,
                    totalWorkedDays:
                      attendance.total_worked_days ||
                      (attendance.regular_days || attendance.present_days || 0) + (attendance.tour_days || 0),
                  });

                  setAttendance({
                    ...attendance,
                    safety_audit: safetyAuditValue,
                  });

                  toast.success("Safety audit updated successfully!");
                  setOpenSafetyDialog(false);
                } catch (error: any) {
                  toast.error(error?.response?.data?.message || error?.message || "Failed to update safety audit");
                }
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
