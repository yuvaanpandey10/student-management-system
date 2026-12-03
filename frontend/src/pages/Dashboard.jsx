import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const { admin, logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Dashboard</h1>
          <p className="mt-1 text-slate-500">
            Welcome to the Student Management System.
          </p>
        </div>

        <button
          onClick={logout}
          className="rounded-lg bg-red-600 px-5 py-2.5 font-medium text-white transition hover:bg-red-700"
        >
          Logout
        </button>
      </header>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800">
          Welcome, {admin?.name || admin?.email || "Administrator"}
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Your admin dashboard is ready. Student statistics and management tools
          will be added next.
        </p>
      </section>
    </div>
  );
}
