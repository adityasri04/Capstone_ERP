import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { AuthState, adminLogin } from "@/features/auth/authSlice";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";

export default function AdminLogin() {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [otp, setOtp] = useState<undefined | string>(undefined);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  async function handleSubmit() {
    try {
      if (!token || !otp) {
        toast.error("Invalid token or OTP");
      } else {
        const res = (await dispatch(adminLogin({ token, otp }))) as unknown as AuthState;
        if (res?.error) {
          toast.error("Invalid token or OTP");
        } else {
          navigate("/");
        }
      }
    } catch (e) {
      toast.error("Invalid token or OTP");
    }
  }

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-[url(/images/login_bg.png)] bg-cover bg-center">
      <div className="bg-white shadow-lg flex flex-col gap-4 items-center justify-center p-12">
        <div className="text-2xl text-left w-full">Enter OTP</div>
        <div className="text-lg text-left w-full">OTP has been sent to your email</div>
        <InputOTP
          maxLength={6}
          value={otp}
          onChange={(value) => setOtp(value)}
          containerClassName="my-4"
        >
          <InputOTPGroup>
            <InputOTPSlot index={0} />
            <InputOTPSlot index={1} />
            <InputOTPSlot index={2} />
            <InputOTPSlot index={3} />
            <InputOTPSlot index={4} />
            <InputOTPSlot index={5} />
          </InputOTPGroup>
        </InputOTP>

        <Button onClick={handleSubmit} className="w-full">
          Submit
        </Button>
      </div>
    </div>
  );
}
