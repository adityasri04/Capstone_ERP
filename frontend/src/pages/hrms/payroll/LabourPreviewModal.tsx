import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PayrollLabour } from "@/types/payroll";
import { Button } from "@/components/ui/button";

interface LabourPreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  labour: PayrollLabour | null;
}

export function LabourPreviewModal({ isOpen, onClose, labour }: LabourPreviewModalProps) {
  if (!labour) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">Payroll Details - {labour.labour_name}</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-6">
          {/* Labour Information */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-blue-700">Labour Information</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">Labour Name</p>
                <p className="font-medium">{labour.labour_name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Department</p>
                <p className="font-medium">{labour.department}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Designation</p>
                <p className="font-medium">{labour.designation}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-medium">{labour.email}</p>
              </div>
            </div>
          </div>

          {/* Wages Details */}
          <div className="bg-green-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-green-700">Wages Breakdown</h3>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-600">Wages per Day</p>
                <p className="font-semibold text-lg">
                  ₹{labour.wages_per_day.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Deductions</p>
                <p className="font-semibold text-lg text-red-600">
                  -₹{labour.deductions.toLocaleString("en-IN")}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Net Pay</p>
                <p className="font-semibold text-lg text-green-600">
                  ₹{labour.net_pay.toLocaleString("en-IN")}
                </p>
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h3 className="font-semibold text-lg mb-3 text-blue-700">Additional Details</h3>
            <div className="space-y-2 text-sm">
              <p className="text-gray-600">
                This payroll entry was generated based on the labour's work hours and attendance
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
