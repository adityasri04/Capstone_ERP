import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { hrmsLeaveTable as HrmsLeaveTable } from "@/components/tables/hrms_leaveTable";
import { columns } from "./columns";
import { getLeaves, deleteLeave } from "@/lib/api";
import { toast } from "sonner";
import { Calendar, CheckCircle, Clock, FileCheck2, XCircle } from "lucide-react";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";

export default function LeaveTrackingMain() {
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const cols = columns(onEdit, onDelete) as any;

    function onEdit(id: string): void {
        navigate(`/hrms/leave-tracking/edit/${id}`);
    }

    async function onDelete(id: string) {
        try {
            await deleteLeave(id);
            toast.success("Leave deleted");
            await loadLeaves();
        } catch (e) {
            toast.error("Failed to delete leave");
        }
    }

    async function loadLeaves() {
        try {
            setLoading(true);
            const data = await getLeaves();
            // Map backend -> table row shape
            const mapped = (data || []).map((l: any) => ({
                id: l.id,
                employee: l.employee_name,
                days: String(l.leaves_required),
                startDate: String(l.start_date).slice(0,10),
                endDate: String(l.end_date).slice(0,10),
                reason: l.reason,
                approvedBy: l.approved_by,
                applicationReceivedBy: l.application_received_by || "",
            }));
            setRows(mapped);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadLeaves();
    }, []);

    // Calculate summary statistics
    const totalLeaves = rows.length;
    const approvedLeaves = rows.filter((r: any) => r.approvedBy).length;
    const pendingLeaves = rows.filter((r: any) => !r.approvedBy && !r.rejected).length;
    const rejectedLeaves = rows.filter((r: any) => r.rejected).length;

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-6">
                <HrmsPageHeader
                    title="Leave Tracking"
                    description="Track and manage employee leave requests"
                    icon={Calendar}
                    stats={[
                        {
                            label: "Total Leaves",
                            value: totalLeaves,
                            icon: <FileCheck2 className="h-4 w-4" />,
                            tone: "blue",
                        },
                        {
                            label: "Approved",
                            value: approvedLeaves,
                            icon: <CheckCircle className="h-4 w-4" />,
                            tone: "green",
                        },
                        {
                            label: "Pending",
                            value: pendingLeaves,
                            icon: <Clock className="h-4 w-4" />,
                            tone: "yellow",
                        },
                        {
                            label: "Rejected",
                            value: rejectedLeaves,
                            icon: <XCircle className="h-4 w-4" />,
                            tone: "red",
                        },
                    ]}
                />

                <HrmsLeaveTable
                    columns={cols}
                    onAddItem={() => navigate("add")}
                    data={rows as any}
                    isLoading={loading}
                    searchPlaceholder="Search leave records"
                    exportFileName="leaves.csv"
                    addText="New Leave"
                />
            </div>
        </div>
    );
}


