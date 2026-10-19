import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function AddDirections({
  onNavigate,
}: {
  onNavigate?: (section: string) => void;
}) {
  const [form, setForm] = useState({
    aliasDireccion: "",
    calle: "",
    numeroExterior: "",
    numeroInterior: "",
    colonia: "",
    codigoPostal: "",
    referencias: "",
    urlMaps: "",
    esPrincipal: false,
  });

  const [coords, setCoords] = useState({ lat: 19.4326, lng: -99.1332 });
  const [loadingGeocode, setLoadingGeocode] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);

  useEffect(() => {
    const url = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
    setForm((prev) => ({ ...prev, urlMaps: url }));
  }, [coords]);

  const handleReverseGeocode = async (lat = coords.lat, lng = coords.lng) => {
    setLoadingGeocode(true);
    setGeoError(null);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&accept-language=es`,
        {
          headers: { "User-Agent": "LasDeliciasDeLaBirria/1.0" },
        },
      );
      const data = await res.json();
      const a = data.address || {};

      setForm((prev) => ({
        ...prev,
        calle: a.road || a.pedestrian || a.street || "",
        numeroExterior: a.house_number || "",
        numeroInterior: a.unit || a.apartment || a.suite || "",
        colonia:
          a.suburb ||
          a.neighbourhood ||
          a.hamlet ||
          a.village ||
          a.town ||
          a.city ||
          "",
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
      setGeoError(
        "Tu navegador no permite obtener la ubicación aquí. Abre el sitio en localhost o con HTTPS.",
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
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
    if (!isNaN(num)) {
      setCoords((prev) => ({ ...prev, [field]: num }));
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]:
        type === "checkbox" ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.SubmitEvent) => {
    e.preventDefault();

    setError(null);

    if (
      !form.aliasDireccion.trim() ||
      !form.calle.trim() ||
      !form.colonia.trim() ||
      !form.codigoPostal.trim()
    ) {
      setError(
        "Completa alias, calle, colonia y código postal.",
      );
      return;
    }

    setSubmitting(true);

    try {
      const resMe = await fetch("/api/auth/me", {
        credentials: "include",
      });

      const me = await resMe.json();
      if (!me.success) {
        setError("Tu sesión expiró. Inicia sesión de nuevo.");
        return;
      }

      // Solo las cuentas de cliente traen "direcciones"; un usuario del
      // personal (admin, mesero...) tiene otro id y no debe guardar aquí.
      if (!Array.isArray(me.data?.direcciones)) {
        setError(
          "Esta sección es para clientes. Inicia sesión con una cuenta de cliente para agregar direcciones.",
        );
        return;
      }

      const clientId = me.data.id;

      // Los campos opcionales vacíos se envían como undefined para guardarse como NULL.
      const payload = {
        ...form,
        numeroExterior: form.numeroExterior.trim() || "S/N",
        numeroInterior: form.numeroInterior.trim() || undefined,
        referencias: form.referencias.trim() || undefined,
        urlMaps: form.urlMaps || undefined,
      };

      const res = await fetch(`/api/clients/${clientId}/address`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => null);

      if (!res.ok || !result?.success) {
        const firstIssue = result?.details?.[0]?.message;
        setError(firstIssue ?? "No se pudo guardar la dirección. Intenta de nuevo.");
        return;
      }
    } catch (error) {
      console.error(error);
      setError("No se pudo guardar la dirección. Intenta de nuevo.");
      return;
    } finally {
      setSubmitting(false);
    }

    onNavigate?.("direcciones");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative overflow-hidden"
    >
      <div className="absolute -top-10 -left-10 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-96 h-96 bg-brand-red/3 rounded-full blur-3xl pointer-events-none" />

      <div className="absolute top-20 right-0 hidden lg:block pointer-events-none">
        <svg
          className="w-48 h-48 text-brand-red/3"
          fill="currentColor"
          viewBox="0 0 24 24"
        >
          <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
        </svg>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-8 relative max-w-2xl mx-auto"
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-linear-to-r from-transparent via-brand-red to-transparent rounded-t-2xl" />

        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-brand-red/10 flex items-center justify-center">
            <svg
              className="w-5 h-5 text-brand-red"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width={1.8}
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-black text-black uppercase tracking-wider">
              Registrar Nueva Dirección
            </h3>
            <p className="text-xs text-gray-500 font-semibold tracking-wide">
              Completa los datos de tu nueva dirección de entrega
            </p>
          </div>
        </div>

        <div className="w-full h-64 rounded-xl border mb-4 overflow-hidden">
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
            className="px-4 py-2.5 text-xs font-bold text-white bg-brand-red rounded-xl hover:bg-red-700 transition-all shadow-md shadow-brand-red/20 flex items-center gap-2"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width={2}
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"
              />
            </svg>
            Obtener ubicación actual
          </button>
          <button
            type="button"
            onClick={() => handleReverseGeocode()}
            disabled={loadingGeocode}
            className="px-4 py-2.5 text-xs font-bold text-gray-600 bg-gray-100 border border-gray-200 rounded-xl hover:bg-gray-200 transition-all flex items-center gap-2 disabled:opacity-50"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width={2}
              stroke="currentColor"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z"
              />
            </svg>
            {loadingGeocode ? "Buscando..." : "Buscar dirección"}
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">
                Lat:
              </span>
              <input
                type="number"
                step="0.0001"
                value={coords.lat}
                onChange={(e) => handleCoordChange("lat", e.target.value)}
                className="w-20 px-2 py-1.5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
              />
            </div>
            <div className="flex items-center gap-1">
              <span className="text-[10px] font-bold text-gray-500 uppercase">
                Lng:
              </span>
              <input
                type="number"
                step="0.0001"
                value={coords.lng}
                onChange={(e) => handleCoordChange("lng", e.target.value)}
                className="w-20 px-2 py-1.5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red"
              />
            </div>
          </div>
        </div>

        {geoError && (
          <p
            role="alert"
            className="mb-4 px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl"
          >
            {geoError}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Alias de la dirección
              </label>
              <input
                type="text"
                name="aliasDireccion"
                value={form.aliasDireccion}
                onChange={handleChange}
                placeholder="Ej: Casa, Trabajo, Casa de la Abuela"
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Calle
              </label>
              <input
                type="text"
                name="calle"
                value={form.calle}
                onChange={handleChange}
                placeholder="Nombre de la calle"
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Número exterior{" "}
                <span className="normal-case font-semibold text-gray-400">
                  (opcional)
                </span>
              </label>
              <input
                type="text"
                name="numeroExterior"
                value={form.numeroExterior}
                onChange={handleChange}
                placeholder="S/N si no tiene"
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Número interior{" "}
                <span className="text-gray-300 font-normal normal-case">
                  (opcional)
                </span>
              </label>
              <input
                type="text"
                name="numeroInterior"
                value={form.numeroInterior}
                onChange={handleChange}
                placeholder="Int."
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Colonia
              </label>
              <input
                type="text"
                name="colonia"
                value={form.colonia}
                onChange={handleChange}
                placeholder="Nombre de la colonia"
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Código postal
              </label>
              <input
                type="text"
                name="codigoPostal"
                value={form.codigoPostal}
                onChange={handleChange}
                placeholder="C.P."
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Referencias{" "}
                <span className="text-gray-300 font-normal normal-case">
                  (opcional)
                </span>
              </label>
              <textarea
                name="referencias"
                value={form.referencias}
                onChange={handleChange}
                placeholder="Cerca de la tienda de la esquina, casa blanca con portón negro, etc."
                rows={3}
                className="w-full px-4 py-3 text-sm font-semibold text-black bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-red/20 focus:border-brand-red transition-all placeholder:text-gray-300 resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                URL de Google Maps{" "}
                <span className="text-gray-300 font-normal normal-case">
                  (opcional)
                </span>
              </label>
              <input
                type="text"
                name="urlMaps"
                value={form.urlMaps}
                readOnly
                className="w-full px-4 py-3 text-sm bg-gray-100 rounded-xl"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer group">
            <input
              type="checkbox"
              name="esPrincipal"
              checked={form.esPrincipal}
              onChange={handleChange}
              className="w-5 h-5 rounded-lg border-2 border-gray-300 text-brand-red focus:ring-brand-red/20 focus:ring-2 accent-brand-red cursor-pointer"
            />
            <span className="text-sm font-bold text-gray-500 uppercase tracking-wider group-hover:text-black transition-colors">
              Establecer como dirección principal
            </span>
          </label>

          {error && (
            <p
              role="alert"
              className="px-4 py-3 text-sm font-semibold text-brand-red bg-brand-red/5 border border-brand-red/20 rounded-xl"
            >
              {error}
            </p>
          )}

          <div className="pt-4 border-t border-gray-100">
            <button
              type="submit"
              disabled={submitting}
              className="w-full sm:w-auto px-10 py-3.5 text-white text-sm font-black uppercase tracking-wider rounded-xl transition-all shadow-lg disabled:cursor-not-allowed bg-brand-red hover:bg-red-700 shadow-brand-red/20 disabled:bg-red-300"
            >
              {submitting ? "Guardando..." : "Guardar Dirección"}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}
