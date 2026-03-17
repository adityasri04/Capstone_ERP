import { useNavigate, useParams } from "react-router-dom";
import EmployeeForm from "@/components/forms/hrms_employee_add";
import { useState, useEffect } from "react";
import { getEmployeeById, updateEmployee } from "@/lib/api";
import { toast } from "sonner";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";
import { Pencil } from "lucide-react";

export default function EditEmployee() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [defaultValues, setDefaultValues] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEmployee();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchEmployee = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const employee = await getEmployeeById(id);

      const mappedEmploymentHistory = (employee.employment_history || []).map((hist: any) => ({
        companyName: hist.company_name || "",
        jobTitle: hist.job_title || "",
        startDate: hist.start_date || "",
        endDate: hist.end_date || "",
        lastCtc: hist.last_ctc || "",
        responsibilities: hist.responsibilities || "",
        reasonForLeaving: hist.reason_for_leaving || "",
      }));

      const mappedDocuments = (employee.documents || []).map((doc: any) => ({
        docType: doc.doc_type || "",
        file: null,
      }));

      const mappedPerformanceParams = (employee.performance_parameters || []).map((param: any) => ({
        paramName: param.param_name || "",
        idealValue: param.ideal_value || "",
      }));

      const mappedValues = {
        name: employee.name || "",
        designation: employee.designation || "",
        department: employee.department || "",
        dob: employee.dob || "",
        joinDate: employee.join_date || "",
        workLocation: employee.work_location || "",
        gender: employee.gender || "",
        contactNo: employee.contact_no || "",
        email: employee.email || "",
        address: employee.address || "",
        bankName: employee.bank_name || "",
        bankIfsc: employee.bank_ifsc || "",
        bankAccNo: employee.bank_acc_no || "",
        pfUan: employee.pf_uan || "",
        aadharNo: employee.aadhar_no || "",
        panNo: employee.pan_no || "",
        documents: mappedDocuments.length > 0 ? mappedDocuments : undefined,
        employmentHistory: mappedEmploymentHistory.length > 0 ? mappedEmploymentHistory : undefined,
        performanceParameters: mappedPerformanceParams.length > 0 ? mappedPerformanceParams : undefined,
      };

      setDefaultValues(mappedValues);
    } catch (error: any) {
      console.error("Error fetching employee:", error);
      toast.error("Failed to load employee data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: any) => {
    if (!id) return;
    try {
      await updateEmployee(id, data);
      toast.success("Employee updated successfully");
      navigate("/hrms/employee-management");
    } catch (error: any) {
      console.error("Error updating employee:", error);
      toast.error(error?.response?.data?.message || "Failed to update employee");
    }
  };

  const renderStateMessage = (message: string) => (
    <HrmsFormPage
      icon={<Pencil className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Employee"
      subtitle="Update employee details and information"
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
    return renderStateMessage("Employee not found");
  }

  return (
    <HrmsFormPage
      icon={<Pencil className="h-6 w-6" strokeWidth={1.8} />}
      title="Edit Employee"
      subtitle="Update employee details and information"
    >
      <HrmsFormSection
        icon={<Pencil className="h-5 w-5" strokeWidth={1.8} />}
        title="Employee Details"
        subtitle="Modify the information and save changes"
        tone="blue"
      >
        <EmployeeForm
          onSubmit={handleSubmit}
          defaultValues={defaultValues}
          onCancel={() => navigate(-1)}
        />
      </HrmsFormSection>
    </HrmsFormPage>
  );
}
