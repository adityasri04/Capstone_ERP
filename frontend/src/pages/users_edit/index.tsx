import UserForm from "@/components/forms/user";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useQueryClient } from "react-query";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";

export default function UsersEdit() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { id } = useParams();

  const [roles, setRoles] = useState<Role[]>([]);
  const [user, setUser] = useState<User | undefined>(undefined);
  const [locations, setLocations] = useState<Location[]>([]); 

  useEffect(() => {
    async function fetch() {
      const rolesRes = (await api.get("/roles")).data; 
      setRoles(rolesRes.payload);

      const userRes = (await api.get(`/users/${id}`)).data; 
      setUser(userRes.payload);

      const locationsRes = (await api.get("/locations")).data; 
      setLocations(locationsRes.payload); 
    }
    fetch();
  }, [id]);

  const onSubmit = async (data: { email: string; role_id: string }) => {
    try {
      await api.put("/users/" + id, data);
      queryClient.invalidateQueries("users");
      navigate('/settings');
    } catch (err) {
      toast("Something went wrong try again");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl">Edit User</h1>
      <hr className="my-4" />

      <UserForm
        defaultValues={user}
        onSubmit={onSubmit}
        roles={roles ?? []}
        work_location={locations ?? []} 
        onCancel={() => navigate(-1)}
      />
    </div>
  );
}
