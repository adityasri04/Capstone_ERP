import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export default function ResetPassword() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<null | string>(null);

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  async function handleSubmit() {
    try {
      const response = await api.post("/auth/reset-token", {
        new_password: newPassword,
        confirm_password: confirmPassword,
        token,
      });
      if (response.status === 200) {
        toast.success("Password reset successfully!");
        navigate("/login");
      } else {
        setError("Something went wrong! Please try again.");
      }
    } catch (err) {
      setError("Something went wrong! Please try again.");
    }
  }

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-[url(/images/login_bg.png)] bg-cover bg-center">
      <div className="bg-white shadow-lg flex flex-col gap-4 items-left justify-center p-12">
        <div className="text-xl">Reset Password</div>

        {!error && (
          <>
            <div className="text-md">New Password</div>
            <Input
              placeholder="Enter New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <div className="text-md">Confirm Password</div>
            <Input
              placeholder="Enter Confirm Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            <Button onClick={handleSubmit} className="w-full mt-4">
              Submit
            </Button>
          </>
        )}

        {error && (
          <>
            <div className="text-lg">{error}</div>
            <Button onClick={() => navigate("/login")}>Back to login</Button>
          </>
        )}
      </div>
    </div>
  );
}
