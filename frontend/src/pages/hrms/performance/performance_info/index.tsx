import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, BarChart3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getPerformanceReviewById } from "@/lib/api";
import { toast } from "sonner";
import {
  HRMS_DETAIL_ACTION_BUTTON_CLASS,
  HRMS_DETAIL_CONTAINER_CLASS,
  HRMS_DETAIL_PAGE_CLASS,
  HrmsDetailField,
  HrmsDetailHeader,
  HrmsDetailSection,
  formatDetailValue,
} from "@/components/hrms/detailComponents";

export default function PerformanceInfo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const review = await getPerformanceReviewById(id);
      setPerformanceData({
        id: review.id,
        startDate: review.start_date,
        endDate: review.end_date,
        employeeName: review.employee_name,
        performance: review.performance || [],
      });
    } catch (error: any) {
      console.error("Error fetching performance review:", error);
      toast.error("Failed to load performance review");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    if (performanceData) {
      navigate(`/hrms/performance-review/edit/${performanceData.id}`);
    }
  };

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<BarChart3 className="h-6 w-6" strokeWidth={1.8} />}
          title="Performance Review Information"
          subtitle="View and manage performance review details"
        />
        <div className="rounded-[20px] border border-[#e4e8f5] bg-white px-8 py-14 text-center text-[#6b759a] shadow-[0_12px_38px_-28px_rgba(63,76,125,0.22)]">
          {message}
        </div>
      </div>
    </div>
  );

  if (loading) {
    return renderStateMessage("Loading...");
  }

  if (!performanceData) {
    return renderStateMessage("Performance review not found");
  }

  const performanceParameters = Array.isArray(performanceData.performance) ? performanceData.performance : [];

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<BarChart3 className="h-6 w-6" strokeWidth={1.8} />}
          title="Performance Review Information"
          subtitle="View and manage performance review details"
          actions={
            <Button onClick={handleEdit} className={HRMS_DETAIL_ACTION_BUTTON_CLASS}>
              <Pencil size={16} strokeWidth={1.8} />
              Edit
            </Button>
          }
        />

        <HrmsDetailSection
          icon={<BarChart3 className="h-6 w-6" strokeWidth={1.8} />}
          title="Review Period"
          subtitle="Performance review period and employee information"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Start Date" value={performanceData.startDate} tone="blue" />
            <HrmsDetailField label="End Date" value={performanceData.endDate} tone="orange" />
            <HrmsDetailField label="Employee Name" value={performanceData.employeeName} tone="green" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<BarChart3 className="h-6 w-6" strokeWidth={1.8} />}
          title="Performance Parameters"
          subtitle="Performance metrics and evaluation details"
          tone="teal"
        >
          <div className="space-y-5">
            {performanceParameters.length > 0 ? (
              performanceParameters.map((param: any, idx: number) => (
                <div
                  key={`${param.parameter}-${idx}`}
                  className="rounded-[18px] border border-[#e4e8f5] bg-[#f8f9ff] px-5 py-5 shadow-[0_16px_36px_-30px_rgba(63,76,125,0.22)]"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    <HrmsDetailField label="Parameter" value={formatDetailValue(param.parameter)} tone="purple" />
                    <HrmsDetailField label="Ideal Value" value={formatDetailValue(param.idealValue)} tone="amber" />
                    <HrmsDetailField label="Value Earned" value={formatDetailValue(param.valueEarned)} tone="green" />
                  </div>
                  {param.comments ? (
                    <div className="mt-5 border-t border-[#e4e8f5] pt-5">
                      <HrmsDetailField label="Comments" value={formatDetailValue(param.comments)} tone="slate" />
                    </div>
                  ) : null}
                </div>
              ))
            ) : (
              <div className="rounded-[16px] border border-[#e4e8f5] bg-[#fafbff] px-6 py-10 text-sm font-medium text-[#667095] text-center">
                No performance parameters found.
              </div>
            )}
          </div>
        </HrmsDetailSection>
      </div>
    </div>
  );
}

