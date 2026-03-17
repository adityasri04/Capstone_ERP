import { useEffect, useState } from "react";
import { hrmsLeaveApprovalTable as HrmsLeaveApprovalTable } from "@/components/tables/hrmsLeaveApprovalTable";
import { columns } from "./columns";
import { getLeaves } from "@/lib/api";
import { ClipboardCheck, Clock } from "lucide-react";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";
import { useNavigate } from "react-router-dom";

export default function LeaveApprovalMain() {
    const navigate = useNavigate();
    const [rows, setRows] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    const cols = columns(onEdit, onDelete) as any;

    function onEdit(id: string): void {
        navigate(`/hrms/leave-tracking/edit/${id}`);
    }

    function onDelete(id: string): void {
        console.warn("delete", id);
    }

    async function loadPending() {
        try {
            setLoading(true);
            const data = await getLeaves({ status: 'Pending' });
            const mapped = (data || []).map((l: any) => ({
                id: l.id,
                employee: l.employee_name,
                days: String(l.leaves_required),
                noOfDays: String(l.leaves_required),
                startDate: l.start_date,
                endDate: l.end_date,
                reason: l.reason,
                applicationReceivedBy: l.application_received_by || "",
                status: l.status,
            }));
            setRows(mapped);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadPending();
    }, []);

    const pendingCount = rows.length;

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-6">
                <HrmsPageHeader
                    title="Leave Approval"
                    description="Review and approve pending leave requests"
                    icon={ClipboardCheck}
                    stats={[
                        {
                            label: "Pending Approvals",
                            value: pendingCount,
                            icon: <Clock className="h-4 w-4" />,
                            tone: "yellow",
                        },
                    ]}
                />

                <HrmsLeaveApprovalTable
                    columns={cols}
                    data={rows as any}
                    isLoading={loading}
                    onActionDone={loadPending}
                    searchPlaceholder="Search requests"
                    exportFileName="pending-leaves.csv"
                    addText="New Request"
                />
            </div>
        </div>
    );
}


