import { useState, useEffect } from "react";

type Sucursal = {
  id: number;
  nombre: string;
};

type Props = {
  tipo: "producto" | "combo" | "promocion" | "topping";
  itemId: number | null;
  onChange: (ids: number[]) => void;
};

export default function SucursalSelector({ tipo, itemId, onChange }: Props) {
  const [sucursales, setSucursales] = useState<Sucursal[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [todas, setTodas] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [sucRes, dispRes] = await Promise.all([
          fetch("/api/sucursales", { credentials: "include" }),
          itemId ? fetch(`/api/admin/disponibilidad?tipo=${tipo}&id=${itemId}`, { credentials: "include" }) : Promise.resolve(null),
        ]);
        const sucJson = await sucRes.json();
        if (sucJson.success) {
          const raw: Record<string, unknown>[] = sucJson.data || [];
          const seen = new Set<number>();
          const mapped: Sucursal[] = [];
          for (const item of raw) {
            const id = (item.id ?? item.idSucursal) as number;
            const nombre = item.nombre as string;
            if (id == null || seen.has(id)) continue;
            seen.add(id);
            mapped.push({ id, nombre });
          }
          setSucursales(mapped);
        }

        let ids: number[] = [];
        if (dispRes) {
          const dispJson = await dispRes.json();
          if (dispJson.success) {
            ids = (dispJson.data?.idSucursales || []).map(Number).filter((id: number) => !isNaN(id));
            setSelected(ids);
            setTodas(ids.length === 0);
          }
        } else {
          setTodas(true);
          setSelected([]);
        }
        onChange(ids);
      } catch {
        console.error("Error cargando sucursales");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [tipo, itemId]);

  const toggleTodas = () => {
    const next = !todas;
    setTodas(next);
    if (next) {
      setSelected([]);
      onChange([]);
    }
  };

  const toggleSucursal = (id: number) => {
    const next = selected.includes(id) ? selected.filter(s => s !== id) : [...selected, id];
    setSelected(next);
    setTodas(next.length === 0);
    onChange(next);
  };

  if (loading) {
    return (
      <div className="text-xs text-gray-400 font-semibold py-2">
        Cargando sucursales...
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-[11px] font-black text-black uppercase tracking-wider">
        Disponible en sucursales
      </p>
      <p className="text-[10px] text-gray-400 font-semibold -mt-1">
        Selecciona las sucursales donde estará disponible este item. Si ninguna está seleccionada, estará disponible en todas.
      </p>
      <label className="flex items-center gap-2 cursor-pointer py-1.5">
        <input
          type="checkbox"
          checked={todas}
          onChange={toggleTodas}
          className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/30"
        />
        <span className="text-xs font-bold text-gray-600">Todas las sucursales</span>
      </label>
      {!todas && (
        <div className="ml-1 space-y-1 border-l-2 border-gray-100 pl-3">
          {sucursales.map((s, i) => (
            <label key={`${s.id}-${i}`} className="flex items-center gap-2 cursor-pointer py-1">
              <input
                type="checkbox"
                checked={selected.includes(s.id)}
                onChange={() => toggleSucursal(s.id)}
                className="w-4 h-4 rounded border-gray-300 text-brand-red focus:ring-brand-red/30"
              />
              <span className="text-xs font-semibold text-gray-700">{s.nombre}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}