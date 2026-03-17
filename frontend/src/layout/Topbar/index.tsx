import { useAppDispatch } from "@/app/hooks";
import Spinner from "@/components/spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { logout } from "@/features/auth/authSlice";
import { CircleUserRound, LogOut } from "lucide-react";
import { useIsFetching } from "react-query";
import { useNavigate, useLocation } from "react-router-dom";

export default function Topbar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();


  const date = new Date();
  const weekday = date.toLocaleString("default", { weekday: "long" });
  const month = date.toLocaleString("default", { month: "long" });
  const day = date.getDate();
  const year = date.getFullYear();

  const pathSegments = location.pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.replace(/-/g, " "))
    .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1));

  const breadcrumb = pathSegments.length
    ? `Item master / ${pathSegments.join(" / ")}`
    : "Dashboard";

  return (
    <div className="w-full border-b-2 border-gray-200 bg-white px-6 py-3 flex items-center justify-between">
      {/* 🔹 Left Section: Breadcrumb + Search */}
      <div className="flex items-center space-x-6">
        <div className="text-sm font-medium text-gray-600 flex items-center space-x-2">
          <span className="text-lg">★</span>
          <span className="capitalize">{breadcrumb}</span>
        </div>
        <input
          type="text"
          placeholder="Search..."
          className="px-4 py-2 w-80 rounded border border-gray-300 text-sm"
        />
      </div>

      {/* 🔹 Right Section: Date + Spinner + Icons */}
      <div className="flex items-center gap-4 text-sm text-gray-500">
        <div className="text-right">
          <p className="text-xs">{year}</p>
          <p>
            {weekday}, {day} {month}
          </p>
        </div>

        <LoadingIndicator />

        <img
          src={"/icons/settings.png"}
          alt="settings"
          className="w-6 h-6 cursor-pointer"
          onClick={() => navigate("/settings")}
        />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <img
              src={"/icons/profile-icon.png"}
              alt="profile"
              className="w-8 h-8 cursor-pointer rounded-full"
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56">
            <DropdownMenuLabel>My Account</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => navigate("/profile")}>
              <CircleUserRound className="mr-2 h-4 w-4" />
              <span>My profile</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => {
                navigate("/login");
                dispatch(logout());
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function LoadingIndicator() {
  const isFetching = useIsFetching({
    predicate: (query) => query.state.status !== "loading",
  });

  return isFetching ? (
    <div className="">
      <Spinner height={20} width={20} />
    </div>
  ) : null;
}
