import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";

interface PayrollFiltersModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: PayrollFilters) => void;
  currentFilters: PayrollFilters;
}

export interface PayrollFilters {
  department: string;
  designation: string;
  minSalary: string;
  maxSalary: string;
}

export function PayrollFiltersModal({
  isOpen,
  onClose,
  onApplyFilters,
  currentFilters,
}: PayrollFiltersModalProps) {
  const [filters, setFilters] = useState<PayrollFilters>(currentFilters);

  const departments = [
    { value: "all", label: "All Departments" },
    { value: "materials", label: "Materials" },
    { value: "engineering", label: "Engineering" },
    { value: "production", label: "Production" },
    { value: "accounts", label: "Accounts" },
    { value: "hr", label: "Human Resources" },
    { value: "sales", label: "Sales & Marketing" },
  ];

  const designations = [
    { value: "all", label: "All Designations" },
    { value: "manager", label: "Manager" },
    { value: "engineer", label: "Engineer" },
    { value: "supervisor", label: "Supervisor" },
    { value: "worker", label: "Worker" },
    { value: "assistant", label: "Assistant" },
    { value: "operator", label: "Operator" },
  ];

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: PayrollFilters = {
      department: "",
      designation: "",
      minSalary: "",
      maxSalary: "",
    };
    setFilters(resetFilters);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Filter Payroll</DialogTitle>
        </DialogHeader>

        <div className="mt-4 space-y-4">
          <div>
            <label className="text-sm font-medium block mb-2">Department</label>
            <Select
              value={filters.department}
              onValueChange={(value) => setFilters({ ...filters, department: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept.value} value={dept.value}>
                    {dept.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">Designation</label>
            <Select
              value={filters.designation}
              onValueChange={(value) => setFilters({ ...filters, designation: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select designation" />
              </SelectTrigger>
              <SelectContent>
                {designations.map((des) => (
                  <SelectItem key={des.value} value={des.value}>
                    {des.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-sm font-medium block mb-2">Salary Range</label>
            <div className="flex gap-2 items-center">
              <Input
                type="number"
                placeholder="Min"
                value={filters.minSalary}
                onChange={(e) => setFilters({ ...filters, minSalary: e.target.value })}
              />
              <span className="text-gray-500">to</span>
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxSalary}
                onChange={(e) => setFilters({ ...filters, maxSalary: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" onClick={handleReset}>
            Reset
          </Button>
          <Button
            variant="outline"
            onClick={onClose}
            className="border-red-500 text-red-500 hover:bg-red-50"
          >
            Cancel
          </Button>
          <Button onClick={handleApply} className="bg-blue-600 hover:bg-blue-700">
            Apply Filters
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
