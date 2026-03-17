import { useNavigate, useParams } from "react-router-dom";
import LeaveAddForm from "@/components/forms/hrms_leave_add"; // <-- your leave add form component
import { useState, useEffect } from "react";

export default function EditLeave() {
  const navigate = useNavigate();
  const { id } = useParams(); // Ex: /edit-leave/:id

  // ✅ Dummy data — replace with GET API later
  const [defaultValues, setDefaultValues] = useState<any>({
    employeeName: "",
    leavesRequired: 0,
    startDate: "",
    startTime: "",
    endDate: "",
    endTime: "",
    leavesTaken: 0,
    reason: "",
    approvedBy: "",
    leaveType: "preapproved_2days",
  });

  useEffect(() => {
    // ✅ Simulate fetching leave record by ID
    const fetchedData = {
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
    };

    setDefaultValues(fetchedData);
  }, [id]);

  // ✅ Submit Handler
  const handleSubmit = (data: any) => {
    console.log("Updated Leave:", data);
    // TODO — send UPDATE API request
    navigate(-1);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-semibold mb-4">Edit Leave</h1>
      <LeaveAddForm
        onSubmit={handleSubmit}
        defaultValues={defaultValues}
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
