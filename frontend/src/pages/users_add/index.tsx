import UserForm from "@/components/forms/user";
import api from "@/lib/api";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function UsersAdd() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState<Role[]>([]);
  const [locs, setLocs] = useState<Location[]>([]);

  useEffect(() => {
    async function fetchRoles() {
      const res = (await api.get("/roles")).data;
      setRoles(res.payload);
    }
    async function fetchLocs() {
      const res = (await api.get("/locations")).data;
      setLocs(res.payload);
    }
    fetchLocs();
    fetchRoles();
  }, []);

  const onSubmit = async (data: { email: string; role_id: string }) => {
    try {
      await api.post("/users", data);
      navigate("/settings");
    } catch (err) {
      toast("Something went wrong try again");
    }
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl">Add User</h1>
      <hr className="my-4" />

      <UserForm onSubmit={onSubmit} roles={roles ?? []} work_location={locs} onCancel={() => navigate(-1)} />
    </div>
  );
}
