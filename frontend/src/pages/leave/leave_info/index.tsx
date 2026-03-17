import { useState } from "react";
import { useNavigate } from "react-router-dom";
import LabelItem from "@/components/labelItem";
import { Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function LeaveInfo() {
  const navigate = useNavigate();

  // ✅ Dummy Leave Data (replace with API fetch later)
  const [leave] = useState<any>({
    id: "L101",
    employeeName: "Alice Johnson",
    leavesRequired: 2,
    startDate: "2025-10-20",
    startTime: "09:00",
    endDate: "2025-10-21",
    endTime: "18:00",
    leavesTaken: 5,
    reason: "Medical emergency",
    approvedBy: "HR Manager",
    leaveType: "preapproved_2days",
  });

  const handleEdit = () => {
    navigate(`/hrms/leave-tracking/edit/${leave.id}`);
  };

  return (
    <div className="p-8">
      {/* Heading + Edit Button */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-semibold">Leave Details</h1>
        <Button
          onClick={handleEdit}
          className="flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
        >
          <Pencil size={16} />
          Edit
        </Button>
      </div>

      <hr className="my-4" />

      {/* Basic Info */}
      <h2 className="text-xl font-medium py-3 pt-2">Basic Information</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-3">
        <LabelItem label="Leave ID">{leave.id}</LabelItem>
        <LabelItem label="Employee Name">{leave.employeeName}</LabelItem>
        <LabelItem label="Leave Type">{leave.leaveType}</LabelItem>
        <LabelItem label="Leaves Required">{leave.leavesRequired}</LabelItem>
        <LabelItem label="Leaves Taken">{leave.leavesTaken}</LabelItem>
      </div>

      {/* Leave Period */}
      <h2 className="text-xl font-medium py-3 pt-5">Leave Period</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-3">
        <LabelItem label="Start Date">{leave.startDate}</LabelItem>
        <LabelItem label="Start Time">{leave.startTime}</LabelItem>
        <LabelItem label="End Date">{leave.endDate}</LabelItem>
        <LabelItem label="End Time">{leave.endTime}</LabelItem>
      </div>

      {/* Reason & Approval */}
      <h2 className="text-xl font-medium py-3 pt-5">Reason & Approval</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-3">
        <LabelItem label="Reason">{leave.reason}</LabelItem>
        <LabelItem label="Approved By">{leave.approvedBy}</LabelItem>
      </div>
    </div>
  );
}
