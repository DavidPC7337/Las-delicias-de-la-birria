import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function AddDirections({
  onNavigate,
  onSaved,
  onClose,
}: {
  onNavigate?: (section: string) => void;
  /** Se llama al guardar con éxito (modo modal). */
  onSaved?: () => void;
  /** Si se pasa, muestra un botón para cerrar (modo modal). */
  onClose?: () => void;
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
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const url = `https://www.google.com/maps?q=${coords.lat},${coords.lng}`;
    setForm((prev) => ({ ...prev, urlMaps: url }));
  }, [coords]);

  const handleReverseGeocode = async () => {
    setLoadingGeocode(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${coords.lat}&lon=${coords.lng}&addressdetails=1&accept-language=es`,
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
    } finally {
      setLoadingGeocode(false);
    }
  };

  const handleGetLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        handleReverseGeocode();
      },
      () => {},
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

    if (!form.aliasDireccion.trim()) return;
    if (!form.calle.trim()) return;
    if (!form.numeroExterior.trim()) return;
    if (!form.colonia.trim()) return;
    if (!form.codigoPostal.trim()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const resMe = await fetch("/api/auth/me", {
        credentials: "include",
      });

      const me = await resMe.json();
      if (!me.success) {
        setSubmitting(false);
        return;
      }

      const clientId = me.data.id;

      const res = await fetch(`/api/clients/${clientId}/address`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        setSubmitError("No se pudo guardar la dirección. Revisa los datos e inténtalo de nuevo.");
        setSubmitting(false);
        return;
      }
    } catch (error) {
      console.error(error);
      setSubmitError("Ocurrió un error de conexión. Inténtalo de nuevo.");
      setSubmitting(false);
      return;
    }

    if (onSaved) {
      onSaved();
      return;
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

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-500 hover:text-black flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        )}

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
            onClick={handleReverseGeocode}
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
                Número exterior
              </label>
              <input
                type="text"
                name="numeroExterior"
                value={form.numeroExterior}
                onChange={handleChange}
                placeholder="Núm."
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

          {submitError && (
            <p role="alert" className="text-sm font-bold text-red-600">
              {submitError}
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
