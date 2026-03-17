import { useAppDispatch, useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginWithTempPassword, loginWithUsernamePassword } from "@/features/auth/authSlice";
import api from "@/lib/api";
import { LogIn } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

interface FormInput {
  email: string;
  password: string;
  new_password?: string;
  confirm_password?: string;
}

export default function Login() {
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [has_temp_password, setHasTempPassword] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const {
    register,
    handleSubmit,
    getValues,
    reset,
    formState: { errors },
  } = useForm<FormInput>();

  const onSubmit: SubmitHandler<FormInput> = async (data) => {
    try {
      console.log("Form data submitted:", data);
      const status = (await api.post("/auth/user-status", { email: data.email })).data;
      if (status.payload.is_admin) {
        const res = await api.put("/auth/admin-token", { email: data.email });
        if (res.data.payload) {
          console.log("Admin token generated:", res.data.payload);
          navigate("/login/admin?token=" + res.data.payload);
          reset();
        } else {
          toast("Something went wrong, try again");
        }
      } else if (!status.payload.temp_password) {
        const res = await dispatch(loginWithUsernamePassword(data));
        // @ts-expect-error res does have an error property
        if (res.error) {
          toast.error("Invalid email or password");
        } else {
          navigate("/");
        }
      } else {
        const res = await dispatch(
          loginWithTempPassword({
            email: data.email,
            temp_password: data.password,
            new_password: data.password,
            confirm_password: data.password,
          }),
        );
        // @ts-expect-error res does have an error property
        if (res.error) {
          toast.error("Invalid email or password");
        } else {
          navigate("/");
        }
        navigate("/");
      }
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  };

  async function checkTempPassword() {
    try {
      const email = getValues("email");
      if (!email) return;

      const status = (await api.post("/auth/user-status", { email })).data;

      setHasTempPassword(status?.payload?.temp_password || false);
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="h-screen w-screen flex justify-center items-center bg-[url(/images/login_bg.png)] bg-cover bg-center">
      <div className="bg-white w-screen shadow-lg grid grid-cols-2">
        <div className="flex items-center justify-center bg-[url(/images/login_bg.png)] bg-cover bg-center h-screen">
        </div>

        <form className="p-10 px-12 flex flex-col justify-center content-center items-center" onSubmit={handleSubmit(onSubmit)}>
          <p className="text-3xl">
            Inventech <span className="text-[#E82C32]">Systems</span>
          </p>
          <p className="text-md mt-2">
            Developed by Inew Technologies for
          </p>
          <p className="text-3xl mt-2">
            {import.meta.env.VITE_APP_NAME || "App Name"}
          </p>


          <p className="text-xl mt-12">Get Started</p>
          <p className="text-md  mt-3">Enter your Login ID and Password to enter Inventech</p>

          <p className="text-md mt-12">Login ID / Email ID</p>
          <Input
            type="text"
            placeholder="Enter Email ID"
            className="mt-1 w-96"
            {...register("email", { required: "Email address is required" })}
            errorText={errors.email?.message}
            onBlur={checkTempPassword}
          />

          <p className="text-md mt-4">{has_temp_password ? "Temporary Password" : "Password"}</p>
          <Input
            type="password"
            placeholder={has_temp_password ? "Enter Temporary Password" : "Enter Password"}
            className="mt-1 w-96"
            {...register("password", { required: "Password is required" })}
            errorText={errors.password?.message}
          />

          {has_temp_password && (
            <>
              <p className="text-md mt-4">New Password</p>
              <Input
                type="password"
                placeholder="Enter New Password"
                className="mt-1 w-96"
                {...register("new_password", {
                  required: "New Password is required",
                })}
                errorText={errors.password?.message}
              />

              <p className="text-md mt-4">Confirm Password</p>
              <Input
                type="password"
                placeholder="Confirm Password"
                className="mt-1 w-96"
                {...register("confirm_password", {
                  required: "Confirm Password is required",
                })}
                errorText={errors.password?.message}
              />
            </>
          )}

          <Button type="submit" className="mt-8 bg-[#7181E7] rounded-xl w-96">
            <LogIn className=" w-4 h-4 mr-2" />
            Login
          </Button>

          <a href="/forgot-password" className="block text-sm text-blue-500 mt-6">
            Forgot Password?
          </a>
        </form>
      </div>
    </div>
  );
}
