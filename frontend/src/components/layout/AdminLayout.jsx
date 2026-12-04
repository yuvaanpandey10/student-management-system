import { useState } from "react";
import { AnimatePresence, m } from "motion/react";
import { useLocation, useOutlet } from "react-router-dom";
import { Menu } from "lucide-react";

import Sidebar from "./Sidebar";
import { useAuth } from "../../context/useAuth";
import { smoothTransition } from "../../motion";

const pageTitles = {
  "/dashboard": "Dashboard",
  "/students": "Students Management",
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const outlet = useOutlet();
  const { admin } = useAuth();

  const pageTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith("/students/") ? "Student profile" : "Admin");

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="min-h-screen lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 shadow-sm sm:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              aria-label="Open sidebar"
              aria-expanded={sidebarOpen}
            >
              <Menu size={24} />
            </button>

            <div>
              <h1 className="text-xl font-bold text-slate-800">{pageTitle}</h1>
              <p className="hidden text-sm text-slate-500 sm:block">
                Welcome back, {admin?.name || "Administrator"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-semibold text-white">
              {(admin?.name || admin?.email || "A").charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <main className="p-5 sm:p-8">
          <AnimatePresence mode="wait" initial={false}>
            <m.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={smoothTransition}
            >
              {outlet}
            </m.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
