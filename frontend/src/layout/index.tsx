import "@fontsource-variable/inter";
import { Outlet } from "react-router-dom";
import Sidebar from "./sidebar";
import Topbar from "./Topbar";

export default function Layout() {
  return (
    <div className="grid grid-cols-[23%_1fr] grid-rows-[0fr_1fr] h-screen">
      <Sidebar className="row-span-2" />
      <Topbar />
      <div className="flex-1 overflow-scroll flex flex-col items-stretch justify-start">
        <Outlet />
      </div>
    </div>
  );
}
