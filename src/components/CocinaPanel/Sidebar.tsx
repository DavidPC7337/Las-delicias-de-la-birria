export default function CocinaSidebar({
  tipo,
  onChange,
}: {
  tipo: "comida" | "bebida";
  onChange: (t: "comida" | "bebida") => void;
}) {
  return (
    <div className="flex gap-1 bg-white/50 rounded-2xl p-1 border border-gray-200/60 w-fit">
      <button
        onClick={() => onChange("comida")}
        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${
          tipo === "comida"
            ? "bg-brand-red text-white shadow-lg shadow-red-200"
            : "text-gray-500 hover:text-gray-800"
        }`}
      >
        Comida
      </button>
      <button
        onClick={() => onChange("bebida")}
        className={`px-5 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors ${
          tipo === "bebida"
            ? "bg-brand-red text-white shadow-lg shadow-red-200"
            : "text-gray-500 hover:text-gray-800"
        }`}
      >
        Bebidas
      </button>
    </div>
  );
}