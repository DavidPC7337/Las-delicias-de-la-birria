import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { addToCart } from "../../lib/cart";
import { transformCloudinaryUrl, getSrcSet } from "../../lib/cloudinary";

type Multimedia = {
  urlRecurso: string;
  altText: string | null;
};

type PromoItem = {
  id: number;
  nombre: string;
  descripcion: string | null;
  tipoDescuento: string;
  valorDescuento: string;
  precioCalculado: number;
  vigenciaInicio: string;
  vigenciaFin: string;
  image: string | null;
  multimedia: Multimedia[];
  detalles: {
    idPromocionDetalle: number;
    idProducto: number | null;
    idCombo: number | null;
    nombreItem: string;
    cantidad: number;
    tipo: "producto" | "combo";
    precioProducto: number;
    toppingGroups?: {
      idGrupo: number;
      nombre: string;
      descripcion: string | null;
      maxSeleccionados: number;
      toppings: {
        idTopping: number;
        nombre: string;
        precioExtra: string;
      }[];
    }[];
  }[];
};

type PromoToppingsState = Record<string, { idTopping: number; nombre: string; precioExtra: number }[]>;

export default function PromosView() {
  const [promos, setPromos] = useState<PromoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPromo, setSelectedPromo] = useState<PromoItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [promoToppings, setPromoToppings] = useState<PromoToppingsState>({});

  useEffect(() => {
    const fetchPromos = async () => {
      try {
        const sucursalId = localStorage.getItem("las-delicias-sucursal");
        const params = sucursalId ? `?sucursalId=${sucursalId}` : "";
        const res = await fetch(`/api/promociones${params}`);
        const json = await res.json();
        if (json.success) setPromos(json.data);
      } catch {
        console.error("Error al cargar promociones");
      } finally {
        setLoading(false);
      }
    };
    fetchPromos();

    const onSucursalChange = () => {
      setLoading(true);
      fetchPromos();
    };
    window.addEventListener("sucursal-changed", onSucursalChange);
    return () => window.removeEventListener("sucursal-changed", onSucursalChange);
  }, []);

  useEffect(() => {
    if (!selectedPromo) return;
    setCarouselIndex(0);
    const mm = selectedPromo.multimedia;
    if (mm.length <= 1) return;
    const timer = setInterval(() => setCarouselIndex((prev) => (prev + 1) % mm.length), 3500);
    return () => clearInterval(timer);
  }, [selectedPromo]);

  const openDetail = (promo: PromoItem) => {
    setSelectedPromo(promo);
    setQuantity(1);
    setCarouselIndex(0);
    setPromoToppings({});
  };

  const togglePromoTopping = (key: string, topping: { idTopping: number; nombre: string; precioExtra: string }) => {
    setPromoToppings((prev) => {
      const current = prev[key] ?? [];
      const exists = current.find((t) => t.idTopping === topping.idTopping);
      if (exists) {
        const next = { ...prev };
        next[key] = current.filter((t) => t.idTopping !== topping.idTopping);
        if (next[key].length === 0) delete next[key];
        return next;
      }
      return { ...prev, [key]: [...current, { idTopping: topping.idTopping, nombre: topping.nombre, precioExtra: Number(topping.precioExtra) }] };
    });
  };

  const closeDetail = () => {
    setSelectedPromo(null);
  };

  const handleAddToCart = () => {
    if (!selectedPromo) return;

    const detallesConToppings = selectedPromo.detalles.flatMap((d, di) =>
      Array.from({ length: d.cantidad }, (_, instanceIdx) => {
        const detailToppings = Object.entries(promoToppings)
          .filter(([key]) => key.startsWith(`${di}-${instanceIdx}-`))
          .flatMap(([, toppings]) => toppings);
        return {
          nombreProducto: d.nombreItem,
          cantidad: 1,
          idProducto: d.idProducto,
          idCombo: d.idCombo,
          precioProducto: d.precioProducto,
          toppings: detailToppings,
        };
      })
    );

    const allToppings = detallesConToppings.flatMap((d) => d.toppings ?? []);

    addToCart(
      {
        id: selectedPromo.id,
        name: selectedPromo.nombre,
        price: selectedPromo.precioCalculado,
        image: selectedPromo.image ?? "",
        isPromo: true,
        tipoDescuento: selectedPromo.tipoDescuento,
        valorDescuento: selectedPromo.valorDescuento,
        detalles: detallesConToppings,
        selectedToppings: allToppings,
      },
      quantity,
    );

    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      closeDetail();
      window.dispatchEvent(new CustomEvent("cart-open"));
    }, 600);
  };

  if (loading) {
    return (
      <section className="py-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                <div className="aspect-[3/2] bg-gray-200/70" />
                <div className="p-4 space-y-3">
                  <div className="h-4 w-2/3 bg-gray-200/70 rounded-full" />
                  <div className="h-3 w-full bg-gray-100 rounded-full" />
                  <div className="h-3 w-4/5 bg-gray-100 rounded-full" />
                  <div className="flex gap-1.5 pt-1">
                    <div className="h-5 w-14 bg-gray-100 rounded-full" />
                    <div className="h-5 w-14 bg-gray-100 rounded-full" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const now = new Date();

  const visiblePromos = promos.filter((promo) => {
    const fin = promo.vigenciaFin ? new Date(promo.vigenciaFin) : null;
    return !fin || fin >= now;
  });

  return (
    <>
      <section className="relative py-24 overflow-hidden bg-gradient-to-br from-brand-red/5 via-white to-brand-orange/5">
        <div className="absolute top-20 right-0 w-72 h-72 bg-brand-red/10 rounded-full blur-3xl translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-10 left-0 w-56 h-56 bg-brand-orange/10 rounded-full blur-3xl -translate-x-1/3 pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-brand-red/10 px-4 py-1.5 rounded-full mb-4">
              <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
              </svg>
              <span className="text-[10px] font-black text-brand-red uppercase tracking-widest">Ofertas</span>
            </div>
            <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-black text-black leading-[0.9] tracking-tight">
              Promociones Disponibles
            </h2>
            <div className="w-12 h-1 bg-brand-red rounded-full mx-auto mt-4" />
          </motion.div>

          {visiblePromos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <svg className="w-20 h-20 text-gray-300 mb-5" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <p className="text-xl font-black text-gray-400 uppercase tracking-wide">
                Sin promociones activas
              </p>
              <p className="text-sm text-gray-400 font-semibold mt-2">
                Intenta seleccionar otra sucursal
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePromos.map((promo) => {
                const bandText = promo.tipoDescuento === "Porcentaje"
                  ? `DESCUENTO ${promo.valorDescuento}%`
                  : `DESCUENTO $${promo.valorDescuento}`;

                return (
                  <motion.button
                    key={promo.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    onClick={() => openDetail(promo)}
                    className="group bg-white rounded-2xl overflow-hidden shadow-xl border border-brand-red/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl text-left w-full cursor-pointer relative"
                  >
                    <div className="relative overflow-hidden aspect-[3/2]">
                      {promo.image ? (
                        <img
                          src={transformCloudinaryUrl(promo.image)}
                          srcSet={getSrcSet(promo.image)}
                          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          alt={promo.nombre}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                          width="1200"
                          height="800"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-brand-red/5 to-brand-orange/5 flex items-center justify-center">
                          <svg className="w-16 h-16 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute top-14 -right-14 rotate-45 z-10 bg-gradient-to-r from-brand-red via-brand-dark-red to-brand-red text-white text-xs font-black uppercase tracking-widest px-12 py-2 shadow-lg shadow-brand-red/40 ring-1 ring-white/20">
                        {bandText}
                      </div>
                      <div className="absolute bottom-3 left-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg">
                          Ver detalle
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-black text-sm uppercase text-black leading-tight mb-1">
                        {promo.nombre}
                      </h3>
                      <p className="text-xs text-gray-500 font-semibold leading-relaxed mb-2 line-clamp-2">
                        {promo.descripcion ?? "Sin descripción"}
                      </p>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400 font-bold">
                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        {promo.vigenciaInicio && promo.vigenciaFin
                          ? `${new Date(promo.vigenciaInicio).toLocaleDateString("es-MX", { day: "numeric", month: "short" })} - ${new Date(promo.vigenciaFin).toLocaleDateString("es-MX", { year: "numeric", month: "short", day: "numeric" })}`
                          : "Vigente para siempre"}
                      </div>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <AnimatePresence>
        {selectedPromo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
            onClick={closeDetail}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 30 }}
              transition={{ type: "spring", duration: 0.6 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-gray-200/60 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-72 h-72 bg-brand-red/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-56 h-56 bg-brand-orange/5 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4 pointer-events-none" />

              <div className="relative max-h-[90vh] overflow-y-auto">
                <div className="relative aspect-[4/5] max-h-[45vh] w-full overflow-hidden bg-gray-900">
                  {(() => {
                    const mmList = selectedPromo.multimedia;
                    const hasMm = mmList.length > 0;
                    if (hasMm) {
                      return (
                        <>
                          <motion.img
                            key={carouselIndex}
                            src={transformCloudinaryUrl(mmList[carouselIndex].urlRecurso)}
                            alt={mmList[carouselIndex].altText ?? selectedPromo.nombre}
                            className="w-full h-full object-cover"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.4 }}
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {mmList.length > 1 && (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev === 0 ? mmList.length - 1 : prev - 1)); }}
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev === mmList.length - 1 ? 0 : prev + 1)); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                                  <path stroke-linecap="round" stroke-linejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                                </svg>
                              </button>
                              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                                {mmList.map((_, i) => (
                                  <button
                                    key={i}
                                    onClick={(e) => { e.stopPropagation(); setCarouselIndex(i); }}
                                    className={`w-2 h-2 rounded-full transition-all ${i === carouselIndex ? "bg-white w-5" : "bg-white/50 hover:bg-white/70"}`}
                                  />
                                ))}
                              </div>
                            </>
                          )}
                        </>
                      );
                    }
                    const fallbackImg = selectedPromo.image;
                    if (fallbackImg) {
                      return (
                        <>
                          <img src={transformCloudinaryUrl(fallbackImg)} alt={selectedPromo.nombre} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                        </>
                      );
                    }
                    return (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-24 h-24 text-gray-300" fill="none" viewBox="0 0 24 24" stroke-width={1} stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                        </svg>
                      </div>
                    );
                  })()}
                  <button
                    onClick={closeDetail}
                    className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all shadow-lg"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                <div className="relative px-6 pb-6 -mt-6 z-20">
                  <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 space-y-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-black text-black leading-tight">
                          {selectedPromo.nombre}
                        </h3>
                        <div className="w-10 h-1 bg-brand-red rounded-full mt-3" />
                      </div>
                      <span className="shrink-0 bg-gradient-to-br from-brand-red to-brand-dark-red text-white text-sm font-black px-4 py-2 rounded-xl shadow-lg shadow-brand-red/20">
                        {selectedPromo.tipoDescuento === "Porcentaje"
                          ? `${selectedPromo.valorDescuento}% OFF`
                          : `$${selectedPromo.valorDescuento}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-gray-500 font-semibold">
                      <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {selectedPromo.vigenciaInicio && selectedPromo.vigenciaFin
                        ? `${new Date(selectedPromo.vigenciaInicio).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })} - ${new Date(selectedPromo.vigenciaFin).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })}`
                        : "Vigente para siempre"}
                    </div>

                    {selectedPromo.descripcion && (
                      <p className="text-sm text-gray-600 font-semibold leading-relaxed">
                        {selectedPromo.descripcion}
                      </p>
                    )}

                    {selectedPromo.detalles.length > 0 && (
                      <div className="space-y-3">
                        <div className="w-full h-px bg-gray-100" />
                        <p className="text-[11px] font-black text-black uppercase tracking-wider flex items-center gap-2">
                          <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                          </svg>
                          Incluye
                        </p>
                        <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                          {selectedPromo.detalles.flatMap((d, di) =>
                            Array.from({ length: d.cantidad }, (_, instanceIdx) => {
                              const expandedKey = `${di}-${instanceIdx}`;
                              return (
                                <div key={expandedKey} className="space-y-2">
                                  <div className="flex items-center gap-3">
                                    <span className="w-6 h-6 rounded-full bg-brand-red/10 flex items-center justify-center text-[10px] font-black text-brand-red">{d.cantidad > 1 ? `${instanceIdx + 1}/${d.cantidad}` : d.cantidad}</span>
                                    <div className="flex items-center gap-2">
                                      <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded ${
                                        d.tipo === "producto" ? "bg-blue-100 text-blue-600" : "bg-purple-100 text-purple-600"
                                      }`}>
                                        {d.tipo === "producto" ? "P" : "C"}
                                      </span>
                                      <span className="text-sm font-bold text-gray-700">{d.nombreItem}</span>
                                    </div>
                                  </div>
                                  {d.toppingGroups && d.toppingGroups.length > 0 && (
                                    <div className="ml-9 space-y-2">
                                      {d.toppingGroups.map((g) => {
                                        const gKey = `${di}-${instanceIdx}-${g.idGrupo}`;
                                        const groupSelected = promoToppings[gKey] ?? [];
                                        const atMax = g.maxSeleccionados > 0 && groupSelected.length >= g.maxSeleccionados;
                                        return (
                                          <div key={g.idGrupo}>
                                            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1">
                                              {g.nombre}
                                              {g.maxSeleccionados > 0 && (
                                                <span className={`ml-1 text-[9px] font-semibold px-1.5 py-0.5 rounded-full ${atMax ? 'bg-brand-red/10 text-brand-red' : 'bg-gray-100 text-gray-500'}`}>
                                                  {groupSelected.length}/{g.maxSeleccionados}
                                                </span>
                                              )}
                                            </p>
                                            <div className="flex flex-wrap gap-1.5">
                                              {g.toppings.map((t) => {
                                                const selected = groupSelected.some((st) => st.idTopping === t.idTopping);
                                                const disabled = !selected && atMax;
                                                return (
                                                  <button
                                                    key={t.idTopping}
                                                    type="button"
                                                    disabled={disabled}
                                                    onClick={() =>
                                                      d.idProducto != null &&
                                                      togglePromoTopping(gKey, t)
                                                    }
                                                    className={`text-[10px] font-bold px-2 py-1 rounded-lg border transition-colors ${
                                                      selected
                                                        ? "bg-brand-red text-white border-brand-red"
                                                        : disabled
                                                          ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed"
                                                          : "bg-white text-gray-600 border-gray-200 hover:border-brand-red/50"
                                                    }`}
                                                  >
                                                    {t.nombre}
                                                    {Number(t.precioExtra) > 0 && ` +$${Number(t.precioExtra).toFixed(2)}`}
                                                  </button>
                                                );
                                              })}
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  )}
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>
                    )}

                    <div className="w-full h-px bg-gray-100" />

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <p className="text-[11px] font-black text-black uppercase tracking-wider">Cantidad</p>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                            className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 font-black text-sm hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={3} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14" />
                            </svg>
                          </button>
                          <span className="w-10 text-center text-sm font-black text-black">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(quantity + 1)}
                            className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 font-black text-sm hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke-width={3} stroke="currentColor">
                              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Subtotal</p>
                        <p className="text-lg font-black text-brand-red">
                          ${(() => {
                            const toppingExtra = Object.values(promoToppings).flat().reduce((sum, t) => sum + (t.precioExtra || 0), 0);
                            return ((selectedPromo.precioCalculado + toppingExtra) * quantity).toFixed(2);
                          })()}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={handleAddToCart}
                      disabled={addedFeedback}
                      className={`w-full py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-lg ${
                        addedFeedback
                          ? "bg-green-500 text-white shadow-green-500/30"
                          : "bg-brand-red text-white hover:bg-red-700 shadow-brand-red/20"
                      }`}
                    >
                      {addedFeedback ? (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2.5} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                          Agregado
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke-width={2} stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
                          </svg>
                          Agregar al Carrito
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}