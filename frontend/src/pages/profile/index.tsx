import { useAppDispatch, useAppSelector } from "@/app/hooks";
import LabelItem from "@/components/labelItem";
import { Button } from "@/components/ui/button";
import { logout } from "@/features/auth/authSlice";
import api from "@/lib/api";
import { LogOut, Pencil } from "lucide-react";
import { useQuery } from "react-query";
import { toast } from "sonner";

export default function Profile() {
  const dispatch = useAppDispatch();
  const id = useAppSelector((state) => state.auth.user?.id);

  const { data: user } = useQuery(["user", id], async () => {
    const res = await api.get(`/users/${id}`);
    return res.data.payload as User;
  });

  async function onRequestChange() {
    try {
      await api.post(`/users/${id}/request-change`, { email: user?.email, name: user?.name });
      toast.success("Request sent successfully!");
    } catch (error) {
      toast.error("Something went wrong! Please try again.");
    }
  }

  return (
    <div className="p-8">
      <h1 className="text-2xl">My Profile</h1>
      <h2 className="text-xl">Check your profile details & role.</h2>

      <div className="grid grid-cols-3 mt-4">
        <LabelItem label="Name">{user?.name}</LabelItem>

        <LabelItem label="Email">{user?.email}</LabelItem>

        <LabelItem label="Phone">{user?.contact_number}</LabelItem>
      </div>

      <div className="grid grid-cols-3 mt-4">
        <LabelItem label="Address">{user?.address}</LabelItem>
      </div>

      <div className="grid grid-cols-3 mt-4">
        <LabelItem label="Employee ID">{user?.employee_id}</LabelItem>

        <LabelItem label="Work Location">{user?.work_location}</LabelItem>

        <LabelItem label="Role">{user?.role_name}</LabelItem>
      </div>

      <div className="grid grid-cols-3 mt-4">
        <LabelItem label="Username">{user?.name}</LabelItem>
      </div>

      <div className="mt-8 mb-4 flex gap-12">
        <Button className="flex gap-2 rounded-md" variant={"outline"} onClick={onRequestChange}>
          <Pencil size={16} />
          Request Change
        </Button>

        <Button
          className="flex gap-2 rounded-md"
          variant={"destructive"}
          onClick={() => dispatch(logout())}
        >
          <LogOut size={16} />
          Logout
        </Button>
      </div>
    </div>
  );
}
