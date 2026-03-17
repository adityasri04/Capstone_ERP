import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Pencil, UserRound, BriefcaseBusiness, Wallet2, History, ShieldQuestion, IndianRupee } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { getEmployeeById, getAdvanceLedger } from "@/lib/api";
import { toast } from "sonner";
import { AdvanceLedgerTable } from "@/components/tables/advanceLedgerTable";
import { AdvanceLedger } from "@/types/payroll";
import { ColumnDef } from "@tanstack/react-table";
import { formatDate } from "@/lib/utils";
import {
  HRMS_DETAIL_ACTION_BUTTON_CLASS,
  HRMS_DETAIL_CONTAINER_CLASS,
  HRMS_DETAIL_PAGE_CLASS,
  HrmsDetailField,
  HrmsDetailHeader,
  HrmsDetailSection,
  formatDetailValue,
} from "@/components/hrms/detailComponents";

export default function EmployeeInfo() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [employee, setEmployee] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [advanceLedgerData, setAdvanceLedgerData] = useState<AdvanceLedger[]>([]);
  const [advanceLedgerLoading, setAdvanceLedgerLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchEmployee();
      fetchAdvanceLedger();
    }
  }, [id]);

  const fetchEmployee = async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await getEmployeeById(id);
      setEmployee(data);
    } catch (error: any) {
      console.error("Error fetching employee:", error);
      toast.error("Failed to load employee data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAdvanceLedger = async () => {
    if (!id) return;
    try {
      setAdvanceLedgerLoading(true);
      const data = await getAdvanceLedger({ employee_id: id });
      setAdvanceLedgerData(data || []);
    } catch (error: any) {
      console.error("Error fetching advance ledger:", error);
      // Don't show toast error for advance ledger, as it might not exist
      setAdvanceLedgerData([]);
    } finally {
      setAdvanceLedgerLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/hrms/employee-management/edit/${id}`);
  };

  const renderStateMessage = (message: string) => (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<UserRound className="h-6 w-6" strokeWidth={1.8} />}
          title="Employee Information"
          subtitle="View and manage employee details"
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

  if (!employee) {
    return renderStateMessage("Employee not found");
  }

  const historyRecords = Array.isArray(employee.employment_history) ? employee.employment_history : [];

  const advanceLedgerColumns: ColumnDef<AdvanceLedger>[] = [
    {
      accessorKey: "date_of_advance",
      header: "Date of Advance",
      cell: ({ row }) => formatDate(row.getValue("date_of_advance")),
    },
    {
      accessorKey: "total_amount",
      header: "Total Amount",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("total_amount")) || 0;
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div>{formatted}</div>;
      },
    },
    {
      accessorKey: "fixed_installment",
      header: "Fixed Installment",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("fixed_installment")) || 0;
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div>{formatted}</div>;
      },
    },
    {
      accessorKey: "outstanding_balance",
      header: "Outstanding Balance",
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("outstanding_balance")) || 0;
        const formatted = new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
        }).format(amount);
        return <div className="font-semibold text-orange-600">{formatted}</div>;
      },
    },
  ];

  return (
    <div className={HRMS_DETAIL_PAGE_CLASS}>
      <div className={HRMS_DETAIL_CONTAINER_CLASS}>
        <HrmsDetailHeader
          icon={<UserRound className="h-6 w-6" strokeWidth={1.8} />}
          title="Employee Information"
          subtitle="View and manage employee details"
          actions={
            <Button onClick={handleEdit} className={HRMS_DETAIL_ACTION_BUTTON_CLASS}>
              <Pencil size={16} strokeWidth={1.8} />
              Edit
            </Button>
          }
        />

        <Tabs defaultValue="details" className="mt-6">
          <TabsList>
            <TabsTrigger value="details">
              <UserRound className="h-4 w-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="advance-ledger">
              <IndianRupee className="h-4 w-4 mr-2" />
              Advance Ledger
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
        <HrmsDetailSection
          icon={<UserRound className="h-6 w-6" strokeWidth={1.8} />}
          title="Personal Information"
          subtitle="Employee personal details"
          tone="blue"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Employee ID" value={employee.id} tone="blue" />
            <HrmsDetailField label="Name" value={employee.name} tone="purple" />
            <HrmsDetailField label="Gender" value={employee.gender} tone="pink" />
            <HrmsDetailField label="Date of Birth" value={employee.dob} tone="teal" />
            <HrmsDetailField label="Contact Number" value={employee.contact_no} tone="green" />
            <HrmsDetailField label="Email" value={employee.email} tone="orange" />
            <HrmsDetailField
              label="Address"
              value={employee.address}
              tone="slate"
              className="md:col-span-2 lg:col-span-3"
            />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<BriefcaseBusiness className="h-6 w-6" strokeWidth={1.8} />}
          title="Employment Information"
          subtitle="Employment and work details"
          tone="purple"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Designation" value={employee.designation} tone="purple" />
            <HrmsDetailField label="Department" value={employee.department} tone="amber" />
            <HrmsDetailField label="Work Location" value={employee.work_location} tone="teal" />
            <HrmsDetailField label="Join Date" value={employee.join_date || employee.joinDate} tone="blue" />
          </div>
        </HrmsDetailSection>

        <HrmsDetailSection
          icon={<Wallet2 className="h-6 w-6" strokeWidth={1.8} />}
          title="Bank & Document Details"
          subtitle="Banking and identification information"
          tone="green"
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            <HrmsDetailField label="Bank Name" value={employee.bank_name} tone="green" />
            <HrmsDetailField label="Bank IFSC" value={employee.bank_ifsc} tone="purple" />
            <HrmsDetailField label="Bank Account No" value={employee.bank_acc_no} tone="orange" />
            <HrmsDetailField label="PF UAN" value={employee.pf_uan} tone="teal" />
            <HrmsDetailField label="Aadhar Number" value={employee.aadhar_no} tone="pink" />
            <HrmsDetailField label="PAN Number" value={employee.pan_no} tone="slate" />
          </div>
        </HrmsDetailSection>

        {historyRecords.length > 0 ? (
          <HrmsDetailSection
            icon={<History className="h-6 w-6" strokeWidth={1.8} />}
            title="Previous Employment"
            subtitle="Employment history and experience"
            tone="orange"
          >
            <div className="space-y-5">
              {historyRecords.map((history: any, index: number) => (
                <div
                  key={`${history.company_name}-${index}`}
                  className="rounded-[18px] border border-[#e4e8f5] bg-[#f8f9ff] px-5 py-5 shadow-[0_16px_36px_-30px_rgba(63,76,125,0.22)]"
                >
                  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    <HrmsDetailField label="Company Name" value={formatDetailValue(history.company_name)} tone="blue" />
                    <HrmsDetailField label="Job Title" value={formatDetailValue(history.job_title)} tone="purple" />
                    <HrmsDetailField label="Start Date" value={history.start_date ?? history.startDate} tone="teal" />
                    <HrmsDetailField label="End Date" value={history.end_date ?? history.endDate} tone="orange" />
                    <HrmsDetailField label="Last CTC" value={history.last_ctc} tone="green" />
                    <HrmsDetailField label="Responsibilities" value={formatDetailValue(history.responsibilities)} tone="amber" />
                    <HrmsDetailField
                      label="Reason for Leaving"
                      value={formatDetailValue(history.reason_for_leaving)}
                      tone="pink"
                      className="md:col-span-2 lg:col-span-3"
                    />
                  </div>
                </div>
              ))}
            </div>
          </HrmsDetailSection>
        ) : (
          <HrmsDetailSection
            icon={<ShieldQuestion className="h-6 w-6" strokeWidth={1.8} />}
            title="Previous Employment"
            subtitle="No recorded employment history"
            tone="slate"
          >
            <div className="rounded-[16px] border border-[#e4e8f5] bg-[#fafbff] px-6 py-6 text-sm font-medium text-[#667095]">
              No previous employment details provided.
            </div>
          </HrmsDetailSection>
        )}
          </TabsContent>

          <TabsContent value="advance-ledger" className="space-y-6">
            <HrmsDetailSection
              icon={<IndianRupee className="h-6 w-6" strokeWidth={1.8} />}
              title="Advance Ledger"
              subtitle="Review advance ledger entries for this employee"
              tone="green"
            >
              {advanceLedgerData.length > 0 ? (
                <AdvanceLedgerTable columns={advanceLedgerColumns} data={advanceLedgerData} isLoading={advanceLedgerLoading} />
              ) : (
                <div className="rounded-[16px] border border-[#e4e8f5] bg-[#fafbff] px-6 py-6 text-sm font-medium text-[#667095]">
                  {advanceLedgerLoading ? "Loading advance ledger..." : "No advance ledger entries found for this employee."}
                </div>
              )}
            </HrmsDetailSection>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
