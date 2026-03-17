import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import api from "@/lib/api";
import { useMutation, useQuery, useQueryClient } from "react-query";
import { useNavigate } from "react-router-dom";
import { roleColumns } from "./roleColumns";
import { userColumns } from "./userColumns";
import { useAppSelector } from "@/app/hooks";
import LabelItem from "@/components/labelItem";
import { Button } from "@/components/ui/button";
import { Pencil } from "lucide-react";
import { EmployeeTable } from "@/components/tables/employeeTable";
import { RoleTable } from "@/components/tables/roleTable";

export default function Settings() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const is_admin = useAppSelector((state) => state.auth.user?.is_admin);

  const { data: roles, isLoading: rolesLoading } = useQuery("roles", async () => {
    const res = await api.get("/roles");
    return res.data.payload;
  });
  const { data: company_details } = useQuery(["company_details"], async () => {
    const res = await api.get("/admin/company-details");
    return res.data.payload;
  });

  const { data: bank_details } = useQuery(["bank_details"], async () => {
    const res = await api.get("/admin/bank-details");
    return res.data.payload;
  });

  async function onDelete(id: string) {
    await api.delete("/roles/" + id);
    queryClient.invalidateQueries("roles");
  }

  const { data, isLoading } = useQuery("users", async () => {
    const res = await api.get("/users");
    return res.data.payload;
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries("users");
    },
  });

  function onEdit(id: string) {
    navigate("/users/edit/" + id);
  }

  function onUserDelete(id: string) {
    deleteMutation.mutate(id);
  }

  const cols = userColumns(onEdit, onUserDelete);

  return (
    <div className="p-8">
      <h1 className="text-2xl">Settings</h1>

      <Tabs defaultValue="manage_employees" className="text-lg pt-3">
        <TabsList>
          {is_admin ? <TabsTrigger value="company_info">Company Information</TabsTrigger> : null}
          <TabsTrigger value="manage_employees">Manage Employees</TabsTrigger>
          <TabsTrigger value="manage_roles">Manage Roles</TabsTrigger>
          <TabsTrigger value="version">Version</TabsTrigger>
        </TabsList>

        {is_admin ? (
          <TabsContent value="company_info">
            <h1 className="text-2xl py-4 pt-2">Company Details</h1>

            <div className="grid grid-cols-5 gap-6">
              <LabelItem label="Company Name">{company_details?.name}</LabelItem>
              <LabelItem label="Company Address" className="col-span-2">
                {company_details?.address}
              </LabelItem>
              <LabelItem label="State Name">{company_details?.state}</LabelItem>
              <LabelItem label="Contact Email">{company_details?.email}</LabelItem>
              <LabelItem label="Primary Contact Number">{company_details?.primary_contact}</LabelItem>
              <LabelItem label="Secondary Contact Number">{company_details?.secondary_contact}</LabelItem>
              <LabelItem label="FSSAI Number">{company_details?.FSSAI}</LabelItem>
              <LabelItem label="GSTIN">{company_details?.GSTIN}</LabelItem>
              <LabelItem label="Code">{company_details?.code}</LabelItem>
            </div>

            <h1 className="text-2xl py-4 pt-8">Bank Details</h1>

            <div className="grid grid-cols-4 gap-6">
              <LabelItem label="Account Name">{bank_details?.name}</LabelItem>
              <LabelItem label="Company PAN">{bank_details?.pan}</LabelItem>
              <LabelItem label="Bank Name">{bank_details?.bank_name}</LabelItem>
              <LabelItem label="A/c No.">{bank_details?.account_number}</LabelItem>
              <LabelItem label="Branch & IFS Code">{bank_details?.branch_and_code}</LabelItem>
            </div>

            <div className="pt-4">
              <Button
                onClick={() => navigate("/settings/edit-company-details")}
                className="btn btn-primary"
                variant={"outline"}
              >
                <Pencil size={14} className="mr-4" />
                Edit Details
              </Button>
            </div>
          </TabsContent>
        ) : null}

        <TabsContent value="manage_employees">
          <EmployeeTable
            columns={cols}
            data={data ?? []}
            isLoading={isLoading}
            onAddItem={() => navigate("/users/add")}
          />
        </TabsContent>

        <TabsContent value="manage_roles">
          <RoleTable
            isLoading={rolesLoading}
            columns={roleColumns((id: string) => navigate("/users/roles/edit/" + id), onDelete)}
            data={roles ?? []}
            onAddItem={() => navigate("/users/roles/add")}
          />
        </TabsContent>

        <TabsContent value="version">
          <h1 className="text-2xl py-4 pt-2">Inventech</h1>

          <div className="flex flex-col gap-4">
            <LabelItem label="Version">
              {import.meta.env.PACKAGE_VERSION}
            </LabelItem>

            <LabelItem label="Current Client">{import.meta.env.VITE_APP_NAME}</LabelItem>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
