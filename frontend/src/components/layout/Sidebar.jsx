import { useEffect, useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  LogOut,
  X,
} from "lucide-react";
import { useAuth } from "../../context/useAuth";
import { drawerTransition, overlayMotion } from "../../motion";

const navigation = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Students",
    path: "/students",
    icon: Users,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  const { admin, logout } = useAuth();
  const [isDesktop, setIsDesktop] = useState(() =>
    window.matchMedia("(min-width: 1024px)").matches,
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event) => setIsDesktop(event.matches);

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return (
    <>
      <AnimatePresence initial={false}>
        {isOpen && !isDesktop && (
          <m.div
            key="sidebar-backdrop"
            {...overlayMotion}
            aria-hidden="true"
            className="fixed inset-0 z-40 bg-slate-950/45 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      <m.aside
        animate={{ x: isOpen || isDesktop ? 0 : "-100%" }}
        transition={drawerTransition}
        aria-hidden={!isOpen && !isDesktop}
        inert={!isOpen && !isDesktop}
        className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-slate-900 text-white"
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-700 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-600 p-2">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold">EduManage</h1>
              <p className="text-xs text-slate-400">Student Management</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 hover:bg-slate-800 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 space-y-2 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Main Menu
          </p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-900/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`
                }
              >
                <Icon size={20} />
                {item.name}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-700 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-slate-800 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold">
              {(admin?.name || admin?.email || "A").charAt(0).toUpperCase()}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">
                {admin?.name || "Administrator"}
              </p>
              <p className="truncate text-xs text-slate-400">
                {admin?.email || "Admin Account"}
              </p>
            </div>
          </div>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-400 transition hover:bg-red-500/10"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </m.aside>
    </>
  );
}
