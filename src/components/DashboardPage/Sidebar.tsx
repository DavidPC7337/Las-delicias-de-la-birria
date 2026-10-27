import { useState } from "react";

export default function Sidebar({
  active,
  onNavigate,
  mobileOpen,
  onToggle,
  reportesPendientes = 0,
}: {
  active: string;
  onNavigate: (s: string) => void;
  mobileOpen: boolean;
  onToggle: () => void;
  reportesPendientes?: number;
}) {
  const [expanded, setExpanded] = useState("");

  const isUsersActive = active === "clientes" || active === "personal";

  const links = [
    {
      id: "resumen",
      label: "Resumen",
      icon: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
    },
    {
      id: "productos",
      label: "Productos",
      icon: "M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m6 4.125l2.25 2.25m0 0l2.25 2.25M12 11.625l2.25-2.25M12 11.625l-2.25 2.25M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z",
    },
    {
      id: "combos",
      label: "Combos",
      icon: "M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456zM16.894 20.567L16.5 21.75l-.394-1.183a2.25 2.25 0 00-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 001.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 001.423 1.423l1.183.394-1.183.394a2.25 2.25 0 00-1.423 1.423z",
    },
    {
      id: "promociones",
      label: "Promociones",
      icon: "M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-6.75-3.75H6.75m0-3h3m-3 3h3m-3-3h3m-3 3h3M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
    },
    {
      id: "toppings",
      label: "Toppings",
      icon: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z",
    },
    {
      id: "empresas",
      label: "Empresas",
      icon: "M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z",
    },
    {
      id: "graficas",
      label: "Gráficas",
      icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
    },
    {
      id: "reportes",
      label: "Reportes",
      icon: "M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z",
      badge: reportesPendientes,
    },
  ];

  const overlay = (
    <div
      className={`fixed inset-0 bg-black/40 z-30 xl:hidden transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      onClick={onToggle}
    />
  );

  const sidebar = (
    <aside
      className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40 flex flex-col transition-transform duration-300 xl:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}
    >
      <div className="px-6 py-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-red flex items-center justify-center">
            <span className="text-white font-black text-sm">D</span>
          </div>
          <div>
            <h2 className="text-sm font-black text-black uppercase tracking-tight">
              Dashboard
            </h2>
            <p className="text-[10px] font-semibold text-gray-400">
              Administrador
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {links.map((link) => (
          <button
            key={link.id}
            onClick={() => onNavigate(link.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              active === link.id
                ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
            aria-label={"badge" in link && link.badge ? `${link.label} (${link.badge} pendientes)` : link.label}
          >
            <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
              <path stroke-linecap="round" stroke-linejoin="round" d={link.icon} />
            </svg>
            <span className="flex-1 text-left">{link.label}</span>
            {"badge" in link && !!link.badge && (
              <span
                className={`min-w-5 h-5 px-1.5 rounded-full text-[10px] font-black flex items-center justify-center ${
                  active === link.id ? "bg-white text-brand-red" : "bg-brand-red text-white"
                }`}
                aria-hidden="true"
              >
                {link.badge > 99 ? "99+" : link.badge}
              </span>
            )}
          </button>
        ))}

        {/* Usuarios expandible */}
        <div>
          <button
            onClick={() => setExpanded(expanded === "usuarios" ? "" : "usuarios")}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
              isUsersActive
                ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
            aria-label="Usuarios"
            aria-expanded={expanded === "usuarios"}
          >
            <div className="flex items-center gap-3">
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
              Usuarios
            </div>
            <svg
              className={`w-4 h-4 shrink-0 transition-transform ${expanded === "usuarios" ? "rotate-180" : ""}`}
              fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor" aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
            </svg>
          </button>

          {expanded === "usuarios" && (
            <div className="ml-4 mt-1 space-y-1">
              <button
                onClick={() => { setExpanded("usuarios"); onNavigate("clientes"); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  active === "clientes"
                    ? "bg-brand-red/10 text-brand-red"
                    : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                }`}
                aria-label="Clientes"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                Clientes
              </button>
              <button
                onClick={() => { setExpanded("usuarios"); onNavigate("personal"); }}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  active === "personal"
                    ? "bg-brand-red/10 text-brand-red"
                    : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                }`}
                aria-label="Personal"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" />
                Personal
              </button>
            </div>
          )}
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-gray-100 space-y-1">
        <button
          onClick={() => onNavigate("perfil")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
            active === "perfil"
              ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
              : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
          }`}
          aria-label="Mi Perfil"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
          </svg>
          Mi Perfil
        </button>
        <button
          onClick={async () => {
            try {
              const res = await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
              if (!res.ok) throw new Error("Logout failed");
            } catch (err) {
              console.error("Logout error:", err);
            } finally {
              localStorage.removeItem("user");
              localStorage.removeItem("las-delicias-cart");
              window.location.replace("/");
            }
          }}
          className="w-full flex uppercase items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50 hover:text-gray-700 transition-all duration-200"
          aria-label="Cerrar sesión"
        >
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {overlay}
      {sidebar}
    </>
  );
}