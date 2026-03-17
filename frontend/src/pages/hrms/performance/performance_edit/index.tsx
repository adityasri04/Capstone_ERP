import { useNavigate, useParams } from "react-router-dom";
import EmployeePerformanceForm from "@/components/forms/hrms_performance_add";
import { useState, useEffect } from "react";
import { getPerformanceReviewById, updatePerformanceReview, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { TrendingUp } from "lucide-react";

export default function EditPerformance() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [defaultValues, setDefaultValues] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [employeeOptions, setEmployeeOptions] = useState<string[]>([]);

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchData = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const review = await getPerformanceReviewById(id);
      const employees = await getEmployees();
      setEmployeeOptions(employees.map((emp: any) => emp.name));
      setDefaultValues({
        startDate: review.start_date || "",
        endDate: review.end_date || "",
        employeeName: review.employee_name || "",
        performance:
          review.performance && review.performance.length > 0
            ? review.performance.map((item: any) => ({
                parameter: item.parameter || "",
                idealValue: item.ideal_value || "",
                valueEarned: item.value_earned || "",
                comments: item.comments || "",
              }))
            : [{ parameter: "", idealValue: "", valueEarned: "", comments: "" }],
      });
    } catch (error: any) {
      console.error("Error fetching performance review:", error);
      toast.error("Failed to load performance review");
      setDefaultValues(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      await updatePerformanceReview(id, data);
      toast.success("Performance review updated successfully");
      navigate("/hrms/performance-review");
    } catch (error: any) {
      console.error("Error updating performance review:", error);
      toast.error(error?.response?.data?.message || "Failed to update performance review");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<TrendingUp className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Performance Review"
      subtitle="Update performance review details and information"
    >
      <div className="rounded-[20px] border border-[#e4e8f5] bg-white px-8 py-14 text-center text-[#6b759a] shadow-[0_12px_38px_-28px_rgba(63,76,125,0.22)]">
        {message}
      </div>
    </HrmsFormPage>
  );

  if (loading) {
    return renderStateMessage("Loading...");
  }

  if (!defaultValues) {
    return renderStateMessage("Performance review not found");
  }

  return (
    <HrmsFormPage
      icon={<TrendingUp className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Performance Review"
      subtitle="Update performance review details and information"
    >
      <HrmsFormSection
        icon={<TrendingUp className="h-5 w-5" strokeWidth={1.8} />}
        title="Review Details"
        subtitle="Adjust the review period, employee, and parameters"
        tone="blue"
      >
        <EmployeePerformanceForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          employeeOptions={employeeOptions}
          onCancel={() => navigate(-1)}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
