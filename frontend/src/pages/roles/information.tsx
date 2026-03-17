import api from "@/lib/api";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "react-query";
import LabelItem from "@/components/labelItem";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
     Table,
     TableBody,
     TableCell,
     TableHead,
     TableHeader,
     TableRow,
} from "@/components/ui/table";

interface Entity {
     id: string;
     name: string;
     code: string;
     rights: { [code: string]: boolean };
}

interface Right {
     id: string;
     name: string;
     code: string;
}

interface EntityRights {
     [entity_id: string]: {
          id: string;
          rights: { [right_code: string]: boolean };
     };
}

interface Roles {
     [role_id: string]: string[];
}

export default function RolesDetails() {
     const navigate = useNavigate();
     const [roles, setRoles] = useState<Roles>();
     const { id } = useParams();

     useEffect(() => {
          async function fetch() {
               try {
                    const response = await api.get(`/roles/${id}`);
                    setRoles(response.data.payload);
               } catch (error) {
                    console.error("Error fetching location details:", error);
               }
          }
          fetch();
     }, [id]);


     const { data: entities, isLoading: entityLoading } = useQuery("entities", async () => {
          const res = await api.get("/roles/entities");
          return res.data.payload as Entity[];
     });

     const { data: rights, isLoading: rightsLoading } = useQuery("rights", async () => {
          const res = await api.get("/roles/rights");
          return res.data.payload as Right[];
     });

     const { data: role, isLoading: roleLoading } = useQuery(["roles", id], async () => {
          const res = await api.get(`/roles/${id}`);
          return res.data.payload as { entity_rights: EntityRights };
     });

     const entityRights = role?.entity_rights || {};

     return (
          <div className="p-8">
               <h1 className="text-2xl">Role Information</h1>
               <div className="p-4">
                    <h1 className="text-2xl py-4 pt-2">General</h1>
                    <div className="grid grid-cols-4 gap-6">
                         <LabelItem label="ID">{roles?.id}</LabelItem>
                         <LabelItem label="Name">{roles?.name}</LabelItem>
                         {/* <LabelItem label="Created By">{roles?.created_by}</LabelItem> */}
                         <LabelItem label="Created By">Arnav</LabelItem>
                         <LabelItem label="Created On">{roles?.created_on}</LabelItem>
                    </div>

                    <h1 className="text-2xl py-4 pt-8">Access Controls</h1>

                    <Table>
                         <TableHeader>
                              <TableRow>
                                   <TableHead>Name</TableHead>
                                   <TableHead>Code</TableHead>
                                   {rights?.map((right) => (
                                        <TableHead key={right.id}>{right.name}</TableHead>
                                   ))}
                              </TableRow>
                         </TableHeader>
                         <TableBody>
                              {roleLoading || rightsLoading || entityLoading ? (
                                   <TableRow>
                                        <TableCell colSpan={2 + (rights?.length || 0)} className="h-24 text-center">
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
                                                       {entityRights[row.id]?.rights[right.id] ? "✔️" : "❌"}
                                                  </TableCell>
                                             ))}
                                        </TableRow>
                                   ))
                              ) : (
                                   <TableRow>
                                        <TableCell colSpan={2 + (rights?.length || 0)} className="h-24 text-center">
                                             No results.
                                        </TableCell>
                                   </TableRow>
                              )}
                         </TableBody>
                    </Table>

                    <Button onClick={() => navigate(-1)} variant={"outline"} className="mt-8">
                         Back
                    </Button>
               </div>
          </div>
     );
}