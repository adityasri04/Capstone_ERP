import PerformanceForm from "@/components/forms/hrms_performance_add";
import { useNavigate } from "react-router-dom";
import { createPerformanceReview, getEmployees } from "@/lib/api";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import { TrendingUp } from "lucide-react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";

export default function AddPerformance() {
  const navigate = useNavigate();
  const [employeeOptions, setEmployeeOptions] = useState<string[]>([]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const employees = await getEmployees();
      setEmployeeOptions(employees.map((emp: any) => emp.name));
    } catch (error: any) {
      console.error("Error fetching employees:", error);
    }
  };

  const handleSubmit = async (data: any) => {
    try {
      await createPerformanceReview(data);
      toast.success("Performance review created successfully");
      navigate("/hrms/performance-review");
    } catch (error: any) {
      console.error("Error creating performance review:", error);
      toast.error(error?.response?.data?.message || "Failed to create performance review");
    }
  };

  return (
    <HrmsFormPage
      icon={<TrendingUp className="h-6 w-6" strokeWidth={1.8} />}
      title="Add Performance Review"
      subtitle="Create a new employee performance review"
    >
      <HrmsFormSection
        icon={<TrendingUp className="h-5 w-5" strokeWidth={1.8} />}
        title="Review Details"
        subtitle="Fill in the review period, employee, and parameters"
        tone="blue"
      >
        <PerformanceForm
          onSubmit={handleSubmit}
          onCancel={() => navigate(-1)}
          employeeOptions={employeeOptions}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
