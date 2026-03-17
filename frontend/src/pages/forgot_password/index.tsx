import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import { useState } from "react";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [statusText, setStatusText] = useState("");

  async function resetPassword() {
    try {
      if (!email) {
        setStatusText("Email is required");
        return;
      }

      await api.put("/auth/reset-token", { email });
      setStatusText("Password reset email sent, Please check your email");
      setEmail("");
    } catch (e) {
      setStatusText("Error sending email, Try again later");
    }
  }

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-[url(/images/login_bg.png)] bg-cover bg-center">
      <div className="bg-white shadow-lg flex flex-col gap-4 items-left justify-center p-12">
        <div className="text-xl">Reset Password</div>

        <div className="text-md">Enter your email to reset your password</div>
        <Input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />

        <Button onClick={resetPassword}>Reset Password</Button>

        {statusText && <div className="text-sm">{statusText}</div>}
      </div>
    </div>
  );
}
