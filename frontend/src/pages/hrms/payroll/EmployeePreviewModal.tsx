import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PayrollEmployee } from "@/types/payroll";
import { Button } from "@/components/ui/button";

interface EmployeePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  employee: PayrollEmployee | null;
}

export function EmployeePreviewModal({ isOpen, onClose, employee }: EmployeePreviewModalProps) {
  if (!employee) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Payroll Details - {employee.employee_name}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Employee Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-blue-700">Employee Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Employee Name</p>
                <p className="font-medium">{employee.employee_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Department</p>
                <p className="font-medium">{employee.department}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Designation</p>
                <p className="font-medium">{employee.designation}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{employee.email}</p>
              </div>
            </div>
          </div>

          {/* Salary Details */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-green-700">Salary Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Gross Salary</p>
                <p className="font-semibold text-lg">
                  ₹{employee.salary.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Deductions</p>
                <p className="font-semibold text-lg text-red-600">
                  -₹{employee.deductions.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Net Pay</p>
                <p className="font-semibold text-lg text-green-600">
                  ₹{employee.net_pay.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-blue-700">Additional Details</h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-600">
                This payroll entry was generated based on the employee's attendance and performance
                records for the selected period.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={onClose} className="bg-blue-600 hover:bg-blue-700">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
