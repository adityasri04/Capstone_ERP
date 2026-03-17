import RoleForm from "@/components/forms/roles";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { columns } from "./rightSelectorColumns";
import { useQuery } from "react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

export default function RolesAdd() {
  const navigate = useNavigate();
  const [entityRights, setEntityRights] = useState<{
    [entity_id: string]: {
      id: string;
      rights: { [right_id: string]: boolean };
    };
  }>({});

  const { data: entities, isLoading } = useQuery("entities", async () => {
    const res = await api.get("/roles/entities");
    return res.data.payload as {
      id: string;
      name: string;
      code: string;
      rights: { [id: string]: boolean };
    }[];
  });

  const { data: rights } = useQuery("rights", async () => {
    const res = await api.get("/roles/rights");
    return res.data.payload as { id: string; name: string; code: string }[];
  });

  const onSubmit = async (data: {
    name: string;
    desc?: string;
    entity_rights?: { id: string; rights: { [id: string]: boolean } }[];
  }) => {
    try {
      data.entity_rights = Object.values(entityRights);
      await api.post("/roles", data);
      navigate("/settings");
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
      <h1 className="text-3xl">Add Role</h1>
      <hr className="my-4" />

      <RoleForm onSubmit={onSubmit} onCancel={() => navigate(-1)}>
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
                {isLoading ? (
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
                      {rights?.map((right) => (
                        <TableCell key={right.id}>
                          <Checkbox
                            onCheckedChange={(state) => onCheckChange(row.id, right.id, state)}
                          />
                        </TableCell>
                      ))}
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
