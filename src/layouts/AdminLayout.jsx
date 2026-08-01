import { Outlet } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Sidebar admin />
      <main className="min-h-screen p-4 pt-20 sm:p-8 sm:pt-20 lg:ml-72 lg:p-10">
        <Outlet />
      </main>
    </div>
  );
}
