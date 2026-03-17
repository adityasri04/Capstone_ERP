import { columns } from "./columns";
import { useMutation, useQuery, useQueryClient } from "react-query";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { EmployeeTable } from "@/components/tables/employeeTable";

export default function Users() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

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

  function onDelete(id: string) {
    deleteMutation.mutate(id);
  }

  const cols = columns(onEdit, onDelete);

  return (
    <div className="p-8">
      <h1 className="text-3xl">Users</h1>

      <hr className="my-4" />

      <div className="mt-8">
        <EmployeeTable
          columns={cols}
          data={data ?? []}
          isLoading={isLoading}
          onAddItem={() => navigate("add")}
        />
      </div>
    </div>
  );
}
