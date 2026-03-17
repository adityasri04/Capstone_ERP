import EmployeeAddForm from "@/components/forms/hrms_employee_add";
import { BaseSyntheticEvent } from "react";
import { useNavigate } from "react-router-dom";
import { createEmployee } from "@/lib/api";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { HrmsFormPage, HrmsFormSection } from "@/components/hrms/formLayout";

export default function AddEmployee() {
    const navigate = useNavigate();
    
    async function handleSubmit(data: any, _event?: BaseSyntheticEvent<object, any, any> | undefined) {
        try {
            await createEmployee(data);
            toast.success("Employee created successfully");
            navigate("/hrms/employee-management");
        } catch (error: any) {
            console.error("Error creating employee:", error);
            toast.error(error?.response?.data?.message || "Failed to create employee");
        }
    }

    return (
        <HrmsFormPage
            icon={<UserPlus className="h-6 w-6" strokeWidth={1.8} />}
            title="Add New Employee"
            subtitle="Create a new employee record"
        >
            <HrmsFormSection
                icon={<UserPlus className="h-5 w-5" strokeWidth={1.8} />}
                title="Employee Details"
                subtitle="Fill in the employee information below"
                tone="blue"
            >
                <EmployeeAddForm
                    onSubmit={handleSubmit}
                    onCancel={() => navigate(-1)}
                />
            </HrmsFormSection>
        </HrmsFormPage>
    );
}
