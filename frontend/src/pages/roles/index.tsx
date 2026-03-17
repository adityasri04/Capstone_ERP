import { FullTable } from "@/components/tables/fullTable";
import { columns } from "./indexColumns";
import { useQuery, useQueryClient } from "react-query";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";

export default function Roles() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: roles, isLoading } = useQuery("roles", async () => {
    const res = await api.get("/roles");
    return res.data.payload;
  });

  async function onDelete(id: string) {
    await api.delete("/roles/" + id);
    queryClient.invalidateQueries("roles");
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Roles</h1>

      <FullTable
        isLoading={isLoading}
        columns={columns((id: string) => navigate("edit/" + id), onDelete)}
        data={roles ?? []}
        onAddItem={() => navigate("add")}
      />
    </div>
  );
}
