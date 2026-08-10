export const statusFilters = [
  { key: "Recibida", label: "Recibidas" },
  { key: "En Preparacion", label: "Preparación" },
  { key: "Lista", label: "Listas" },
  { key: "Enviada", label: "Enviadas" },
  { key: "Entregada", label: "Entregadas" },
  { key: "Cancelada", label: "Canceladas" },
  { key: "todos", label: "Todos" },
];

export const completedStatusFilters = [
  { key: "Entregada", label: "Entregadas" },
  { key: "Cancelada", label: "Canceladas" },
  { key: "todos", label: "Todos" },
];

export default function StatusTabs({
  filter,
  onFilterChange,
  filters = statusFilters,
}: {
  filter: string;
  onFilterChange: (key: string) => void;
  filters?: { key: string; label: string }[];
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
      {filters.map((s) => (
        <button
          key={s.key}
          onClick={() => onFilterChange(s.key)}
          className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap ${
            filter === s.key
              ? "bg-brand-red text-white shadow-lg shadow-brand-red/20"
              : "bg-white text-gray-500 border border-gray-200 hover:border-gray-300"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
