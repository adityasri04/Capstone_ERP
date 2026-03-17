import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { hrmsEmployeeTable as HrmsEmployeeTable } from "@/components/tables/hrmsEmployeeTable";
import { columns } from "./columns";
import { getEmployees, deleteEmployee } from "@/lib/api";
import { toast } from "sonner";
import { Users, UserCheck, UserMinus, Umbrella } from "lucide-react";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";

export default function EmployeeManagementMain() {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchEmployees();
    }, []);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const employees = await getEmployees();
            setData(employees || []);
        } catch (error: any) {
            console.error("Error fetching employees:", error);
            toast.error("Failed to load employees");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    // Cast columns to any to avoid TypeScript mismatch with the table's default generic type
    const cols = columns(onEdit, onDelete) as any;

    function onEdit(id: string): void {
        navigate(`/hrms/employee-management/edit/${id}`);
    }

    async function onDelete(id: string): Promise<void> {
        if (window.confirm("Are you sure you want to delete this employee?")) {
            try {
                await deleteEmployee(id);
                toast.success("Employee deleted successfully");
                fetchEmployees();
            } catch (error: any) {
                console.error("Error deleting employee:", error);
                toast.error("Failed to delete employee");
            }
        }
    }

    // Calculate summary statistics
    const totalEmployees = data.length;
    const activeEmployees = data.filter((e: any) => e.status === "Active" || !e.status).length;
    const onLeave = data.filter((e: any) => e.status === "On Leave").length;
    const inactiveEmployees = data.filter((e: any) => e.status === "Inactive").length;

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-6">
                <HrmsPageHeader
                    title="Employee Management"
                    description="Track and manage employee information"
                    icon={Users}
                    stats={[
                        {
                            label: "Total Employees",
                            value: totalEmployees,
                            icon: <Users className="h-4 w-4" />,
                            tone: "blue",
                        },
                        {
                            label: "Active",
                            value: activeEmployees,
                            icon: <UserCheck className="h-4 w-4" />,
                            tone: "green",
                        },
                        {
                            label: "On Leave",
                            value: onLeave,
                            icon: <Umbrella className="h-4 w-4" />,
                            tone: "yellow",
                        },
                        {
                            label: "Inactive",
                            value: inactiveEmployees,
                            icon: <UserMinus className="h-4 w-4" />,
                            tone: "red",
                        },
                    ]}
                />

                <HrmsEmployeeTable
                    columns={cols}
                    onAddItem={() => navigate("add")}
                    data={data}
                    isLoading={loading}
                    searchPlaceholder="Search employees"
                    exportFileName="employees.csv"
                    addText="New Employee"
                />
            </div>
        </div>
    );
}
