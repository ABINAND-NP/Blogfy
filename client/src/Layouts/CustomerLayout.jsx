
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  ClipboardList,
  LogOut,
  Menu,
  X,
  Home,
} from "lucide-react";
import { useState } from "react";

const CustomerLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/customer",
      icon: LayoutDashboard,
      end: true,
    },
    {
      name: "My Blogs",
      path: "/customer/blogs",
      icon: FileText,
    },
    {
      name: "Create Blog",
      path: "/customer/create-blog",
      icon: PlusCircle,
    },
    {
      name: "My Requests",
      path: "/customer/requests",
      icon: ClipboardList,
    },
  ];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col bg-gray-900 text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-gray-700 px-6">
          <h1 className="text-2xl font-bold">
            BlogSpace
          </h1>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-gray-300 hover:text-white lg:hidden"
          >
            <X size={24} />
          </button>
        </div>

        {/* Customer Info */}
        <div className="border-b border-gray-700 px-6 py-5">
          <p className="text-sm text-gray-400">
            Welcome back,
          </p>

          <h2 className="mt-1 font-semibold">
            {user?.name || "Customer"}
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Customer Account
          </p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 px-4 py-6">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-gray-300 hover:bg-gray-800 hover:text-white"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="space-y-2 border-t border-gray-700 p-4">

          <NavLink
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-300 transition hover:bg-gray-800 hover:text-white"
          >
            <Home size={20} />
            Visit Website
          </NavLink>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-gray-300 transition hover:bg-red-600 hover:text-white"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen lg:ml-64">

        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-white px-4 shadow-sm sm:px-6">

          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="text-gray-700 hover:text-blue-600 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <h2 className="text-lg font-semibold text-gray-800">
              Customer Dashboard
            </h2>
          </div>

          <div className="text-sm font-medium text-gray-600">
            {user?.name || "Customer"}
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>

      </div>
    </div>
  );
};

export default CustomerLayout;
