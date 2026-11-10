import { useState } from "react";
import type { AddressDTO } from "../../../dtos/address.dto";

const DEFAULT_COORDS = { lat: 19.4326, lng: -99.1332 };

const inputClass =
  "w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300";
const labelClass = "block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2";

const Optional = () => <span className="text-gray-300 font-normal normal-case">(opcional)</span>;

// Recupera las coordenadas de una URL guardada (https://www.google.com/maps?q=lat,lng).
const coordsFromUrl = (url?: string | null) => {
  const match = url?.match(/[?&]q=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  return match ? { lat: parseFloat(match[1]), lng: parseFloat(match[2]) } : null;
};

const mapsUrl = (c: { lat: number; lng: number }) => `https://www.google.com/maps?q=${c.lat},${c.lng}`;

export default function AddressForm({
  initial,
  isFirst = false,
  onSaved,
  onCancel,
}: {
  // Con `initial` el formulario edita esa dirección; sin él, crea una nueva.
  initial?: AddressDTO;
  // La primera dirección siempre queda como predeterminada (lo hace el servidor).
  isFirst?: boolean;
  onSaved: (address: AddressDTO) => void;
  onCancel: () => void;
}) {
  const isEdit = initial !== undefined;
  const savedCoords = coordsFromUrl(initial?.urlMaps);

  const [form, setForm] = useState({
    aliasDireccion: initial?.aliasDireccion ?? "",
    calle: initial?.calle ?? "",
    numeroExterior: initial?.numeroExterior === "S/N" ? "" : (initial?.numeroExterior ?? ""),
    numeroInterior: initial?.numeroInterior ?? "",
    colonia: initial?.colonia ?? "",
    codigoPostal: initial?.codigoPostal ?? "",
    referencias: initial?.referencias ?? "",
    esPrincipal: false,
  });
  // La URL de Maps solo se guarda si el cliente fijó una ubicación; antes se
  // guardaba siempre el centro de la CDMX aunque no la tocara.
  const [coords, setCoords] = useState(savedCoords ?? DEFAULT_COORDS);
  const [hasLocation, setHasLocation] = useState(savedCoords !== null);
  const [loadingGeocode, setLoadingGeocode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  const updateCoords = (next: { lat: number; lng: number }) => {
    setCoords(next);
    setHasLocation(true);
  };

  const handleReverseGeocode = async (lat = coords.lat, lng = coords.lng) => {
    setLoadingGeocode(true);
    setGeoError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=es`,
        { headers: { "User-Agent": "LasDeliciasDeLaBirria/1.0" } },
      );
      const data = await res.json();
      const a = data.address || {};
      setHasLocation(true);
      setForm((prev) => ({
        ...prev,
        calle: a.road || a.pedestrian || a.street || "",
        numeroExterior: a.house_number || "",
        numeroInterior: a.unit || a.apartment || a.suite || "",
        colonia: a.suburb || a.neighbourhood || a.hamlet || a.village || a.town || a.city || "",
        codigoPostal: a.postcode || "",
      }));
    } catch {
      setGeoError("No se pudo obtener la dirección. Llena los campos manualmente.");
    } finally {
      setLoadingGeocode(false);
    }
  };

  const handleGetLocation = () => {
    setGeoError(null);
    if (!navigator.geolocation || !window.isSecureContext) {
      setGeoError("Tu navegador no permite obtener la ubicación aquí. Abre el sitio en localhost o con HTTPS.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        updateCoords({ lat: latitude, lng: longitude });
        // Se pasan las coordenadas nuevas porque el estado aún no se actualiza.
        handleReverseGeocode(latitude, longitude);
      },
      (err) => {
        setGeoError(
          err.code === err.PERMISSION_DENIED
            ? "Bloqueaste el permiso de ubicación. Actívalo en el candado de la barra de direcciones."
            : "No se pudo obtener tu ubicación. Intenta de nuevo o llena los campos manualmente.",
        );
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const handleCoordChange = (field: "lat" | "lng", value: string) => {
    const num = parseFloat(value);
    if (!isNaN(num)) updateCoords({ ...coords, [field]: num });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();
    setError(null);

    if (!form.calle.trim() || !form.colonia.trim()) {
      setError("Completa calle y colonia.");
      return;
    }
    if (!/^\d{5}$/.test(form.codigoPostal.trim())) {
      setError("El código postal debe tener 5 dígitos.");
      return;
    }

    // Vacío = sin valor; el servidor lo guarda como NULL ("S/N" en número exterior).
    const { esPrincipal, ...fields } = form;
    const payload = {
      ...fields,
      urlMaps: hasLocation ? mapsUrl(coords) : "",
      ...(!isEdit && { esPrincipal }),
    };

    setSubmitting(true);
    try {
      const res = await fetch(
        isEdit ? `/api/clients/me/addresses/${initial.idDireccion}` : "/api/clients/me/addresses",
        {
          method: isEdit ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        },
      );
      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.success) {
        if (result?.error === "LIMIT_REACHED") {
          setError("Alcanzaste el máximo de 10 direcciones. Elimina una para agregar otra.");
        } else if (res.status === 401 || res.status === 403) {
          setError("Tu sesión expiró. Inicia sesión de nuevo.");
        } else {
          setError(result?.details?.[0]?.message ?? "No se pudo guardar la dirección. Intenta de nuevo.");
        }
        return;
      }

      onSaved(result.data);
    } catch {
      setError("No se pudo guardar la dirección. Revisa tu conexión.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 sm:p-8 relative">
      <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-brand-red to-transparent rounded-t-2xl" />

      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center shrink-0">
          <svg className="w-5 h-5 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={1.8} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
        </div>
        <div className="min-w-0">
          <h3 className="text-sm font-black text-black uppercase tracking-wider">
            {isEdit ? "Editar dirección" : "Nueva dirección"}
          </h3>
          <p className="text-xs text-gray-500 font-semibold tracking-wide">
            {isEdit
              ? "Los pedidos anteriores conservan la dirección con la que se hicieron"
              : "Completa los datos de tu dirección de entrega"}
          </p>
        </div>
      </div>

      <div className="w-full h-48 sm:h-64 rounded-xl border mb-4 overflow-hidden">
        <iframe
          src={`https://maps.google.com/maps?q=${coords.lat},${coords.lng}&hl=es&z=15&output=embed`}
          className="w-full h-full"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="Ubicación en Google Maps"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-4">
        <button
          type="button"
          onClick={handleGetLocation}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-white bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20 flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
          </svg>
          Mi ubicación
        </button>
        <button
          type="button"
          onClick={() => handleReverseGeocode()}
          disabled={loadingGeocode}
          className="flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor" aria-hidden="true">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          {loadingGeocode ? "Buscando..." : "Buscar dirección"}
        </button>
        <div className="flex items-center gap-2 w-full sm:w-auto sm:ml-auto">
          {(["lat", "lng"] as const).map((field) => (
            <label key={field} className="flex flex-1 sm:flex-none items-center gap-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">{field === "lat" ? "Lat:" : "Lng:"}</span>
              <input
                type="number"
                step="0.0001"
                value={coords[field]}
                onChange={(e) => handleCoordChange(field, e.target.value)}
                className="w-full sm:w-24 px-2 py-1.5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
              />
            </label>
          ))}
        </div>
      </div>

      {geoError && (
        <p role="alert" className="mb-4 px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
          {geoError}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="addr-alias" className={labelClass}>Alias <Optional /></label>
            <input id="addr-alias" type="text" name="aliasDireccion" value={form.aliasDireccion} onChange={handleChange} maxLength={50} placeholder="Ej: Casa, Trabajo" className={inputClass} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="addr-calle" className={labelClass}>Calle</label>
            <input id="addr-calle" type="text" name="calle" value={form.calle} onChange={handleChange} maxLength={150} placeholder="Nombre de la calle" autoComplete="address-line1" className={inputClass} required />
          </div>
          <div>
            <label htmlFor="addr-ext" className={labelClass}>Número exterior <Optional /></label>
            <input id="addr-ext" type="text" name="numeroExterior" value={form.numeroExterior} onChange={handleChange} maxLength={20} placeholder="S/N si no tiene" className={inputClass} />
          </div>
          <div>
            <label htmlFor="addr-int" className={labelClass}>Número interior <Optional /></label>
            <input id="addr-int" type="text" name="numeroInterior" value={form.numeroInterior} onChange={handleChange} maxLength={20} placeholder="Int." className={inputClass} />
          </div>
          <div>
            <label htmlFor="addr-colonia" className={labelClass}>Colonia</label>
            <input id="addr-colonia" type="text" name="colonia" value={form.colonia} onChange={handleChange} maxLength={100} placeholder="Nombre de la colonia" className={inputClass} required />
          </div>
          <div>
            <label htmlFor="addr-cp" className={labelClass}>Código postal</label>
            <input id="addr-cp" type="text" name="codigoPostal" value={form.codigoPostal} onChange={handleChange} inputMode="numeric" pattern="\d{5}" maxLength={5} placeholder="5 dígitos" autoComplete="postal-code" className={inputClass} required />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="addr-ref" className={labelClass}>Referencias <Optional /></label>
            <textarea id="addr-ref" name="referencias" value={form.referencias} onChange={handleChange} maxLength={500} rows={3} placeholder="Cerca de la tienda de la esquina, casa blanca con portón negro, etc." className={`${inputClass} resize-none`} />
          </div>
        </div>

        {!isEdit && !isFirst && (
          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              name="esPrincipal"
              checked={form.esPrincipal}
              onChange={handleChange}
              className="w-5 h-5 rounded-lg border-2 border-gray-300 accent-brand-red cursor-pointer"
            />
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wider group-hover:text-black transition-colors">
              Usar como predeterminada
            </span>
          </label>
        )}

        {error && (
          <p role="alert" className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl">
            {error}
          </p>
        )}

        <div className="pt-4 border-t border-gray-100 flex flex-col-reverse sm:flex-row gap-3 sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 text-sm font-black uppercase tracking-wider text-gray-500 rounded-xl hover:bg-gray-100 transition-all"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-10 py-3.5 text-white text-sm font-black uppercase tracking-wider rounded-xl transition-all shadow-lg disabled:cursor-not-allowed bg-brand-red hover:bg-red-700 shadow-brand-red/20 disabled:bg-red-300"
          >
            {submitting ? "Guardando..." : isEdit ? "Guardar cambios" : "Guardar dirección"}
          </button>
        </div>
      </form>
    </div>
  );
}
