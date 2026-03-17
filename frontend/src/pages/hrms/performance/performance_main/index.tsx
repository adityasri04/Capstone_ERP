import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { hrmsPerformanceTable as HrmsPerformanceTable } from "@/components/tables/hrmsPerformanceTable";
import { columns } from "./columns";
import { getPerformanceReviews, deletePerformanceReview } from "@/lib/api";
import { toast } from "sonner";
import { TrendingUp, Award, Crown, Gauge } from "lucide-react";
import { HrmsPageHeader } from "@/components/hrms/HrmsPageHeader";

export default function PerformanceMain() {
    const navigate = useNavigate();
    const [allData, setAllData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchPerformanceReviews();
    }, []);

    const fetchPerformanceReviews = async () => {
        try {
            setLoading(true);
            const reviews = await getPerformanceReviews();
            setAllData(reviews);
        } catch (error: any) {
            console.error("Error fetching performance reviews:", error);
            toast.error("Failed to load performance reviews");
        } finally {
            setLoading(false);
        }
    };

    // Cast columns to any to avoid TypeScript mismatch with the table's default generic type
    const cols = columns(onEdit, onDelete) as any;

    function onEdit(id: string): void {
        navigate(`/hrms/performance-review/edit/${id}`);
    }

    async function onDelete(id: string): Promise<void> {
        try {
            await deletePerformanceReview(id);
            toast.success("Performance review deleted successfully");
            fetchPerformanceReviews(); // Refresh list
        } catch (error: any) {
            console.error("Error deleting performance review:", error);
            toast.error(error?.response?.data?.message || "Failed to delete performance review");
        }
    }

    // Calculate summary statistics
    const totalReviews = allData.length;
    const averageScore = allData.length > 0 
        ? (allData.reduce((sum: number, r: any) => sum + (parseFloat(r.score) || 0), 0) / allData.length).toFixed(1)
        : 0;
    const excellentReviews = allData.filter((r: any) => parseFloat(r.score || 0) >= 8).length;

    return (
        <div className="min-h-screen bg-slate-50 px-6 py-6">
            <div className="mx-auto flex max-w-7xl flex-col gap-6">
                <HrmsPageHeader
                    title="Performance Review"
                    description="Track and manage employee performance reviews"
                    icon={TrendingUp}
                    stats={[
                        {
                            label: "Total Reviews",
                            value: totalReviews,
                            icon: <Award className="h-4 w-4" />,
                            tone: "blue",
                        },
                        {
                            label: "Average Score",
                            value: averageScore,
                            icon: <Gauge className="h-4 w-4" />,
                            tone: "green",
                        },
                        {
                            label: "Excellent (8+)",
                            value: excellentReviews,
                            icon: <Crown className="h-4 w-4" />,
                            tone: "yellow",
                        },
                    ]}
                />

                <HrmsPerformanceTable
                    columns={cols}
                    onAddItem={() => navigate("add")}
                    data={allData as any}
                    isLoading={loading}
                    searchPlaceholder="Search reviews"
                    exportFileName="performance-reviews.csv"
                    addText="New Review"
                />
            </div>
        </div>
    );
}
