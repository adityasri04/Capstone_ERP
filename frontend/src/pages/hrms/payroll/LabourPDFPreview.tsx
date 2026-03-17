import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Download, Printer } from "lucide-react";
import { PayrollLabour } from "@/types/payroll";
import { useState, useEffect } from "react";
import { getPayslips } from "@/lib/api";

interface LabourPDFPreviewProps {
  isOpen: boolean;
  onClose: () => void;
  labour: PayrollLabour | null;
}

export default function LabourPDFPreview({
  isOpen,
  onClose,
  labour,
}: LabourPDFPreviewProps) {
  const [payslipData, setPayslipData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [monthYear, setMonthYear] = useState<string>("");

  useEffect(() => {
    const loadPayslipData = async () => {
      if (!labour) return;
      
      setLoading(true);
      try {
        // Get month_year from labour or use current month
        const labMonthYear = labour.month_year || 
          `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
        setMonthYear(labMonthYear);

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
          }
        } catch (e) {
          // Payslip may not exist, continue with fallback data
        }

        // If we have saved payslip_data, use it directly
        if (savedPayslipData) {
          setPayslipData(savedPayslipData);
        } else {
          // Fallback: Use labour data with default calculations
          setPayslipData({
            employee_id: labour.employee_id,
            labour_name: labour.labour_name,
            wages_per_day: labour.wages_per_day || 0,
            regular_days: 20,
            ot_hours: 10,
            tour_days: 2,
            tour_ot_hours: 5,
            leaves: 2,
            ppf: 0,
            esi: 0,
            professional_tax: 200,
            advance: 2000,
            penalties: 0,
            advance_start: 15000,
            advance_deduced: 2000,
            advance_added: 5000,
          });
        }
      } catch (error) {
        console.error("Error loading payslip data:", error);
        // Fallback to basic data
        setPayslipData({
          employee_id: labour.employee_id,
          labour_name: labour.labour_name,
          wages_per_day: labour.wages_per_day || 0,
          regular_days: 20,
          ot_hours: 10,
          tour_days: 2,
          tour_ot_hours: 5,
          leaves: 2,
          ppf: 0,
          esi: 0,
          professional_tax: 200,
          advance: 2000,
          penalties: 0,
          advance_start: 15000,
          advance_deduced: 2000,
          advance_added: 5000,
        });
      } finally {
        setLoading(false);
      }
    };

    if (isOpen && labour) {
      loadPayslipData();
    }
  }, [isOpen, labour]);

  if (!labour || loading || !payslipData) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Labour Payslip Preview</DialogTitle>
          </DialogHeader>
          <div className="p-8 text-center">Loading payslip data...</div>
        </DialogContent>
      </Dialog>
    );
  }

  const handlePrint = () => {
    const printContent = document.getElementById("labour-payslip-content");
    if (!printContent) return;

    const printWindow = window.open("", "", "width=800,height=600");
    if (!printWindow) return;

    printWindow.document.write(`
      <html>
        <head>
          <title>Payslip - ${labour.labour_name}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              margin: 0;
            }
            .payslip-container {
              max-width: 800px;
              margin: 0 auto;
              border: 2px solid #333;
              padding: 20px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #333;
              padding-bottom: 10px;
              margin-bottom: 20px;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            th, td {
              border: 1px solid #333;
              padding: 8px;
              text-align: left;
            }
            th {
              background-color: #f0f0f0;
              font-weight: bold;
            }
            .total-row {
              font-weight: bold;
              background-color: #f9f9f9;
            }
            .net-row {
              font-weight: bold;
              font-size: 18px;
              background-color: #e0e0e0;
            }
          </style>
        </head>
        <body>
          ${printContent.innerHTML}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleDownload = () => {
    handlePrint(); // For now, use print functionality which allows "Save as PDF"
  };

  // Use saved payslip_data if available, otherwise calculate from basic data
  const wagesPerDay = payslipData.wages_per_day || labour.wages_per_day || 0;
  const regularDays = payslipData.regular_days || 0;
  const regularWages = payslipData.regular_wages || (regularDays * wagesPerDay);
  const otHours = payslipData.ot_hours || 0;
  const otWages = payslipData.ot_wages || (otHours * (wagesPerDay / 8) * 1.5);
  const tourDays = payslipData.tour_days || 0;
  const tourWages = payslipData.tour_wages || (tourDays * wagesPerDay * 1.2);
  const tourOtHours = payslipData.tour_ot_hours || 0;
  const tourOtWages = payslipData.tour_ot_wages || (tourOtHours * (wagesPerDay / 8) * 1.8);
  const leaves = payslipData.leaves || 0;
  const leaveWages = payslipData.leave_wages || 0;
  const totalWorkedDays = payslipData.total_worked_days || (regularDays + tourDays);
  const totalWages = payslipData.total_wages || (regularWages + otWages + tourWages + tourOtWages + leaveWages);
  
  const ppf = payslipData.ppf || 0;
  const esi = payslipData.esi || 0;
  const professionalTax = payslipData.professional_tax || 0;
  const advance = payslipData.advance || 0;
  const penalties = payslipData.penalties || 0;
  const totalDeductions = payslipData.total_deductions || (ppf + esi + professionalTax + advance + penalties);
  
  const advanceStart = payslipData.advance_start || 0;
  const advanceDeduced = payslipData.advance_deduced || 0;
  const advanceAdded = payslipData.advance_added || 0;
  const advanceUtilised = payslipData.advance_utilised || advanceDeduced;
  const advanceEnd = payslipData.advance_end || (advanceStart - advanceDeduced + advanceAdded);
  
  const netPaid = payslipData.net_paid || (totalWages - totalDeductions);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Labour Payslip Preview</DialogTitle>
        </DialogHeader>

        <div className="flex gap-2 mb-4">
          <Button onClick={handleDownload} className="gap-2">
            <Download size={16} />
            Download PDF
          </Button>
          <Button onClick={handlePrint} variant="outline" className="gap-2">
            <Printer size={16} />
            Print
          </Button>
        </div>

        <div id="labour-payslip-content" className="bg-white p-8 border-2 border-gray-800">
          <div className="text-center border-b-2 border-gray-800 pb-4 mb-6">
            <h1 className="text-2xl font-bold">LABOUR PAYSLIP</h1>
            <p className="text-sm text-gray-600 mt-1">
              Month: {monthYear ? new Date(monthYear + '-01').toLocaleString('default', { month: 'long', year: 'numeric' }) : 'N/A'}
            </p>
          </div>

          {/* Labour Information */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">
              Labour Information
            </h2>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <span className="font-semibold text-gray-700">Name:</span>
                <span className="ml-2">{payslipData.labour_name || labour.labour_name}</span>
              </div>
              <div>
                <span className="font-semibold text-gray-700">Wages/Day:</span>
                <span className="ml-2">₹{wagesPerDay.toLocaleString("en-IN")}</span>
              </div>
            </div>
          </div>

          {/* Description Table */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">Description</h2>
            <table className="w-full border-collapse border border-gray-800">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-gray-800 p-2 text-left">Particulars</th>
                  <th className="border border-gray-800 p-2 text-center">Days/Hrs</th>
                  <th className="border border-gray-800 p-2 text-right">Wages (INR)</th>
                  <th className="border border-gray-800 p-2 text-right">Deductions (INR)</th>
                  <th className="border border-gray-800 p-2 text-right">Advance (INR)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="border border-gray-800 p-2">Regular days</td>
                  <td className="border border-gray-800 p-2 text-center">{regularDays}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {regularWages.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">O/T hours</td>
                  <td className="border border-gray-800 p-2 text-center">{otHours}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {Math.round(otWages).toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">Tour days</td>
                  <td className="border border-gray-800 p-2 text-center">{tourDays}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {Math.round(tourWages).toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">Tour O/T hours</td>
                  <td className="border border-gray-800 p-2 text-center">{tourOtHours}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {Math.round(tourOtWages).toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">Leaves</td>
                  <td className="border border-gray-800 p-2 text-center">{leaves}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {leaveWages.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr className="bg-gray-100 font-bold">
                  <td className="border border-gray-800 p-2">Total worked days</td>
                  <td className="border border-gray-800 p-2 text-center">{totalWorkedDays}</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {Math.round(totalWages).toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">PPF</td>
                  <td className="border border-gray-800 p-2 text-center">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {ppf.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">ESI</td>
                  <td className="border border-gray-800 p-2 text-center">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {esi.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">P.Tax</td>
                  <td className="border border-gray-800 p-2 text-center">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {professionalTax.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">Advance</td>
                  <td className="border border-gray-800 p-2 text-center">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {advance.toLocaleString("en-IN")}
                  </td>
                </tr>
                <tr>
                  <td className="border border-gray-800 p-2">Penalties</td>
                  <td className="border border-gray-800 p-2 text-center">-</td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                  <td className="border border-gray-800 p-2 text-right">
                    {penalties.toLocaleString("en-IN")}
                  </td>
                  <td className="border border-gray-800 p-2 text-right">-</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Advance Tracking */}
          <div className="mb-6">
            <h2 className="text-lg font-bold border-b border-gray-600 pb-2 mb-3">
              Advance Tracking
            </h2>
            <div className="grid grid-cols-5 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-gray-700">At Start</div>
                <div className="mt-1">₹{advanceStart.toLocaleString("en-IN")}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-700">Deduced</div>
                <div className="mt-1">₹{advanceDeduced.toLocaleString("en-IN")}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-700">Added</div>
                <div className="mt-1">₹{advanceAdded.toLocaleString("en-IN")}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-700">Utilised</div>
                <div className="mt-1">₹{advanceUtilised.toLocaleString("en-IN")}</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-700">At End</div>
                <div className="mt-1">₹{advanceEnd.toLocaleString("en-IN")}</div>
              </div>
            </div>
          </div>

          {/* Net Paid */}
          <div className="mt-8 p-4 bg-gray-100 border-2 border-gray-800">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold">NET PAID:</span>
              <span className="text-2xl font-bold text-green-700">
                ₹{Math.round(netPaid).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
