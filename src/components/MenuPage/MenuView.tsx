import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { addToCart } from "../../lib/cart";
import { transformCloudinaryUrl, getSrcSet } from "../../lib/cloudinary";

type MultimediaItem = {
  urlRecurso: string;
  altText: string | null;
};

type MenuItemType = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  multimedia: MultimediaItem[];
};

type Category = {
  name: string;
  items: MenuItemType[];
};

type ComboDetalleConToppings = {
  nombreProducto: string;
  cantidad: number;
  idProducto: number;
  toppingGroups?: ToppingGroup[];
};

type ComboMenuItem = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  image: string | null;
  multimedia: MultimediaItem[];
  detalles: ComboDetalleConToppings[];
};

type Topping = {
  idTopping: number;
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  precioExtra: string;
  vigenciaHasta: string | null;
};

type ToppingGroup = {
  idGrupo: number;
  nombre: string;
  descripcion: string | null;
  maxSeleccionados: number;
  toppings: Topping[];
};

type ProductDetail = {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: string;
  imagen: string | null;
  multimedia: { urlRecurso: string; altText: string | null }[];
  toppingGroups: ToppingGroup[];
};

const categoryGradients: Record<string, string> = {
  BIRRIA: "from-brand-red/10 to-brand-orange/10",
  TACOS: "from-brand-orange/10 to-yellow-100",
  TORTAS: "from-yellow-100 to-brand-red/5",
};

const defaultGradient = "from-gray-100 to-gray-50";

export default function MenuView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [combos, setCombos] = useState<ComboMenuItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<MenuItemType | null>(null);
  const [selectedCombo, setSelectedCombo] = useState<ComboMenuItem | null>(null);
  const [productDetail, setProductDetail] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedToppings, setSelectedToppings] = useState<Record<number, { idTopping: number; nombre: string; precioExtra: number }[]>>({});
  const [comboToppings, setComboToppings] = useState<Record<string, { idTopping: number; nombre: string; precioExtra: number }[]>>({});
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const [menuRes, combosRes] = await Promise.all([
          fetch("/api/menu"),
          fetch("/api/menu/combos"),
        ]);
        const menuJson = await menuRes.json();
        const combosJson = await combosRes.json();
        if (menuJson.success) setCategories(menuJson.data);
        if (combosJson.success) setCombos(combosJson.data);
      } catch {
        console.error("Error al cargar el menú");
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  const openDetail = async (item: MenuItemType) => {
    setSelectedItem(item);
    setDetailLoading(true);
    setQuantity(1);
    setCarouselIndex(0);
    setSelectedToppings({});
    setProductDetail(null);

    try {
      const res = await fetch(`/api/menu/products/${item.id}`);
      const json = await res.json();
      if (json.success) setProductDetail(json.data);
    } catch {
      console.error("Error al cargar detalle del producto");
    } finally {
      setDetailLoading(false);
    }
  };

  const openComboDetail = (combo: ComboMenuItem) => {
    setSelectedCombo(combo);
    setSelectedItem(null);
    setQuantity(1);
    setCarouselIndex(0);
    setProductDetail(null);
    setComboToppings({});
  };

  const closeDetail = () => {
    setSelectedItem(null);
    setSelectedCombo(null);
    setProductDetail(null);
  };

  const toggleTopping = (grupoId: number, topping: Topping) => {
    setSelectedToppings((prev) => {
      const current = prev[grupoId] ?? [];
      const group = productDetail?.toppingGroups.find((g) => g.idGrupo === grupoId);
      const isSelected = current.some((t) => t.idTopping === topping.idTopping);

      if (isSelected) {
        return { ...prev, [grupoId]: current.filter((t) => t.idTopping !== topping.idTopping) };
      }

      const max = group?.maxSeleccionados ?? 99;
      if (current.length >= max) {
        return prev;
      }

      return {
        ...prev,
        [grupoId]: [...current, { idTopping: topping.idTopping, nombre: topping.nombre, precioExtra: parseFloat(topping.precioExtra) || 0 }],
      };
    });
  };

  const toggleComboTopping = (key: string, topping: Topping) => {
    setComboToppings((prev) => {
      const current = prev[key] ?? [];
      const isSelected = current.some((t) => t.idTopping === topping.idTopping);
      if (isSelected) {
        const next = { ...prev };
        next[key] = current.filter((t) => t.idTopping !== topping.idTopping);
        if (next[key].length === 0) delete next[key];
        return next;
      }
      return { ...prev, [key]: [...current, { idTopping: topping.idTopping, nombre: topping.nombre, precioExtra: parseFloat(topping.precioExtra) || 0 }] };
    });
  };

  const handleAddToCart = () => {
    if (!productDetail && !selectedCombo) return;

    if (selectedCombo) {
      const comboAllToppings = Object.values(comboToppings).flat().filter(Boolean);
      addToCart(
        {
          id: selectedCombo.id,
          name: selectedCombo.name,
          price: parseFloat(selectedCombo.price) || 0,
          image: selectedCombo.image ?? "",
          isCombo: true,
          detalles: selectedCombo.detalles,
          selectedToppings: comboAllToppings,
        },
        quantity,
      );
    } else if (productDetail) {
      const allToppings = Object.values(selectedToppings).flat();
      addToCart(
        {
          id: productDetail.id,
          name: productDetail.nombre,
          price: parseFloat(productDetail.precio) || 0,
          image: productDetail.imagen ?? "",
          selectedToppings: allToppings,
        },
        quantity,
      );
    }

    setAddedFeedback(true);
    setTimeout(() => {
      setAddedFeedback(false);
      closeDetail();
      window.dispatchEvent(new CustomEvent("cart-open"));
    }, 600);
  };

  const isCombo = !!selectedCombo;

  const toppingExtraTotal = Object.values(selectedToppings).flat().reduce((sum, t) => sum + t.precioExtra, 0);
  const basePrice = parseFloat(productDetail?.precio ?? "0") || 0;
  const itemTotal = (basePrice + toppingExtraTotal) * quantity;

  if (loading) {
    return (
      <section className="py-24 bg-white">
        <div className="flex items-center justify-center">
          <div className="inline-flex items-center gap-2 text-sm font-semibold text-gray-400">
            <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Cargando menú...
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      {categories.map((category, catIndex) => {
        const isEven = catIndex % 2 === 0;
        const gradient = categoryGradients[category.name] ?? defaultGradient;

        return (
          <section
            key={category.name}
            className={`relative py-24 overflow-hidden ${isEven ? "bg-white" : "bg-[#f1f1f1]"}`}
          >
            <div className={`absolute ${isEven ? "top-20 left-0 bg-brand-red/5" : "top-20 right-0 bg-brand-red/5"} w-40 h-40 rounded-full -translate-x-1/2`} />
            <div className={`absolute ${isEven ? "bottom-10 right-0 bg-brand-red/5" : "bottom-10 left-0 bg-brand-red/5"} w-56 h-56 rounded-full translate-x-1/3`} />

            <div className="relative z-10 max-w-6xl mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                className="text-center mb-12"
              >
                <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-black text-black leading-[0.9] tracking-tight">
                  {category.name}
                </h2>
                <div className="w-12 h-1 bg-brand-red rounded-full mx-auto mt-4" />
              </motion.div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {category.items.map((item) => (
                  <motion.button
                    key={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-40px" }}
                    onClick={() => openDetail(item)}
                    className="group bg-white rounded-2xl overflow-hidden shadow-xl border border-gray-200/60 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl text-left w-full cursor-pointer"
                  >
                    <div className="relative overflow-hidden h-44">
                      {item.image ? (
                        <img
                          src={transformCloudinaryUrl(item.image)}
                          srcSet={getSrcSet(item.image)}
                          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                          alt={item.name}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                          loading="lazy"
                          width="800"
                          height="600"
                        />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                          <svg className="w-16 h-16 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                          </svg>
                        </div>
                      )}
                      <div className="absolute top-3 right-3 z-20">
                        <span className="bg-brand-red text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg shadow-brand-red/25">
                          ${item.price}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg">
                          Ver detalle
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-black text-sm uppercase text-black leading-tight mb-1">
                        {item.name}
                      </h3>
                      <p className="text-xs text-gray-500 font-semibold leading-relaxed">
                        {item.description ?? "Sin descripción"}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </div>
          </section>
        );
      })}

      {combos.length > 0 && (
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
                <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z" />
                </svg>
                <span className="text-[10px] font-black text-brand-red uppercase tracking-widest">Oferta</span>
              </div>
              <h2 className="text-[clamp(1.8rem,4vw,3rem)] font-black text-black leading-[0.9] tracking-tight">
                Combos
              </h2>
              <div className="w-12 h-1 bg-brand-red rounded-full mx-auto mt-4" />
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {combos.map((combo) => (
                <motion.button
                  key={combo.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  onClick={() => openComboDetail(combo)}
                  className="group bg-white rounded-2xl overflow-hidden shadow-xl border border-brand-red/10 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl text-left w-full cursor-pointer relative"
                >
                  <div className="absolute top-3 left-3 z-20">
                    <span className="bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-lg flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z" />
                      </svg>
                      Combo
                    </span>
                  </div>
                  <div className="relative overflow-hidden h-44">
                    {combo.image ? (
                      <img
                        src={transformCloudinaryUrl(combo.image)}
                        srcSet={getSrcSet(combo.image)}
                        sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        alt={combo.name}
                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                        loading="lazy"
                        width="800"
                        height="600"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-brand-red/5 to-brand-orange/5 flex items-center justify-center">
                        <svg className="w-16 h-16 text-gray-300 group-hover:scale-110 transition-transform duration-500" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H5.25a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h17.25" />
                        </svg>
                      </div>
                    )}
                    <div className="absolute top-3 right-3 z-20">
                      <span className="bg-gradient-to-r from-brand-red to-brand-dark-red text-white text-xs font-black px-3 py-1.5 rounded-full shadow-lg shadow-brand-red/25">
                        ${combo.price}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <span className="bg-white/90 backdrop-blur-sm text-black text-[10px] font-black uppercase tracking-wider px-3 py-1.5 rounded-full shadow-lg">
                        Ver detalle
                      </span>
                    </div>
                  </div>

                  <div className="p-4">
                    <h3 className="font-black text-sm uppercase text-black leading-tight mb-1">
                      {combo.name}
                    </h3>
                    <p className="text-xs text-gray-500 font-semibold leading-relaxed mb-2">
                      {combo.description ?? "Sin descripción"}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {combo.detalles.map((d, i) => (
                        <span key={i} className="text-[9px] font-bold bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {d.cantidad}x {d.nombreProducto}
                        </span>
                      ))}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      <AnimatePresence>
        {(selectedItem || selectedCombo) && (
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
                {/* Image carousel */}
                <div className="relative h-64 sm:h-72 overflow-hidden bg-gray-50">
                  {(() => {
                    const mmList = isCombo ? selectedCombo?.multimedia : (detailLoading ? [] : productDetail?.multimedia ?? []);
                    const hasMm = mmList.length > 0;
                    if (detailLoading) {
                      return (
                        <div className="w-full h-full flex items-center justify-center">
                          <svg className="animate-spin w-8 h-8 text-gray-300" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                        </div>
                      );
                    }
                    if (hasMm) {
                      return (
                        <>
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={carouselIndex}
                              src={transformCloudinaryUrl(mmList[carouselIndex].urlRecurso)}
                              alt={mmList[carouselIndex].altText ?? (isCombo ? selectedCombo?.name : productDetail?.nombre)}
                              className="w-full h-full object-cover absolute"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.3 }}
                            />
                          </AnimatePresence>
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                          {mmList.length > 1 && (
                            <>
                              <button
                                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev === 0 ? mmList.length - 1 : prev - 1)); }}
                                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                                </svg>
                              </button>
                              <button
                                onClick={(e) => { e.stopPropagation(); setCarouselIndex((prev) => (prev === mmList.length - 1 ? 0 : prev + 1)); }}
                                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm flex items-center justify-center text-gray-700 hover:bg-white transition-all shadow-lg z-10"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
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
                    const fallbackImg = isCombo ? selectedCombo?.image : selectedItem?.image;
                    const fallbackName = isCombo ? selectedCombo?.name : selectedItem?.name ?? "";
                    if (fallbackImg) {
                      return (
                        <>
                          <img src={transformCloudinaryUrl(fallbackImg)} alt={fallbackName} className="w-full h-full object-cover" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                        </>
                      );
                    }
                    return (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-24 h-24 text-gray-300" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.41a2.25 2.25 0 013.182 0l2.909 2.91m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
                        </svg>
                      </div>
                    );
                  })()}
                  <button
                    onClick={closeDetail}
                    className="absolute top-4 left-4 z-20 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all shadow-lg"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div className="relative px-6 pb-6 -mt-6 z-20">
                  <div className="bg-white rounded-2xl shadow-xl border border-gray-200/60 p-5 space-y-5">
                    {/* Header */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-xl font-black text-black leading-tight">
                          {isCombo ? selectedCombo?.name : selectedItem?.name}
                        </h3>
                        <div className="w-10 h-1 bg-brand-red rounded-full mt-3" />
                      </div>
                      <span className="shrink-0 bg-gradient-to-br from-brand-red to-brand-dark-red text-white text-lg font-black px-5 py-2 rounded-xl shadow-lg shadow-brand-red/20">
                        ${isCombo ? selectedCombo?.price : selectedItem?.price}
                      </span>
                    </div>

                    {(isCombo ? selectedCombo?.description : selectedItem?.description) && (
                      <p className="text-sm text-gray-600 font-semibold leading-relaxed">
                        {isCombo ? selectedCombo?.description : selectedItem?.description}
                      </p>
                    )}

                    {/* Combos: show products included */}
                    {isCombo && selectedCombo?.detalles.length > 0 && (
                      <div className="space-y-3">
                        <div className="w-full h-px bg-gray-100" />
                        <p className="text-[11px] font-black text-black uppercase tracking-wider flex items-center gap-2">
                          <svg className="w-4 h-4 text-brand-red" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
                          </svg>
                          Incluye
                        </p>
                        <div className="bg-gray-50 rounded-xl p-4 space-y-3">
                          {selectedCombo?.detalles.map((d, i) => (
                            <div key={i} className="space-y-2">
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-brand-red/10 flex items-center justify-center text-[10px] font-black text-brand-red">{d.cantidad}</span>
                                <span className="text-sm font-bold text-gray-700">{d.nombreProducto}</span>
                              </div>
                              {d.toppingGroups && d.toppingGroups.length > 0 && (
                                <div className="ml-9 space-y-2">
                                  {d.toppingGroups.map((g) => {
                                    const gKey = `combo-${i}-${g.idGrupo}`;
                                    const groupSelected = comboToppings[gKey] ?? [];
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
                                                onClick={() => toggleComboTopping(gKey, t)}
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
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Toppings (only for products) */}
                    {!isCombo && detailLoading ? (
                      <div className="flex items-center justify-center py-6">
                        <svg className="animate-spin w-5 h-5 text-gray-300" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                      </div>
                    ) : !isCombo && productDetail && productDetail.toppingGroups.length > 0 ? (
                      <div className="space-y-4">
                        <div className="w-full h-px bg-gray-100" />
                        <p className="text-[11px] font-black text-black uppercase tracking-wider">
                          Personaliza tu orden
                        </p>
                        {productDetail.toppingGroups.map((group) => (
                          <div key={group.idGrupo}>
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-xs font-bold text-gray-700 uppercase tracking-wide">
                                {group.nombre}
                              </p>
                              {group.maxSeleccionados > 0 && (() => {
                                const count = (selectedToppings[group.idGrupo] ?? []).length;
                                return (
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${count >= group.maxSeleccionados ? 'bg-brand-red/10 text-brand-red' : 'bg-gray-100 text-gray-500'}`}>
                                    {count}/{group.maxSeleccionados}
                                  </span>
                                );
                              })()}
                            </div>
                            {group.descripcion && (
                              <p className="text-[10px] text-gray-400 font-semibold mb-2 -mt-1">{group.descripcion}</p>
                            )}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                              {group.toppings.map((topping) => {
                                const groupSelected = selectedToppings[group.idGrupo] ?? [];
                                const isSelected = groupSelected.some((t) => t.idTopping === topping.idTopping);
                                const atMax = group.maxSeleccionados > 0 && groupSelected.length >= group.maxSeleccionados && !isSelected;
                                return (
                                  <button
                                    key={topping.idTopping}
                                    type="button"
                                    onClick={() => toggleTopping(group.idGrupo, topping)}
                                    disabled={atMax}
                                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold border-2 transition-all ${
                                      isSelected
                                        ? "bg-brand-red/5 border-brand-red text-brand-red"
                                        : atMax
                                          ? "bg-gray-50 border-gray-100 text-gray-300 cursor-not-allowed"
                                          : "bg-gray-50 border-gray-100 text-gray-500 hover:border-gray-200 hover:bg-gray-100/50"
                                    }`}
                                  >
                                    <span className="flex items-center gap-2">
                                      {isSelected && (
                                        <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                                        </svg>
                                      )}
                                      {topping.nombre}
                                    </span>
                                    {parseFloat(topping.precioExtra) > 0 && (
                                      <span className="text-[10px] ml-2 opacity-70">
                                        +${parseFloat(topping.precioExtra).toFixed(0)}
                                      </span>
                                    )}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : !isCombo && !detailLoading && (
                      <div className="w-full h-px bg-gray-100" />
                    )}

                    {/* Quantity + Total + Add to Cart */}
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
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14" />
                            </svg>
                          </button>
                          <span className="w-10 text-center text-sm font-black text-black">{quantity}</span>
                          <button
                            type="button"
                            onClick={() => setQuantity(quantity + 1)}
                            className="w-8 h-8 rounded-lg bg-gray-100 text-gray-600 font-black text-sm hover:bg-gray-200 transition-colors flex items-center justify-center"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                          </button>
                        </div>
                      </div>

                      <div className="text-right">
                        {!isCombo && toppingExtraTotal > 0 && (
                          <p className="text-[10px] text-gray-400 font-semibold">
                            ${basePrice.toFixed(2)} + ${toppingExtraTotal.toFixed(2)} toppings
                          </p>
                        )}
                        <p className="text-lg font-black text-brand-red">
                          ${itemTotal.toFixed(2)}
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
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                          </svg>
                          Agregado
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-2">
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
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
