import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PayrollLabour } from "@/types/payroll";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getPayslips, updatePayslip } from "@/lib/api";

interface LabourEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  labour: PayrollLabour | null;
  onSave: (updatedLabour: PayrollLabour) => void;
}

interface ExtendedLabourFormData extends PayrollLabour {
  regular_days: number;
  regular_wages: number;
  ot_hours: number;
  ot_wages: number;
  tour_days: number;
  tour_wages: number;
  tour_ot_hours: number;
  tour_ot_wages: number;
  leaves: number;
  leave_wages: number;
  total_worked_days: number;
  total_wages: number;
  ppf: number;
  esi: number;
  professional_tax: number;
  advance: number;
  penalties: number;
  total_deductions: number;
  advance_start: number;
  advance_deduced: number;
  advance_added: number;
  advance_utilised: number;
  advance_end: number;
  net_paid: number;
}

export function LabourEditModal({ isOpen, onClose, labour, onSave }: LabourEditModalProps) {
  const [formData, setFormData] = useState<ExtendedLabourFormData | null>(null);
  const [loading, setLoading] = useState(false);
  const [payslipId, setPayslipId] = useState<string | null>(null);

  useEffect(() => {
    const loadLabourData = async () => {
      if (!labour) return;
      
      setLoading(true);
      try {
        // Get month_year from labour or use current month
        const labMonthYear = labour.month_year || 
          `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        
        // Try to fetch existing payslip first - use saved payslip_data if available
        let savedPayslipData: any = null;
        try {
          const payslips = await getPayslips({ 
            employee_id: labour.employee_id, 
            month_year: labMonthYear,
            type: 'labour' 
          });
          if (payslips && payslips.length > 0) {
            savedPayslipData = payslips[0].payslip_data || null;
            setPayslipId(payslips[0].id || null);
          }
        } catch (e) {
          // Payslip may not exist, continue with fallback data
        }

        // If we have saved payslip_data, use it directly
        if (savedPayslipData) {
          setFormData({
            ...labour,
            regular_days: savedPayslipData.regular_days || 0,
            regular_wages: savedPayslipData.regular_wages || 0,
            ot_hours: savedPayslipData.ot_hours || 0,
            ot_wages: savedPayslipData.ot_wages || 0,
            tour_days: savedPayslipData.tour_days || 0,
            tour_wages: savedPayslipData.tour_wages || 0,
            tour_ot_hours: savedPayslipData.tour_ot_hours || 0,
            tour_ot_wages: savedPayslipData.tour_ot_wages || 0,
            leaves: savedPayslipData.leaves || 0,
            leave_wages: savedPayslipData.leave_wages || 0,
            total_worked_days: savedPayslipData.total_worked_days || 0,
            total_wages: savedPayslipData.total_wages || 0,
            ppf: savedPayslipData.ppf || 0,
            esi: savedPayslipData.esi || 0,
            professional_tax: savedPayslipData.professional_tax || 0,
            advance: savedPayslipData.advance || 0,
            penalties: savedPayslipData.penalties || 0,
            total_deductions: savedPayslipData.total_deductions || 0,
            advance_start: savedPayslipData.advance_start || 0,
            advance_deduced: savedPayslipData.advance_deduced || 0,
            advance_added: savedPayslipData.advance_added || 0,
            advance_utilised: savedPayslipData.advance_utilised || 0,
            advance_end: savedPayslipData.advance_end || 0,
            net_paid: savedPayslipData.net_paid || 0,
          });
          setLoading(false);
          return;
        }

        // Fallback: Use default calculations if no saved payslip exists
        const wagesPerDay = labour.wages_per_day;
        const regularDays = 20;
        const regularWages = regularDays * wagesPerDay;
        const otHours = 10;
        const otWages = otHours * (wagesPerDay / 8) * 1.5;
        const tourDays = 2;
        const tourWages = tourDays * wagesPerDay * 1.2;
        const tourOtHours = 5;
        const tourOtWages = tourOtHours * (wagesPerDay / 8) * 1.8;
        const leaves = 2;
        const leaveWages = 0;
        const totalWorkedDays = regularDays + tourDays;
        const totalWages = regularWages + otWages + tourWages + tourOtWages + leaveWages;
        
        const ppf = Math.round(totalWages * 0.12);
        const esi = Math.round(totalWages * 0.0075);
        const professionalTax = 200;
        const advance = 2000;
        const penalties = 0;
        const totalDeductions = ppf + esi + professionalTax + advance + penalties;
        
        const advanceStart = 15000;
        const advanceDeduced = 2000;
        const advanceAdded = 5000;
        const advanceUtilised = advanceDeduced;
        const advanceEnd = advanceStart - advanceDeduced + advanceAdded;
        
        const netPaid = totalWages - totalDeductions;

        setFormData({
          ...labour,
          regular_days: regularDays,
          regular_wages: regularWages,
          ot_hours: otHours,
          ot_wages: Math.round(otWages),
          tour_days: tourDays,
          tour_wages: Math.round(tourWages),
          tour_ot_hours: tourOtHours,
          tour_ot_wages: Math.round(tourOtWages),
          leaves: leaves,
          leave_wages: leaveWages,
          total_worked_days: totalWorkedDays,
          total_wages: Math.round(totalWages),
          ppf: ppf,
          esi: esi,
          professional_tax: professionalTax,
          advance: advance,
          penalties: penalties,
          total_deductions: totalDeductions,
          advance_start: advanceStart,
          advance_deduced: advanceDeduced,
          advance_added: advanceAdded,
          advance_utilised: advanceUtilised,
          advance_end: advanceEnd,
          net_paid: Math.round(netPaid),
        });
      } catch (error) {
        console.error("Error loading labour data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (labour) {
      loadLabourData();
    }
  }, [labour]);

  const handleSave = async () => {
    if (formData) {
      const updatedLabour: PayrollLabour = {
        id: formData.id,
        employee_id: formData.employee_id,
        labour_name: formData.labour_name,
        department: formData.department,
        designation: formData.designation,
        email: formData.email,
        wages_per_day: formData.wages_per_day,
        deductions: formData.total_deductions,
        net_pay: formData.net_paid,
      };

      // Also update the payslip with the updated payslip_data
      if (payslipId) {
        try {
          await updatePayslip(payslipId, {
            payslip_data: {
              employee_id: formData.employee_id,
              labour_name: formData.labour_name,
              wages_per_day: formData.wages_per_day,
              regular_days: formData.regular_days,
              regular_wages: formData.regular_wages,
              ot_hours: formData.ot_hours,
              ot_wages: formData.ot_wages,
              tour_days: formData.tour_days,
              tour_wages: formData.tour_wages,
              tour_ot_hours: formData.tour_ot_hours,
              tour_ot_wages: formData.tour_ot_wages,
              leaves: formData.leaves,
              leave_wages: formData.leave_wages,
              total_worked_days: formData.total_worked_days,
              total_wages: formData.total_wages,
              ppf: formData.ppf,
              esi: formData.esi,
              professional_tax: formData.professional_tax,
              advance: formData.advance,
              penalties: formData.penalties,
              total_deductions: formData.total_deductions,
              advance_start: formData.advance_start,
              advance_deduced: formData.advance_deduced,
              advance_added: formData.advance_added,
              advance_utilised: formData.advance_utilised,
              advance_end: formData.advance_end,
              net_paid: formData.net_paid,
            }
          });
        } catch (error) {
          console.error("Error updating payslip:", error);
          // Continue anyway - the payroll labour record is still updated
        }
      }

      onSave(updatedLabour);
      onClose();
    }
  };

  if (!formData || loading) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Loading labour data...</DialogTitle>
          </DialogHeader>
          <div className="p-8 text-center">Please wait...</div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Edit Payroll - {formData.labour_name}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Labour Information */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Labour Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">Name</label>
                <Input
                  value={formData.labour_name}
                  onChange={(e) =>
                    setFormData({ ...formData, labour_name: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Wages/Day (₹)</label>
                <Input
                  type="number"
                  value={formData.wages_per_day}
                  onChange={(e) =>
                    setFormData({ ...formData, wages_per_day: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          {/* Work Details */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Work Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">Regular Days</label>
                <Input
                  type="number"
                  value={formData.regular_days}
                  onChange={(e) =>
                    setFormData({ ...formData, regular_days: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Regular Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.regular_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, regular_wages: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">O/T Hours</label>
                <Input
                  type="number"
                  value={formData.ot_hours}
                  onChange={(e) =>
                    setFormData({ ...formData, ot_hours: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">O/T Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.ot_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, ot_wages: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Tour Days</label>
                <Input
                  type="number"
                  value={formData.tour_days}
                  onChange={(e) =>
                    setFormData({ ...formData, tour_days: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Tour Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.tour_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, tour_wages: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Tour O/T Hours</label>
                <Input
                  type="number"
                  value={formData.tour_ot_hours}
                  onChange={(e) =>
                    setFormData({ ...formData, tour_ot_hours: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Tour O/T Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.tour_ot_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, tour_ot_wages: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Leaves</label>
                <Input
                  type="number"
                  value={formData.leaves}
                  onChange={(e) =>
                    setFormData({ ...formData, leaves: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Leave Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.leave_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, leave_wages: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Total Worked Days</label>
                <Input
                  type="number"
                  value={formData.total_worked_days}
                  onChange={(e) =>
                    setFormData({ ...formData, total_worked_days: Number(e.target.value) })
                  }
                  className="font-semibold"
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Total Wages (₹)</label>
                <Input
                  type="number"
                  value={formData.total_wages}
                  onChange={(e) =>
                    setFormData({ ...formData, total_wages: Number(e.target.value) })
                  }
                  className="font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Deductions</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">PPF (₹)</label>
                <Input
                  type="number"
                  value={formData.ppf}
                  onChange={(e) =>
                    setFormData({ ...formData, ppf: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">ESI (₹)</label>
                <Input
                  type="number"
                  value={formData.esi}
                  onChange={(e) =>
                    setFormData({ ...formData, esi: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">P.Tax (₹)</label>
                <Input
                  type="number"
                  value={formData.professional_tax}
                  onChange={(e) =>
                    setFormData({ ...formData, professional_tax: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Advance (₹)</label>
                <Input
                  type="number"
                  value={formData.advance}
                  onChange={(e) =>
                    setFormData({ ...formData, advance: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Penalties (₹)</label>
                <Input
                  type="number"
                  value={formData.penalties}
                  onChange={(e) =>
                    setFormData({ ...formData, penalties: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Total Deductions (₹)</label>
                <Input
                  type="number"
                  value={formData.total_deductions}
                  onChange={(e) =>
                    setFormData({ ...formData, total_deductions: Number(e.target.value) })
                  }
                  className="font-semibold"
                />
              </div>
            </div>
          </div>

          {/* Advance Tracking */}
          <div>
            <h3 className="font-semibold text-lg border-b pb-2 mb-4">Advance Tracking</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium block mb-2">At Start (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_start}
                  onChange={(e) =>
                    setFormData({ ...formData, advance_start: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Deduced (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_deduced}
                  onChange={(e) =>
                    setFormData({ ...formData, advance_deduced: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Added (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_added}
                  onChange={(e) =>
                    setFormData({ ...formData, advance_added: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">Utilised (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_utilised}
                  onChange={(e) =>
                    setFormData({ ...formData, advance_utilised: Number(e.target.value) })
                  }
                />
              </div>

              <div>
                <label className="text-sm font-medium block mb-2">At End (₹)</label>
                <Input
                  type="number"
                  value={formData.advance_end}
                  onChange={(e) =>
                    setFormData({ ...formData, advance_end: Number(e.target.value) })
                  }
                />
              </div>
            </div>
          </div>

          {/* Net Paid */}
          <div className="bg-green-50 p-4 rounded">
            <label className="text-sm font-medium block mb-2">Net Paid (₹)</label>
            <Input
              type="number"
              value={formData.net_paid}
              onChange={(e) =>
                setFormData({ ...formData, net_paid: Number(e.target.value) })
              }
              className="font-bold text-lg"
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-red-500 text-red-500 hover:bg-red-50"
          >
            Cancel
          </Button>
          <Button onClick={handleSave} className="bg-blue-600 hover:bg-blue-700">
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
