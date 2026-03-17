import RoleForm from "@/components/forms/roles";
import api from "@/lib/api";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { columns } from "./rightSelectorColumns";
import { useQuery, useQueryClient } from "react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";

export default function RolesAdd() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { id } = useParams();
  const [entityRights, setEntityRights] = useState<{
    [entity_id: string]: {
      id: string;
      rights: { [right_code: string]: boolean };
    };
  }>({});
  const [checkboxKey, setCheckboxKey] = useState<number>(1);

  const { data: entities, isLoading: entityLoading } = useQuery("entities", async () => {
    const res = await api.get("/roles/entities");
    return res.data.payload as {
      id: string;
      name: string;
      code: string;
      rights: { [code: string]: boolean };
    }[];
  });

  const { data: rights, isLoading: rightsLoading } = useQuery("rights", async () => {
    const res = await api.get("/roles/rights");
    return res.data.payload as { id: string; name: string; code: string }[];
  });

  const { data: role, isLoading: roleLoading } = useQuery(
    ["roles", id],
    async () => {
      const res = await api.get("/roles/" + id);
      return res.data.payload;
    },
    {
      refetchOnMount: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  );

  useEffect(() => {
    if (role && role.entity_rights) {
      setCheckboxKey((prev) => prev + 1);
      setEntityRights(role?.entity_rights);
    }
  }, [role, roleLoading]);

  const onSubmit = async (data: {
    name: string;
    desc?: string;
    entity_rights?: { id: string; rights: { [id: string]: boolean } }[];
  }) => {
    try {
      data.entity_rights = Object.values(entityRights);
      await api.patch("/roles/" + id, data);
      queryClient.invalidateQueries("roles");
      navigate("/users/roles");
    } catch (err) {
      toast("Something went wrong try again");
    }
  };

  function onCheckChange(entity_id: string, right_id: string, state: string | boolean) {
    setEntityRights((prev) => {
      if (!prev[entity_id]) {
        prev[entity_id] = {
          id: entity_id,
          rights: {},
        };
      }
      prev[entity_id].rights[right_id] = !!state;
      return prev;
    });
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit Role</h1>
      <hr className="my-4" />

      <RoleForm onSubmit={onSubmit} defaultValues={role} onCancel={() => navigate(-1)}>
        <div className="mt-16 flex items-start">
          <div className="rounded-md border flex-1">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Code</TableHead>
                  {rights?.map((right: { id: string; name: string; code: string }) => {
                    return <TableHead key={right.id}>{right.name}</TableHead>;
                  })}
                </TableRow>
              </TableHeader>
              <TableBody>
                {roleLoading || rightsLoading || entityLoading ? (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      Loading...
                    </TableCell>
                  </TableRow>
                ) : entities ? (
                  entities.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.code}</TableCell>
                      {rights?.map((right, i) => {
                        return (
                          <TableCell key={right.id}>
                            <Checkbox
                              key={checkboxKey + i}
                              defaultChecked={
                                entityRights[row.id] && entityRights[row.id].rights[right.id]
                              }
                              onCheckedChange={(state) => onCheckChange(row.id, right.id, state)}
                            />
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={columns.length} className="h-24 text-center">
                      No results.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </RoleForm>
    </div>
  );
}
