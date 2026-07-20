type Props = {
  active: string;
  onNavigate: (section: string) => void;
  mobileOpen: boolean;
  onToggle: () => void;
  displayName: string;
  roleName?: string;
  tipo: "comida" | "bebida";
  showTipoToggle: boolean;
  onTipoChange: (t: "comida" | "bebida") => void;
};

export default function Sidebar({
  active,
  onNavigate,
  mobileOpen,
  onToggle,
  displayName,
  roleName,
  tipo,
  showTipoToggle,
  onTipoChange,
}: Props) {
  const links = [
    {
      id: "pedidos",
      label: "Pedidos",
      icon: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z",
    },
    {
      id: "perfil",
      label: "Mi Perfil",
      icon: "M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z",
    },
  ];

  const overlay = (
    <div
      className={`fixed inset-0 bg-black/40 z-30 md:hidden transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0 pointer-events-none"}`}
      onClick={onToggle}
    />
  );

  const sidebar = (
    <aside className={`fixed top-0 left-0 h-full w-64 bg-white border-r border-gray-200 z-40 flex flex-col transition-transform duration-300 md:translate-x-0 ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="px-6 py-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-red flex items-center justify-center">
            <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.871c1.355 0 2.697.056 4.024.166C17.155 8.51 18 9.473 18 10.608v2.513M15 8.25v-1.5m-6 1.5v-1.5m12 9.75C15 20.25 9 20.25 3 20.25" />
            </svg>
          </div>
          <div>
            <h2 className="text-sm font-black text-black uppercase tracking-tight">{displayName}</h2>
            <p className="text-[10px] font-semibold text-gray-400">
              {roleName || "Panel de cocina"}
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map((link) => {
          const isActive = active === link.id;
          return (
            <button
              key={link.id}
              onClick={() => onNavigate(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold uppercase tracking-wider transition-all duration-200 ${
                isActive
                  ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
              aria-label={link.label}
            >
              <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d={link.icon} />
              </svg>
              {link.label}
            </button>
          );
        })}

        {showTipoToggle && (
          <div className="pt-4 mt-4 border-t border-gray-100">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-wider px-4 mb-2">
              Filtrar por tipo
            </p>
            <div className="flex gap-1 px-2" role="group" aria-label="Filtrar por tipo">
              <button
                onClick={() => onTipoChange("comida")}
                className={`flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                  tipo === "comida"
                    ? "bg-brand-red text-white shadow-lg shadow-red-200"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                }`}
                aria-pressed={tipo === "comida"}
              >
                Comida
              </button>
              <button
                onClick={() => onTipoChange("bebida")}
                className={`flex-1 px-3 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${
                  tipo === "bebida"
                    ? "bg-brand-red text-white shadow-lg shadow-red-200"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
                }`}
                aria-pressed={tipo === "bebida"}
              >
                Bebidas
              </button>
            </div>
          </div>
        )}
      </nav>

      <div className="px-4 py-4 border-t border-gray-100">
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
          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
          </svg>
          Cerrar Sesión
        </button>
      </div>
    </aside>
  );

  return <>{overlay}{sidebar}</>;
}
