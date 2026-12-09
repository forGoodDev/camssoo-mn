"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ExternalLink,
  Globe,
  MapPin,
  Minus,
  Moon,
  Mountain,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sun,
  X,
} from "lucide-react";
import {
  catalog,
  categoryName,
  effectivePrice,
  featuredProducts,
  formatMnt,
  productUrl,
  type Product,
} from "@/lib/catalog";
import { STORE } from "@/lib/store";

interface CartItem {
  product: Product;
  qty: number;
}

const SEASON_FILTERS = [
  { key: "all", label: "Бүгд" },
  { key: "дөрвөн улирал", label: "Дөрвөн улирал" },
  { key: "өвөл", label: "Өвлийн" },
  { key: "хавар", label: "Хавар / Намар" },
  { key: "аялал", label: "Явган аялал" },
] as const;

export default function Storefront() {
  const [theme, setTheme] = useState<"day" | "night">("day");
  const [heroIdx, setHeroIdx] = useState(0);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [selectedCat, setSelectedCat] = useState<number | "all">("all");
  const [seasonKey, setSeasonKey] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");
  const [visibleCount, setVisibleCount] = useState(24);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr === "day" || attr === "night") setTheme(attr);
      try {
        const raw = localStorage.getItem("camssoo-cart");
        if (raw) {
          const parsed = JSON.parse(raw) as { id: number; qty: number }[];
          const restored = parsed
            .map((item) => {
              const product = catalog.products.find((p) => p.id === item.id);
              return product ? { product, qty: Math.max(1, item.qty) } : null;
            })
            .filter((x): x is CartItem => Boolean(x));
          setCart(restored);
        }
      } catch {
        // ignore
      }
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "camssoo-cart",
        JSON.stringify(cart.map((c) => ({ id: c.product.id, qty: c.qty })))
      );
    } catch {
      // ignore
    }
  }, [cart]);

  const toggleTheme = () => {
    const next = theme === "day" ? "night" : "day";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem("camssoo-theme", next);
    } catch {
      // ignore
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });
    showToast(`«${product.name}» сагсанд нэмэгдлээ`);
  };

  const updateQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.product.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const openModal = (product: Product) => {
    setActiveProduct(product);
    setActiveImgIdx(0);
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = catalog.products.filter((p) => {
      if (selectedCat !== "all" && !p.categories.includes(selectedCat)) return false;
      const hay = `${p.name} ${p.shortDescription} ${p.sku}`.toLowerCase();
      if (seasonKey !== "all" && !hay.includes(seasonKey)) return false;
      if (q && !hay.includes(q)) return false;
      return true;
    });

    if (sortBy === "price-asc") {
      return [...list].sort((a, b) => effectivePrice(a) - effectivePrice(b));
    }
    if (sortBy === "price-desc") {
      return [...list].sort((a, b) => effectivePrice(b) - effectivePrice(a));
    }
    return list;
  }, [selectedCat, seasonKey, search, sortBy]);

  const totalItems = cart.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cart.reduce((sum, i) => sum + effectivePrice(i.product) * i.qty, 0);

  const lookbook = featuredProducts.slice(0, 4);
  const heroBoot = lookbook[heroIdx] ?? catalog.products[0];

  const handleBootMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 14 });
  };

  return (
    <div style={{ minHeight: "100vh" }}>
      {/* Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          backdropFilter: "blur(16px)",
          background: "var(--glass)",
          color: "#f4f1ea",
          borderBottom: "1px solid rgba(244, 241, 234, 0.12)",
        }}
      >
        <div
          style={{
            maxWidth: 1280,
            margin: "0 auto",
            padding: "0.75rem 1.1rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "0.75rem",
          }}
        >
          <a href="#top" style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
            <img
              src={STORE.logo}
              alt={STORE.name}
              width={38}
              height={38}
              style={{
                borderRadius: "10px",
                objectFit: "cover",
                border: "1px solid rgba(244, 241, 234, 0.25)",
              }}
            />
            <div>
              <div style={{ fontWeight: 700, letterSpacing: "0.1em", fontSize: "0.98rem" }}>
                {STORE.shortName}
              </div>
              <div style={{ fontSize: "0.7rem", color: "#b6c2bb" }}>
                Mongolia · Official Distributor
              </div>
            </div>
          </a>

          <nav aria-label="Үндсэн цэс" className="desktop-nav" style={{ fontSize: "0.88rem", fontWeight: 500 }}>
            <a href="#catalog">Загварууд ({catalog.products.length})</a>
            <a href="#specs">Давуу тал</a>
            <a href="#showroom">Шоурүүм</a>
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "day" ? "Шөнийн горим" : "Өдрийн горим"}
              style={{
                padding: "0.48rem 0.7rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.35rem",
                fontSize: "0.8rem",
                background: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.18)",
                color: "#f4f1ea",
                cursor: "pointer",
              }}
            >
              {theme === "day" ? <Moon size={15} /> : <Sun size={15} />}
              <span>{theme === "day" ? "Шөнө" : "Өдөр"}</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="btn-primary"
              style={{
                padding: "0.5rem 0.9rem",
                borderRadius: "999px",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.45rem",
                fontSize: "0.84rem",
                fontWeight: 600,
              }}
            >
              <ShoppingBag size={15} />
              <span>Сагс</span>
              {totalItems > 0 && (
                <span
                  style={{
                    background: "rgba(255,255,255,0.22)",
                    padding: "0.05rem 0.44rem",
                    borderRadius: "999px",
                    fontSize: "0.76rem",
                  }}
                >
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="top">
        {/* Clean Editorial Split Hero — No gimmicky 3D widgets */}
        <section className="editorial-hero">
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "2.8rem 1.15rem 3.2rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
              gap: "2.2rem",
              alignItems: "center",
            }}
          >
            <div>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "0.45rem",
                  fontSize: "0.78rem",
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  color: "#f08a65",
                  textTransform: "uppercase",
                  marginBottom: "0.9rem",
                }}
              >
                <Mountain size={15} />
                <span>Албан ёсны дистрибьютер · Монгол</span>
              </div>

              <h1
                style={{
                  fontSize: "clamp(2.1rem, 4.6vw, 3.6rem)",
                  lineHeight: 1.08,
                  letterSpacing: "-0.025em",
                  margin: "0 0 1rem",
                  fontWeight: 700,
                }}
              >
                Уул, аялал ба хотын{" "}
                <span style={{ color: "#eb653b" }}>дөрвөн улирлын</span> гутал
              </h1>

              <p
                style={{
                  fontSize: "0.98rem",
                  lineHeight: 1.65,
                  color: "#c4cfc8",
                  maxWidth: 500,
                  margin: "0 0 1.6rem",
                }}
              >
                Ус цасны хамгаалалттай, халтирдаггүй ултай, хөлд ирэх ачааллыг багасгах{" "}
                <strong style={{ color: "#fff" }}>Camssoo</strong> брэндийн{" "}
                <strong style={{ color: "#fff" }}>{catalog.products.length} загвар</strong>.
                Эрэгтэй болон эмэгтэй загварууд бэлэн худалдаалагдаж байна.
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.8rem" }}>
                <a
                  href="#catalog"
                  className="btn-primary"
                  style={{
                    padding: "0.85rem 1.5rem",
                    borderRadius: "10px",
                    fontWeight: 600,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    fontSize: "0.92rem",
                  }}
                >
                  <span>Бүх загвар үзэх</span>
                  <ArrowRight size={16} />
                </a>
                {catalog.categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      setSelectedCat(cat.id);
                      setVisibleCount(24);
                      document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    style={{
                      padding: "0.85rem 1.2rem",
                      borderRadius: "10px",
                      fontWeight: 600,
                      fontSize: "0.88rem",
                      background: "rgba(255, 255, 255, 0.08)",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                      color: "#f4f1ea",
                      cursor: "pointer",
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1.2rem",
                  fontSize: "0.82rem",
                  color: "#b6c2bb",
                  borderTop: "1px solid rgba(244, 241, 234, 0.14)",
                  paddingTop: "1rem",
                }}
              >
                <span>✓ Ус, цасны хамгаалалт</span>
                <span>✓ Халтирдаггүй бат бөх ул</span>
                <span>✓ Central Mall хажууд шоурүүм</span>
              </div>
            </div>

            {/* Sleek 3D Levitating Boot Pedestal — Full Uncropped Shoe */}
            {heroBoot && (
              <div
                className="boot-stage-wrap"
                onMouseMove={handleBootMove}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
              >
                <div
                  className="boot-stage"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                    background: "rgba(21, 27, 38, 0.85)",
                    border: "1px solid rgba(255, 255, 255, 0.14)",
                    borderRadius: "24px",
                    padding: "1.4rem",
                    boxShadow: "0 28px 64px -20px rgba(0, 0, 0, 0.72)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <span
                      style={{
                        background: "rgba(240, 75, 58, 0.18)",
                        border: "1px solid rgba(240, 75, 58, 0.45)",
                        color: "#ff8c7e",
                        padding: "0.28rem 0.75rem",
                        borderRadius: "999px",
                        fontSize: "0.75rem",
                        fontWeight: 700,
                      }}
                    >
                      3D SHOWCASE · FULL VIEW
                    </span>
                    <span style={{ fontSize: "0.78rem", color: "#9aa6ba" }}>
                      {heroBoot.sku ? `#${heroBoot.sku}` : "Camssoo"}
                    </span>
                  </div>

                  {/* Full uncropped levitating boot */}
                  <div
                    onClick={() => openModal(heroBoot)}
                    style={{
                      aspectRatio: "16 / 11",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0.75rem",
                      cursor: "pointer",
                    }}
                  >
                    {heroBoot.images[0] && (
                      <img
                        src={heroBoot.images[0]}
                        alt={heroBoot.name}
                        className="boot-levitate"
                        style={{
                          maxWidth: "100%",
                          maxHeight: "100%",
                          width: "auto",
                          height: "auto",
                          objectFit: "contain",
                          filter: "drop-shadow(0 22px 24px rgba(0, 0, 0, 0.55))",
                        }}
                      />
                    )}
                  </div>
                  <div className="boot-shadow" aria-hidden="true" />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-end",
                      gap: "0.75rem",
                      marginTop: "1rem",
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "1.05rem" }}>{heroBoot.name}</div>
                      <div style={{ fontWeight: 700, fontSize: "1.2rem", color: "#ff6757", marginTop: 2 }}>
                        {formatMnt(effectivePrice(heroBoot))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(heroBoot)}
                      className="btn-primary"
                      style={{
                        padding: "0.6rem 1.1rem",
                        borderRadius: "999px",
                        fontSize: "0.84rem",
                        fontWeight: 600,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.35rem",
                      }}
                    >
                      <Plus size={15} />
                      <span>Сагсанд</span>
                    </button>
                  </div>

                  {/* 4 Full-Shoe Thumbnail Switchers */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                      gap: "0.55rem",
                      marginTop: "1rem",
                    }}
                  >
                    {lookbook.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setHeroIdx(idx)}
                        aria-label={`Загвар ${idx + 1}: ${item.name}`}
                        style={{
                          aspectRatio: "4 / 3",
                          borderRadius: "10px",
                          padding: "0.25rem",
                          background: "rgba(255, 255, 255, 0.06)",
                          border: `2px solid ${idx === heroIdx ? "#f04b3a" : "rgba(255, 255, 255, 0.12)"}`,
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {item.images[0] && (
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Animated Marquee Strip */}
        <div
          style={{
            borderBottom: "1px solid var(--border)",
            background: "var(--surface)",
            padding: "0.75rem 0",
            overflow: "hidden",
          }}
        >
          <div className="marquee-track">
            {[0, 1].map((dup) => (
              <div
                key={dup}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "2.5rem",
                  fontSize: "0.86rem",
                  fontWeight: 600,
                  color: "var(--ink-muted)",
                  whiteSpace: "nowrap",
                }}
              >
                <span>✦ CAMSSOO АЛБАН ЁСНЫ ДИСТРИБЬЮТЕР</span>
                <span>✦ УС, ЦАСНЫ ХАМГААЛАЛТ</span>
                <span>✦ ХАЛТИРДАГГҮЙ БАТ БӨХ УЛ</span>
                <span>✦ {catalog.products.length} БЭЛЭН ЗАГВАР</span>
                <span>✦ CENTRAL MALL ХАЖУУД ШОУРҮҮМ</span>
              </div>
            ))}
          </div>
        </div>

        {/* Brand Specs Strip */}
        <section
          id="specs"
          style={{
            background: "var(--bg-elevated)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <div
            style={{
              maxWidth: 1280,
              margin: "0 auto",
              padding: "1.6rem 1.15rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1rem",
            }}
          >
            {[
              { title: "Албан ёсны дистрибьютер", desc: "Camssoo брэндийн Монгол дахь цорын ганц албан ёсны төлөөлөгч." },
              { title: "Дөрвөн улирлын шийдэл", desc: "Өвөл, хавар, намар, явган аялал болон өдөр тутмын 85 загвар." },
              { title: "Шоурүүм дээр өмсөж үзэх", desc: "Зүүн 4 зам, Central Mall зүүн талд 49Б байр." },
            ].map((spec) => (
              <div
                key={spec.title}
                style={{
                  display: "flex",
                  gap: "0.7rem",
                  alignItems: "flex-start",
                }}
              >
                <ShieldCheck size={20} color="var(--accent)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "0.92rem" }}>{spec.title}</div>
                  <div style={{ fontSize: "0.82rem", color: "var(--ink-muted)", marginTop: 2 }}>
                    {spec.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Full Interactive Catalog */}
        <section
          id="catalog"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "2.8rem 1.15rem" }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-end",
              flexWrap: "wrap",
              gap: "1rem",
              marginBottom: "1.2rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--accent)", fontWeight: 700, letterSpacing: "0.06em" }}>
                КАТАЛОГ
              </div>
              <h2 style={{ margin: "0.2rem 0 0", fontSize: "clamp(1.5rem, 2.5vw, 2.1rem)" }}>
                Camssoo Загварууд ({filteredProducts.length})
              </h2>
            </div>

            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {SEASON_FILTERS.map((sf) => (
                <button
                  key={sf.key}
                  type="button"
                  onClick={() => {
                    setSeasonKey(sf.key);
                    setVisibleCount(24);
                  }}
                  className={seasonKey === sf.key ? "btn-primary" : "btn-ghost"}
                  style={{
                    padding: "0.45rem 0.9rem",
                    borderRadius: "999px",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                  }}
                >
                  {sf.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "14px",
              padding: "0.85rem",
              marginBottom: "1.4rem",
              display: "flex",
              flexWrap: "wrap",
              gap: "0.7rem",
              alignItems: "center",
            }}
          >
            <div
              style={{
                flex: "1 1 240px",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.55rem 0.8rem",
              }}
            >
              <Search size={16} color="var(--ink-muted)" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setVisibleCount(24);
                }}
                placeholder="Загвар, код, улирал хайх..."
                style={{
                  border: "none",
                  background: "transparent",
                  outline: "none",
                  width: "100%",
                  fontSize: "0.9rem",
                }}
              />
            </div>

            <select
              aria-label="Ангилал"
              value={selectedCat}
              onChange={(e) => {
                const v = e.target.value;
                setSelectedCat(v === "all" ? "all" : Number(v));
                setVisibleCount(24);
              }}
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.58rem 0.85rem",
                fontSize: "0.86rem",
              }}
            >
              <option value="all">Бүх ангилал</option>
              {catalog.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Эрэмбэлэх"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "featured" | "price-asc" | "price-desc")}
              style={{
                background: "var(--bg-elevated)",
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "0.58rem 0.85rem",
                fontSize: "0.86rem",
              }}
            >
              <option value="featured">Онцлох дараалал</option>
              <option value="price-asc">Үнэ: Бага → Их</option>
              <option value="price-desc">Үнэ: Их → Бага</option>
            </select>
          </div>

          {/* Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))",
              gap: "1rem",
            }}
          >
            {filteredProducts.slice(0, visibleCount).map((p) => (
              <article
                key={p.id}
                className="product-card"
                style={{
                  background: "var(--surface)",
                  border: "1px solid var(--border)",
                  borderRadius: "16px",
                  padding: "0.85rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.65rem",
                }}
              >
                <div
                  onClick={() => openModal(p)}
                  style={{
                    aspectRatio: "4 / 3",
                    background: "var(--bg-elevated)",
                    borderRadius: "12px",
                    overflow: "hidden",
                    cursor: "pointer",
                    padding: "0.6rem",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      loading="lazy"
                      style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                    />
                  ) : (
                    <div style={{ width: "100%", height: "100%", display: "grid", placeItems: "center", color: "var(--ink-muted)", fontSize: "0.8rem" }}>
                      Зураггүй
                    </div>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  {p.sku && (
                    <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginBottom: 2 }}>
                      Код: {p.sku}
                    </div>
                  )}
                  <h3
                    onClick={() => openModal(p)}
                    style={{ margin: "0 0 0.35rem", fontSize: "0.94rem", lineHeight: 1.35, cursor: "pointer" }}
                  >
                    {p.name}
                  </h3>
                  <div style={{ fontWeight: 700, color: "var(--accent)", fontSize: "1rem" }}>
                    {formatMnt(effectivePrice(p))}
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.45rem" }}>
                  <button
                    type="button"
                    onClick={() => addToCart(p)}
                    className="btn-primary"
                    style={{
                      flex: 1,
                      padding: "0.55rem",
                      borderRadius: "9px",
                      fontSize: "0.82rem",
                      fontWeight: 600,
                    }}
                  >
                    Сагсанд
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal(p)}
                    className="btn-ghost"
                    style={{
                      padding: "0.55rem 0.75rem",
                      borderRadius: "9px",
                      fontSize: "0.82rem",
                    }}
                  >
                    Дэлгэрэнгүй
                  </button>
                </div>
              </article>
            ))}
          </div>

          {visibleCount < filteredProducts.length && (
            <div style={{ textAlign: "center", marginTop: "1.8rem" }}>
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="btn-ghost"
                style={{ padding: "0.78rem 1.8rem", borderRadius: "999px", fontWeight: 600 }}
              >
                Цааш үзэх ({filteredProducts.length - visibleCount} үлдсэн)
              </button>
            </div>
          )}
        </section>

        {/* Showroom & Contact */}
        <section
          id="showroom"
          style={{ maxWidth: 1280, margin: "0 auto", padding: "1rem 1.15rem 3.5rem" }}
        >
          <div
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "20px",
              padding: "1.8rem",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1.5rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.78rem", color: "var(--accent)", fontWeight: 700, letterSpacing: "0.06em" }}>
                ШОУРҮҮМ БА ХОЛБОО БАРИХ
              </div>
              <h2 style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.55rem" }}>{STORE.name}</h2>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", color: "var(--ink-muted)", fontSize: "0.92rem" }}>
                <MapPin size={17} color="var(--accent)" />
                <span>{STORE.address}</span>
              </div>
              <div style={{ fontSize: "0.88rem", color: "var(--ink-muted)", marginTop: 6 }}>
                Утас: <a href={STORE.phoneHref}>{STORE.phone}</a> · Имэйл: {STORE.email}
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.65rem", flexWrap: "wrap" }}>
              <a
                href={STORE.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
                style={{ padding: "0.6rem 1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              >
                <Globe size={15} />
                <span>Facebook</span>
              </a>
              <a
                href={STORE.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-ghost"
                style={{ padding: "0.6rem 1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem" }}
              >
                <Globe size={15} />
                <span>Instagram</span>
              </a>
              <a
                href={STORE.phoneHref}
                className="btn-primary"
                style={{ padding: "0.6rem 1.1rem", borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.85rem", fontWeight: 600 }}
              >
                <Phone size={15} />
                <span>{STORE.phone}</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Product Quick-View Modal */}
      {activeProduct && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveProduct(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(10, 14, 12, 0.72)",
            backdropFilter: "blur(6px)",
            display: "grid",
            placeItems: "center",
            padding: "1rem",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border-strong)",
              borderRadius: "20px",
              maxWidth: 760,
              width: "100%",
              padding: "1.4rem",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "1.4rem",
              position: "relative",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <button
              type="button"
              onClick={() => setActiveProduct(null)}
              aria-label="Хаах"
              className="btn-ghost"
              style={{ position: "absolute", top: 12, right: 12, width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}
            >
              <X size={17} />
            </button>

            <div>
              <div
                style={{
                  aspectRatio: "4 / 3",
                  background: "var(--bg-elevated)",
                  borderRadius: "14px",
                  overflow: "hidden",
                  padding: "0.75rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {activeProduct.images[activeImgIdx] && (
                  <img
                    src={activeProduct.images[activeImgIdx]}
                    alt={activeProduct.name}
                    style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
                  />
                )}
              </div>
              {activeProduct.images.length > 1 && (
                <div style={{ display: "flex", gap: "0.45rem", marginTop: "0.6rem", overflowX: "auto" }}>
                  {activeProduct.images.map((img, i) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => setActiveImgIdx(i)}
                      style={{
                        width: 54,
                        height: 54,
                        borderRadius: "8px",
                        overflow: "hidden",
                        padding: 0,
                        border: `2px solid ${i === activeImgIdx ? "var(--accent)" : "var(--border)"}`,
                        cursor: "pointer",
                      }}
                    >
                      <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "1rem" }}>
              <div>
                <div style={{ fontSize: "0.78rem", color: "var(--accent)", fontWeight: 700 }}>
                  {categoryName(activeProduct.categories[0]) || "Camssoo Mongolia"}
                </div>
                <h3 style={{ margin: "0.3rem 0 0.6rem", fontSize: "1.3rem" }}>{activeProduct.name}</h3>
                <div style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--accent)", marginBottom: "0.85rem" }}>
                  {formatMnt(effectivePrice(activeProduct))}
                </div>
                {activeProduct.shortDescription && (
                  <p style={{ fontSize: "0.86rem", color: "var(--ink-muted)", lineHeight: 1.6, whiteSpace: "pre-line" }}>
                    {activeProduct.shortDescription}
                  </p>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    addToCart(activeProduct);
                    setActiveProduct(null);
                  }}
                  className="btn-primary"
                  style={{ padding: "0.82rem", borderRadius: "12px", fontWeight: 600 }}
                >
                  Сагсанд нэмэх
                </button>
                <a
                  href={productUrl(activeProduct)}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                  style={{ padding: "0.72rem", borderRadius: "12px", fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.4rem", fontSize: "0.86rem" }}
                >
                  <span>Албан ёсны хуудсаар үзэх</span>
                  <ExternalLink size={15} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {cartOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setCartOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 70,
            background: "rgba(10, 14, 12, 0.65)",
            backdropFilter: "blur(5px)",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(420px, 100vw)",
              height: "100%",
              background: "var(--surface)",
              borderLeft: "1px solid var(--border-strong)",
              display: "flex",
              flexDirection: "column",
              padding: "1.2rem",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingBottom: "0.9rem", borderBottom: "1px solid var(--border)" }}>
              <div style={{ fontWeight: 700, fontSize: "1.08rem" }}>Миний сагс ({totalItems})</div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Хаах"
                className="btn-ghost"
                style={{ width: 34, height: 34, borderRadius: "999px", display: "grid", placeItems: "center" }}
              >
                <X size={17} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: "auto", padding: "1rem 0", display: "flex", flexDirection: "column", gap: "0.8rem" }}>
              {cart.length === 0 ? (
                <div style={{ textAlign: "center", color: "var(--ink-muted)", marginTop: "3rem" }}>
                  Сагс хоосон байна.
                </div>
              ) : (
                cart.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    style={{
                      display: "flex",
                      gap: "0.75rem",
                      background: "var(--bg-elevated)",
                      border: "1px solid var(--border)",
                      borderRadius: "12px",
                      padding: "0.7rem",
                      alignItems: "center",
                    }}
                  >
                    {product.images[0] && (
                      <img src={product.images[0]} alt={product.name} style={{ width: 54, height: 54, borderRadius: "8px", objectFit: "cover" }} />
                    )}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: "0.86rem" }}>{product.name}</div>
                      <div style={{ fontSize: "0.84rem", color: "var(--accent)", fontWeight: 700 }}>
                        {formatMnt(effectivePrice(product))}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                      <button type="button" onClick={() => updateQty(product.id, -1)} className="btn-ghost" style={{ width: 28, height: 28, borderRadius: "8px", display: "grid", placeItems: "center" }}>
                        <Minus size={14} />
                      </button>
                      <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>{qty}</span>
                      <button type="button" onClick={() => updateQty(product.id, 1)} className="btn-ghost" style={{ width: 28, height: 28, borderRadius: "8px", display: "grid", placeItems: "center" }}>
                        <Plus size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: "1.05rem" }}>
                  <span>Нийт дүн</span>
                  <span style={{ color: "var(--accent)" }}>{formatMnt(subtotal)}</span>
                </div>
                <a
                  href={STORE.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ padding: "0.82rem", borderRadius: "12px", fontWeight: 600, display: "inline-flex", alignItems: "center", justifyContent: "center", gap: "0.45rem" }}
                >
                  <span>Албан ёсны дэлгүүрт захиалах</span>
                  <ExternalLink size={16} />
                </a>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          style={{
            position: "fixed",
            bottom: 22,
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 80,
            background: "var(--ink)",
            color: "var(--bg)",
            padding: "0.65rem 1.15rem",
            borderRadius: "999px",
            fontSize: "0.84rem",
            fontWeight: 600,
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
          }}
        >
          <Check size={15} />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
