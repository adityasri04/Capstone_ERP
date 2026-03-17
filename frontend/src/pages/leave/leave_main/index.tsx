import { useNavigate } from "react-router-dom";
import { hrmsLeaveTable as HrmsLeaveTable } from "@/components/tables/hrms_leaveTable";
import { columns } from "./columns";

export default function LeaveTrackingMain() {
    const navigate = useNavigate();

    const allData = [
        { id: 1, employee: "John Doe", days: 5, startDate: "2023-01-01", endDate: "2023-01-05", reason: "Vacation", approvedBy: "Manager", applicationReceivedBy: "HR" },
        { id: 2, employee: "Ravi Patil", days: 3, startDate: "2023-02-01", endDate: "2023-02-03", reason: "Sick Leave", approvedBy: "Manager", applicationReceivedBy: "HR" },
    ];
    
    const cols = columns(onEdit, onDelete) as any;

    function onEdit(id: string): void {
        navigate(`/hrms/leave-tracking/edit/${id}`);
    }

    function onDelete(id: string): void {
        console.warn("delete", id);
    }


    return (
        <div className="p-8">
            <h1 className="text-3xl">Leave Tracking</h1>
            <hr className="my-4" />
            <div className="mt-8">
                <HrmsLeaveTable
                    columns={cols}
                    onAddItem={() => navigate("add")}
                    data={allData as any}
                />
            </div>
        </div>
    );
}


