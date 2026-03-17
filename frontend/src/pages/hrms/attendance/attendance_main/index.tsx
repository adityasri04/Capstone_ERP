import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState, useEffect, useMemo } from "react";
import { hrmsDailyAttendanceTable as HrmsDailyAttendanceTable } from "@/components/tables/hrmsDailyAttendanceTable";
import { hrmsLabourDailyAttendanceTable as HrmsLabourDailyAttendanceTable } from "@/components/tables/hrmsLabourDailyAttendance";
import { hrmsLabourMonthlyAttendanceTable as HrmsLabourMonthlyAttendanceTable } from "@/components/tables/hrmsLabourMonthlyAttendanceTable";
import { hrmsMonthlyAttendanceTable as HrmsMonthlyAttendanceTable } from "@/components/tables/hrmsMonthlyAttendanceTable";

import { dailyCols } from "./dailyCols";
import { monthlyCols } from "./monthlyCols";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { labourMonthlyCols } from "./labourMonthlyCols";
import { getDailyAttendances, getMonthlyAttendances, deleteDailyAttendance, deleteMonthlyAttendance, getLeaves, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";
import { CalendarDays, UserCheck, UserX, Clock, Users, Gauge, Timer } from "lucide-react";


export default function AttendanceMain() {
  const [mainTab, setMainTab] = useState("employees"); // ✅ top-level tab
  const [subTab, setSubTab] = useState("daily"); // ✅ nested tab (daily/monthly)
  const navigate = useNavigate();

  // Initialize with current date values
  const now = new Date();
  const currentMonthName = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"][now.getMonth()];
  const currentYear = String(now.getFullYear());
  const currentDate = now.toISOString().split('T')[0]; // YYYY-MM-DD format

  const [selectedDate, setSelectedDate] = useState(currentDate);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthName);
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [dailyRows, setDailyRows] = useState<any[]>([]);
  const [monthlyRows, setMonthlyRows] = useState<any[]>([]);
  const [loadingDaily, setLoadingDaily] = useState(false);
  const [loadingMonthly, setLoadingMonthly] = useState(false);

  // Define functions before using them in column definitions
  function onEdit(id: string): void {
    navigate(`/hrms/attendance-tracking/daily-attendance/edit/${id}`);
  }

  function handleEdit(id: string): void {
    navigate(`/hrms/attendance-tracking/monthly-attendance/edit/${id}`);
  }

  async function onDeleteDaily(id: string) {
    // Confirm deletion
    const confirmed = window.confirm("Are you sure you want to delete this daily attendance record?");
    if (!confirmed) return;

    try {
      await deleteDailyAttendance(id);
      toast.success("Daily attendance deleted successfully");
      // Refresh daily data immediately - this will update the UI in real-time
      await loadDaily(selectedDate || undefined);
      // Also refresh monthly so derived totals reflect deletion immediately
      if (selectedMonth && selectedYear) {
        const monthIndex = months.findIndex((m) => m === selectedMonth);
        const mm = String(monthIndex + 1).padStart(2, '0');
        await loadMonthly(`${selectedYear}-${mm}`);
      } else {
        await loadMonthly();
      }
    } catch (e: any) {
      console.error("Error deleting daily attendance:", e);
      toast.error(e?.response?.data?.message || "Failed to delete daily attendance");
    }
  }

  async function onDeleteMonthly(id: string) {
    // Confirm deletion
    const confirmed = window.confirm("Are you sure you want to delete this monthly attendance record?");
    if (!confirmed) return;

    try {
      // Check if this is a computed row (employee_id) or an actual monthly attendance record ID
      // For labour tab, computed rows use employee_id as id, so we need to find the actual monthly record
      let monthlyRecordId = id;
      
      if (mainTab === 'labour') {
        // Try to find the actual monthly attendance record for this employee
        const currentMonthYear = selectedMonth && selectedYear 
          ? `${selectedYear}-${String(months.findIndex((m) => m === selectedMonth) + 1).padStart(2, '0')}`
          : undefined;
        
        if (currentMonthYear) {
          try {
            const monthlyRecords = await getMonthlyAttendances({ month_year: currentMonthYear });
            const monthlyRecord = (monthlyRecords || []).find((r: any) => 
              r.employee_id === id || r.id === id
            );
            if (monthlyRecord && monthlyRecord.id) {
              monthlyRecordId = monthlyRecord.id;
            } else {
              // No monthly record exists, this is a computed row - can't delete what doesn't exist
              toast.info("No monthly attendance record exists to delete. This is computed from daily records.");
              return;
            }
          } catch (e) {
            // If we can't find it, try to delete with the provided ID anyway
          }
        }
      }
      
      await deleteMonthlyAttendance(monthlyRecordId);
      toast.success("Monthly attendance deleted successfully");
      // Refresh monthly data immediately - this will update the UI in real-time
      if (selectedMonth && selectedYear) {
        const monthIndex = months.findIndex((m) => m === selectedMonth);
        const mm = String(monthIndex + 1).padStart(2, '0');
        await loadMonthly(`${selectedYear}-${mm}`);
      } else {
        await loadMonthly();
      }
    } catch (e: any) {
      console.error("Error deleting monthly attendance:", e);
      toast.error(e?.response?.data?.message || "Failed to delete monthly attendance");
    }
  }

  // Initialize column definitions after functions are defined
  const DailyCols = dailyCols(onEdit, onDeleteDaily) as any;
  const MonthlyCols = monthlyCols(handleEdit, onDeleteMonthly) as any;
  const LabourMonthlyCols = labourMonthlyCols(handleEdit, onDeleteMonthly) as any;

  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const years = Array.from({ length: 10 }, (_, i) => `${2025 - i}`);

  const normalizeTimeValue = (timeValue: any) => {
    if (!timeValue && timeValue !== 0) return "";
    const raw = String(timeValue ?? "").trim();
    if (!raw) return "";
    if (raw.includes(":")) {
      const parts = raw.split(":");
      if (parts.length >= 2) {
        const [hours, minutes] = parts;
        const h = Number(hours);
        const m = Number(minutes);
        if (!Number.isNaN(h) && !Number.isNaN(m)) {
          return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        }
      }
    }
    return raw;
  };

  async function loadDaily(date?: string) {
    try {
      setLoadingDaily(true);
      let normalizedDate = date;
      if (date && date.includes('/')) {
        const [dd, mm, yyyy] = date.split('/');
        if (yyyy && mm && dd) normalizedDate = `${yyyy}-${mm.padStart(2,'0')}-${dd.padStart(2,'0')}`;
      }
      const data = await getDailyAttendances(normalizedDate ? { date: normalizedDate } : undefined);
      
      // Filter by designation based on tab
      let allEmployees: any[] = [];
      try {
        allEmployees = await getEmployees();
      } catch {}
      const labourEmpIds = new Set((allEmployees || []).filter((e: any) => {
        const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
        return d === "labour" || d === "labor";
      }).map((e: any) => e.id));
      const nonLabourEmpIds = new Set((allEmployees || []).filter((e: any) => {
        const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
        return d !== "labour" && d !== "labor";
      }).map((e: any) => e.id));
      
      const filtered = (data || []).filter((d: any) => {
        const empId = d.employee_id || '';
        if (mainTab === 'labour') return labourEmpIds.has(empId);
        if (mainTab === 'employees') return nonLabourEmpIds.has(empId);
        return true;
      });
      
      console.debug("HRMS Daily Attendance raw rows", filtered);
      const mapped = filtered.map((d: any) => {
        const scheduledInValue = normalizeTimeValue(d.scheduled_in ?? d.scheduledIn ?? d.scheduled_in_time ?? d.scheduledInTime);
        const scheduledOutValue = normalizeTimeValue(d.scheduled_out ?? d.scheduledOut ?? d.scheduled_out_time ?? d.scheduledOutTime);
        const actualInValue = normalizeTimeValue(d.actual_in ?? d.actualIn ?? d.actual_in_time ?? d.actualInTime);
        const actualOutValue = normalizeTimeValue(d.actual_out ?? d.actualOut ?? d.actual_out_time ?? d.actualOutTime);

        return {
          ...d,
          date: String(d.date).slice(0,10),
          scheduled_in: scheduledInValue,
          scheduledIn: scheduledInValue,
          scheduled_in_time: scheduledInValue,
          scheduledOut: scheduledOutValue,
          scheduled_out: scheduledOutValue,
          scheduled_out_time: scheduledOutValue,
          actual_in: actualInValue,
          actualIn: actualInValue,
          actual_in_time: actualInValue,
          actual_out: actualOutValue,
          actualOut: actualOutValue,
          actual_out_time: actualOutValue,
        };
      });
      console.debug("HRMS Daily Attendance mapped rows", mapped);
      setDailyRows(mapped);
    } finally {
      setLoadingDaily(false);
    }
  }

  async function loadMonthly(monthYear?: string) {
    try {
      setLoadingMonthly(true);
      const data = await getMonthlyAttendances(monthYear ? { month_year: monthYear } : undefined);
      let rows = (data || []).map((m: any) => ({
        id: m.id,
        employee: m.employee_name,
        totalDays: m.total_days,
        presentDays: m.present_days,
        percentage: m.present_percentage,
        score: m.score,
        lateMarks: m.late_marks,
        lateMarkScore: m.late_marks_score,
        leaves: m.leaves,
        leaveScore: m.leaves_score,
        absentism: m.absenteeism,
        month_year: m.month_year,
      }));

      // Build monthly view purely from daily records to ensure correctness
      if (monthYear) {
        // Get employees to filter by designation
        let allEmployees: any[] = [];
        try {
          allEmployees = await getEmployees();
        } catch {}
        const labourEmpIds = new Set((allEmployees || []).filter((e: any) => {
          const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
          return d === "labour" || d === "labor";
        }).map((e: any) => e.id));
        const nonLabourEmpIds = new Set((allEmployees || []).filter((e: any) => {
          const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
          return d !== "labour" && d !== "labor";
        }).map((e: any) => e.id));

        const daily = await getDailyAttendances({ month_year: monthYear } as any);
        const toMinutes = (t: any) => {
          if (!t) return null;
          const s = String(t);
          const parts = s.split(":");
          if (parts.length < 2) return null;
          const hh = Number(parts[0]);
          const mm = Number(parts[1]);
          return isNaN(hh) || isNaN(mm) ? null : hh * 60 + mm;
        };

        const lateThresholdMins = mainTab === 'labour' ? (8 * 60 + 30) : (9 * 60);
        const perEmpPerDay: Record<string, { 
          name: string; 
          empId: string;
          days: Record<string, {
            tourOtHours: number; 
            present: boolean; 
            leave: boolean; 
            absent: boolean; 
            late: boolean;
            shiftType?: string;
            otHours?: number;
          }> 
        }> = {};
        
        // Create a mapping from employee name to ID for consistent key matching
        const nameToIdMap: Record<string, string> = {};
        for (const emp of allEmployees) {
          const empName = (emp.name || '').toString().trim();
          if (empName && emp.id) {
            nameToIdMap[empName.toLowerCase()] = emp.id;
          }
        }
        
        for (const d of (daily || [])) {
          const empId = d.employee_id || '';
          // Filter based on tab: labour tab shows only labour, employees tab shows only non-labour
          if (mainTab === 'labour' && empId && !labourEmpIds.has(empId)) continue;
          if (mainTab === 'employees' && empId && !nonLabourEmpIds.has(empId)) continue;
          
          // Use employee ID as the primary key for consistent matching
          let idKey = empId;
          if (!idKey) {
            // Fallback: try to find ID from name
            const empName = (d.employee_name || d.employee || '').toString().trim();
            idKey = nameToIdMap[empName.toLowerCase()] || empName || String(d.id);
          }
          
          const displayName = d.employee_name || d.employee || String(idKey);
          const day = String(d.date).slice(0,10);
          if (!perEmpPerDay[idKey]) perEmpPerDay[idKey] = { name: displayName, empId: empId || idKey, days: {} };
          if (!perEmpPerDay[idKey].days[day]) perEmpPerDay[idKey].days[day] = { present: false, leave: false, absent: false, late: false, tourOtHours: 0 };
          const bucket = perEmpPerDay[idKey].days[day];
          const status = String(d.status || '').toLowerCase();
          if (status === 'present') bucket.present = true;
          if (status === 'on leave') bucket.leave = true;
          if (status === 'absent') bucket.absent = true;
          const actualIn = toMinutes(d.actual_in);
          const schedIn = toMinutes(d.scheduled_in);
          const compareTime = actualIn !== null ? actualIn : schedIn;
          if (compareTime !== null && compareTime > lateThresholdMins) bucket.late = true;
          // If no explicit status provided, treat as Present when there is any time data
          if (!bucket.present && !bucket.leave && !bucket.absent) {
            if (actualIn !== null || schedIn !== null) bucket.present = true;
          }
          
          // Store shift type and OT for labour calculations
          if (mainTab === 'labour') {
            bucket.shiftType = String(d.shift_type || 'General');
            // Use stored OT hours from database instead of calculating
            bucket.otHours = parseFloat(d.ot_hours || 0);
            bucket.tourOtHours = parseFloat(d.tour_ot_hours || 0);
          }
        }

        // Merge approved leaves into monthly aggregation window
        const monthStart = `${monthYear}-01`;
        const monthEnd = (() => {
          const [y, m] = monthYear.split('-').map(Number);
          const last = new Date(y, m, 0); // last day of month
          const yyyy = String(last.getFullYear());
          const mm = String(last.getMonth() + 1).padStart(2, '0');
          const dd = String(last.getDate()).padStart(2, '0');
          return `${yyyy}-${mm}-${dd}`;
        })();
        try {
          const approvedLeaves = await getLeaves({ status: 'Approved', from: monthStart, to: monthEnd } as any);
          for (const lv of (approvedLeaves || [])) {
            const name = lv.employee_name || lv.employee || '';
            if (!name) continue;
            const empObj = allEmployees.find((e: any) => 
              (e.name || '').toString().trim() === name.trim() || 
              e.id === lv.employee_id
            );
            const empId = empObj?.id || '';
            // Filter based on tab
            if (mainTab === 'labour' && empId && !labourEmpIds.has(empId)) continue;
            if (mainTab === 'employees' && empId && !nonLabourEmpIds.has(empId)) continue;
            
            // Use the same key matching logic as daily entries
            let key = empId;
            if (!key) {
              key = nameToIdMap[name.trim().toLowerCase()] || name;
            }
            
            // Only add leave if employee already has daily entries OR if we have a valid employee ID
            // This ensures we only count leaves for employees we can properly match
            if (!perEmpPerDay[key] && !empId) continue; // Skip if no employee ID and no existing entries
            
            // iterate each day in the leave period, clamp to month
            const start = new Date(lv.start_date);
            const end = new Date(lv.end_date);
            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
              const yyyy = d.getFullYear();
              const mm = String(d.getMonth() + 1).padStart(2, '0');
              const dd = String(d.getDate()).padStart(2, '0');
              const day = `${yyyy}-${mm}-${dd}`;
              if (!day.startsWith(monthYear)) continue;
              if (!perEmpPerDay[key]) {
                // Only create new entry if we have a valid employee ID
                if (!empId) continue;
                perEmpPerDay[key] = { name, empId, days: {} };
              }
              if (!perEmpPerDay[key].days[day]) perEmpPerDay[key].days[day] = { present: false, leave: false, absent: false, late: false, tourOtHours: 0 };
              // mark leave only if not already present
              if (!perEmpPerDay[key].days[day].present) perEmpPerDay[key].days[day].leave = true;
            }
          }
        } catch {}
        
        const computed = Object.keys(perEmpPerDay).map((empKey) => {
          const { name, days } = perEmpPerDay[empKey];
          
          if (mainTab === 'labour') {
            // Labour-specific calculations per new schema
            // Regular Days: Autogenerated (count of present days)
            // OT Hours: Sum of all daily OT entries (autogenerated in monthly)
            // Tour Days: Manual (in monthly form) - will be 0 here, should come from monthly record
            // Tour OT Hours: Sum of all daily Tour OT entries (autogenerated in monthly)
            // Total Worked Days: Autogenerated (regular_days + tour_days)
            let regularDays = 0, otHours = 0, tourOtHours = 0, leaves = 0;
            for (const dKey of Object.keys(days)) {
              const b = (days as any)[dKey];
              if (b.leave) leaves += 1;
              if (b.present) {
                // Count all present days as regular days (tour days are manual in monthly form)
                regularDays += 1;
                // Sum OT hours from daily entries
                otHours += (b.otHours || 0);
                // Sum Tour OT hours from daily entries
                tourOtHours += (b.tourOtHours || 0);
              }
            }
            // Tour days should come from monthly attendance record (manual entry)
            // For now, set to 0 as it will be populated from monthly record if exists
            const tourDays = 0;
            const totalWorkedDays = regularDays + tourDays;
            return {
              id: empKey,
              employee: name,
              employee_id: perEmpPerDay[empKey].empId,
              month_year: monthYear,
              regularDays,
              otHours: Number(otHours.toFixed(2)),
              tourDays,
              tourOtHours: Number(tourOtHours.toFixed(2)),
              leaves,
              totalWorkedDays,
            };
          } else {
            // Employee standard calculations
            let totalDays = 0, presentDays = 0, leaves = 0, absentism = 0, lateMarks = 0;
            for (const dKey of Object.keys(days)) {
              const b = (days as any)[dKey];
              totalDays += 1;
              // Count based on priority: present > leave > absent
              if (b.present) {
                presentDays += 1;
              } else if (b.leave) {
                leaves += 1;
              } else if (b.absent) {
                absentism += 1;
              }
              if (b.late) lateMarks += 1;
            }
            // Verify total matches sum
            const calculatedTotal = presentDays + leaves + absentism;
            if (calculatedTotal !== totalDays) {
              // Adjust total to match actual sum (shouldn't happen, but fix if it does)
              totalDays = calculatedTotal;
            }
            const percentage = totalDays > 0 ? Number(((presentDays / totalDays) * 100).toFixed(2)) : 0;
            return {
              id: empKey,
              employee: name,
              totalDays,
              presentDays,
              percentage,
              score: 0,
              lateMarks,
              lateMarkScore: lateMarks,
              leaves,
              leaveScore: leaves,
              absentism,
              month_year: monthYear,
            };
          }
        });
        
        // Merge computed values with existing monthly records to get tour_days (manual entry)
        if (mainTab === 'labour') {
          // Get existing monthly records for this month
          const monthlyData = await getMonthlyAttendances(monthYear ? { month_year: monthYear } : undefined);
          const monthlyRecordsMap = new Map();
          for (const r of (monthlyData || [])) {
            const empId = r.employee_id;
            if (empId && labourEmpIds.has(empId)) {
              monthlyRecordsMap.set(empId, r);
            }
          }
          
          // Merge computed values with stored monthly values
          rows = computed.map((comp: any) => {
            const empId = allEmployees.find((e: any) => e.name === comp.employee || e.id === comp.id)?.id || comp.id;
            const monthly = monthlyRecordsMap.get(empId);
            if (monthly) {
              // Use stored tour_days from monthly record (manual entry)
              // Use computed OT hours and tour OT hours (sum of daily entries)
              // Use computed regular days (count of present days)
            return {
              id: monthly.id || comp.id,
              employee: comp.employee,
              employee_id: empId,
              month_year: monthYear,
              regularDays: comp.regularDays,
              otHours: comp.otHours,
              tourDays: monthly.tour_days || 0,
              tourOtHours: comp.tourOtHours,
              leaves: comp.leaves,
              totalWorkedDays: comp.regularDays + (monthly.tour_days || 0),
            };
            }
            // If no monthly record exists, return computed data with employee_id and month_year
            return {
              ...comp,
              employee_id: empId,
              month_year: monthYear,
            };
          });
        } else {
          rows = computed;
        }
      } else {
        // Filter existing monthly records based on tab
        let allEmployees: any[] = [];
        try {
          allEmployees = await getEmployees();
        } catch {}
        const labourEmpIds = new Set((allEmployees || []).filter((e: any) => {
          const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
          return d === "labour" || d === "labor";
        }).map((e: any) => e.id));
        const nonLabourEmpIds = new Set((allEmployees || []).filter((e: any) => {
          const d = (e.designation || e.Designation || "").toString().trim().toLowerCase();
          return d !== "labour" && d !== "labor";
        }).map((e: any) => e.id));
        
        rows = rows.filter((r: any) => {
          // Find employee ID from name or use id field
          const emp = allEmployees.find((e: any) => e.name === r.employee || e.id === r.id);
          if (!emp) return true; // Keep if can't determine
          if (mainTab === 'labour') return labourEmpIds.has(emp.id);
          if (mainTab === 'employees') return nonLabourEmpIds.has(emp.id);
          return true;
        });
        
        // If labour tab, transform to labour format using stored values
        if (mainTab === 'labour') {
          rows = rows.map((r: any) => ({
            id: r.id,
            employee: r.employee_name || r.employee,
            employee_id: r.employee_id,
            month_year: r.month_year || monthYear,
            regularDays: r.regular_days || r.presentDays || 0,
            otHours: r.ot_hours || 0,
            tourDays: r.tour_days || 0,
            tourOtHours: r.tour_ot_hours || 0,
            leaves: r.leaves || 0,
            totalWorkedDays: r.total_worked_days || (r.regular_days || 0) + (r.tour_days || 0),
          }));
        }
      }

      // Show only meaningful rows
      if (mainTab === 'labour') {
        rows = rows.filter((r: any) => (r.totalWorkedDays || 0) > 0 || (r.leaves || 0) > 0);
      } else {
        rows = rows.filter((r: any) => (r.totalDays || 0) > 0 || (r.leaves || 0) > 0);
      }
      setMonthlyRows(rows);
    } finally {
      setLoadingMonthly(false);
    }
  }

  useEffect(() => {
    loadDaily(selectedDate || undefined);
  }, [selectedDate, mainTab]);

  useEffect(() => {
    // Convert month name + year → YYYY-MM
    if (selectedMonth && selectedYear) {
      const monthIndex = months.findIndex((m) => m === selectedMonth);
      const mm = String(monthIndex + 1).padStart(2, '0');
      loadMonthly(`${selectedYear}-${mm}`);
    } else {
      loadMonthly();
    }
  }, [selectedMonth, selectedYear, mainTab]);

  const attendanceSummary = useMemo(() => {
    if (subTab === "daily") {
      const total = dailyRows.length;
      const present = dailyRows.filter((row: any) => String(row.status || row.Status || "").toLowerCase() === "present").length;
      const leave = dailyRows.filter((row: any) => String(row.status || row.Status || "").toLowerCase() === "on leave").length;
      const absent = dailyRows.filter((row: any) => String(row.status || row.Status || "").toLowerCase() === "absent").length;

      return [
        { label: "Total Entries", value: total, icon: <CalendarDays className="h-4 w-4" /> },
        { label: "Present", value: present, icon: <UserCheck className="h-4 w-4" /> },
        { label: "On Leave", value: leave, icon: <Clock className="h-4 w-4" /> },
        { label: "Absent", value: absent, icon: <UserX className="h-4 w-4" /> },
      ];
    }

    if (mainTab === "employees") {
      const total = monthlyRows.length;
      const aggregates = (monthlyRows as any[]).reduce(
        (acc, row) => {
          acc.present += Number(row.presentDays || 0);
          acc.leaves += Number(row.leaves || 0);
          acc.absent += Number(row.absentism || 0);
          acc.percentage += Number(row.percentage || 0);
          acc.lateMarks += Number(row.lateMarks || 0);
          return acc;
        },
        { present: 0, leaves: 0, absent: 0, percentage: 0, lateMarks: 0 },
      );

      const averageAttendance = total > 0 ? (aggregates.percentage / total).toFixed(1) : "0.0";

      return [
        { label: "Total Employees", value: total, icon: <Users className="h-4 w-4" /> },
        { label: "Avg Attendance", value: `${averageAttendance}%`, icon: <Gauge className="h-4 w-4" /> },
        { label: "Leave Days", value: aggregates.leaves, icon: <Clock className="h-4 w-4" /> },
        { label: "Late Marks", value: aggregates.lateMarks, icon: <Timer className="h-4 w-4" /> },
      ];
    }

    const total = monthlyRows.length;
    const aggregates = (monthlyRows as any[]).reduce(
      (acc, row) => {
        acc.worked += Number(row.totalWorkedDays || row.totalDays || 0);
        acc.leaves += Number(row.leaves || 0);
        acc.ot += Number(row.otHours || 0);
        return acc;
      },
      { worked: 0, leaves: 0, ot: 0 },
    );

    return [
      { label: "Total Workforce", value: total, icon: <Users className="h-4 w-4" /> },
      { label: "Worked Days", value: aggregates.worked, icon: <CalendarDays className="h-4 w-4" /> },
      { label: "Leaves", value: aggregates.leaves, icon: <Clock className="h-4 w-4" /> },
      { label: "OT Hours", value: aggregates.ot.toFixed(1), icon: <Timer className="h-4 w-4" /> },
    ];
  }, [dailyRows, monthlyRows, subTab, mainTab]);

  return (
    <div className="min-h-screen bg-slate-50 px-6 py-6">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <HrmsPageHeader
          title="Attendance Tracking"
          description="Track and manage employee and labour attendance"
          icon={CalendarDays}
          stats={attendanceSummary}
        />

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <Tabs value={mainTab} onValueChange={setMainTab} className="space-y-6">
            <TabsList className="gap-4">
              <TabsTrigger value="employees">Employees</TabsTrigger>
              <TabsTrigger value="labour">Labour</TabsTrigger>
            </TabsList>

            <TabsContent value="employees" className="space-y-6">
              <Tabs value={subTab} onValueChange={setSubTab} className="space-y-6">
                <TabsList className="gap-4">
                  <TabsTrigger value="daily">Daily</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>

                <TabsContent value="daily" className="space-y-6">
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50/80 p-4">
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      containerClassName="w-full sm:w-56"
                      className="h-11 rounded-xl border-slate-200 bg-white"
                    />
                  </div>

                  <HrmsDailyAttendanceTable
                    columns={DailyCols}
                    onAddItem={() => navigate("daily-attendance/employee/add")}
                    data={dailyRows as any}
                    isLoading={loadingDaily}
                    searchPlaceholder="Search daily attendance"
                    exportFileName="employee-daily-attendance.csv"
                    addText="New Daily Entry"
                  />
                </TabsContent>

                <TabsContent value="monthly" className="space-y-6">
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50/80 p-4">
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-44">
                        <SelectValue placeholder="Select month" />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month} value={month}>
                            {month}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-32">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <HrmsMonthlyAttendanceTable
                    columns={MonthlyCols}
                    data={monthlyRows as any}
                    isLoading={loadingMonthly}
                    searchPlaceholder="Search monthly attendance"
                    exportFileName="employee-monthly-attendance.csv"
                  />
                </TabsContent>
              </Tabs>
            </TabsContent>

            <TabsContent value="labour" className="space-y-6">
              <Tabs value={subTab} onValueChange={setSubTab} className="space-y-6">
                <TabsList className="gap-4">
                  <TabsTrigger value="daily">Daily</TabsTrigger>
                  <TabsTrigger value="monthly">Monthly</TabsTrigger>
                </TabsList>

                <TabsContent value="daily" className="space-y-6">
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50/80 p-4">
                    <Input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      containerClassName="w-full sm:w-56"
                      className="h-11 rounded-xl border-slate-200 bg-white"
                    />
                  </div>

                  <HrmsLabourDailyAttendanceTable
                    columns={DailyCols}
                    onAddItem={() => navigate("daily-attendance/labour/add")}
                    data={dailyRows as any}
                    isLoading={loadingDaily}
                    searchPlaceholder="Search labour attendance"
                    exportFileName="labour-daily-attendance.csv"
                    addText="New Labour Entry"
                  />
                </TabsContent>

                <TabsContent value="monthly" className="space-y-6">
                  <div className="flex flex-wrap items-center gap-4 rounded-xl bg-slate-50/80 p-4">
                    <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-44">
                        <SelectValue placeholder="Select month" />
                      </SelectTrigger>
                      <SelectContent>
                        {months.map((month) => (
                          <SelectItem key={month} value={month}>
                            {month}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <Select value={selectedYear} onValueChange={setSelectedYear}>
                      <SelectTrigger className="h-11 w-full rounded-xl border-slate-200 bg-white sm:w-32">
                        <SelectValue placeholder="Select year" />
                      </SelectTrigger>
                      <SelectContent>
                        {years.map((year) => (
                          <SelectItem key={year} value={year}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <HrmsLabourMonthlyAttendanceTable
                    columns={LabourMonthlyCols}
                    data={monthlyRows as any}
                    isLoading={loadingMonthly}
                    searchPlaceholder="Search labour monthly"
                    exportFileName="labour-monthly-attendance.csv"
                  />
                </TabsContent>
              </Tabs>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
