// app/customer/page.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import { ProduceArt } from "../../components/ProduceArt";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BrandMark,
  CheckIcon,
  ClockIcon,
  EditIcon,
  MapPinIcon,
  MinusIcon,
  PlusIcon,
  RepeatIcon,
  SearchIcon,
  TrashIcon,
  XIcon,
} from "../../components/Icons";
import s from "./customer.module.css";

const CATS = [
  ["All", "All items"],
  ["Vegetables", "Vegetables"],
  ["Fruits", "Fresh Fruits"],
  ["Dairy", "Dairy & Milk"],
  ["Leafy Greens", "Leafy Greens"],
  ["Grains", "Rice & Grains"],
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const STEPS = ["Scheduled", "Farmer Packed", "Truck Picked Up", "Out for Delivery", "Delivered"];
const MARKET_MARKUP = 0.25;
const farmName = (id) => farmers.find((f) => f.id === id)?.farm || "Local farm";
const farmVillage = (id) => farmers.find((f) => f.id === id)?.village || "";

function Stepper({ qty, onChange, name }) {
  return (
    <div className={`${s.stepper} ${qty ? s.stepperOn : ""}`}>
      {qty ? (
        <>
          <button type="button" onClick={() => onChange(-1)} aria-label={`Remove one ${name}`}>
            <MinusIcon size={14} />
          </button>
          <span className="tabular">{qty}</span>
          <button type="button" onClick={() => onChange(1)} aria-label={`Add one ${name}`}>
            <PlusIcon size={14} />
          </button>
        </>
      ) : (
        <button type="button" className={s.addBtn} onClick={() => onChange(1)}>
          ADD
        </button>
      )}
    </div>
  );
}

function AutoModal({ product, existing, onClose, onSave }) {
  const [days, setDays] = useState(existing?.days || ["Mon"]);
  const [frequency, setFrequency] = useState(existing?.frequency || "Weekly");
  const [qty, setQty] = useState(existing?.qty || 1);
  const toggle = (d) => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d]));

  return (
    <div className={`${s.overlay} ${s.center}`} onClick={onClose}>
      <div className={s.modal} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className={s.modalHead}>
          <div className={s.modalThumb}>
            <ProduceArt id={product.id} name={product.name} image={product.image} />
          </div>
          <div className={s.grow}>
            <h2>{product.name}</h2>
            <small>{product.weight} · ₹{product.price} per pack</small>
          </div>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close">
            <XIcon size={18} />
          </button>
        </div>

        <div className={s.modalBody}>
          <div className={s.group}>
            <span className={s.groupLabel}>Delivery days</span>
            <div className={s.chips}>
              {DAYS.map((d) => (
                <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => toggle(d)}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className={s.group}>
            <span className={s.groupLabel}>Frequency</span>
            <div className={s.chips}>
              {["Weekly", "Bi-weekly"].map((f) => (
                <button key={f} type="button" aria-pressed={frequency === f} onClick={() => setFrequency(f)}>
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div className={s.qtyRow}>
            <div>
              <span className={s.groupLabel}>Quantity per drop</span>
              <small>{product.weight} each · Est. ₹{product.price * qty}/drop</small>
            </div>
            <Stepper qty={qty} name={product.name} onChange={(n) => setQty((q) => Math.max(1, q + n))} />
          </div>
        </div>

        <button
          type="button"
          className="btn"
          disabled={!days.length}
          onClick={() => onSave({ productId: product.id, days, frequency, qty, active: true })}
        >
          {days.length ? `Save schedule (${days.length} ${days.length === 1 ? "day" : "days"})` : "Select at least one day"}
        </button>
      </div>
    </div>
  );
}

export default function CustomerPage() {
  const [tab, setTab] = useState("shop");
  const [cat, setCat] = useState("All");
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(null);
  const [subs, setSubs] = useState([]);
  const [cart, setCart] = useState({});
  const [drawer, setDrawer] = useState(false);
  const [modal, setModal] = useState(null);
  const [order, setOrder] = useState(null);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getProducts().then(setProducts);
    api.getSubscriptions().then(setSubs);
    const esc = (e) => e.key === "Escape" && (setDrawer(false), setModal(null));
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  useEffect(() => {
    if (!order || step >= STEPS.length - 1) return;
    const t = setTimeout(() => setStep((x) => x + 1), 3000);
    return () => clearTimeout(t);
  }, [order, step]);

  const find = (id) => products?.find((p) => p.id === id);
  const items = Object.entries(cart)
    .map(([id, qty]) => {
      const p = find(id);
      return p ? { ...p, qty } : null;
    })
    .filter(Boolean);
  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.price * i.qty, 0);
  const mrpTotal = items.reduce((n, i) => n + (i.mrp || Math.round(i.price * (1 + MARKET_MARKUP))) * i.qty, 0);
  const savings = Math.max(0, mrpTotal - subtotal);
  const fee = subtotal >= 199 ? 0 : 25;
  const active = subs.filter((x) => x.active && find(x.productId));
  const shown = products?.filter(
    (p) => (cat === "All" || p.category === cat) && p.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  function change(id, delta) {
    setCart((c) => {
      const next = { ...c, [id]: (c[id] || 0) + delta };
      if (next[id] <= 0) delete next[id];
      return next;
    });
  }

  async function attempt(fn) {
    setError("");
    try {
      await fn();
    } catch {
      setError("Could not save changes. Please try again.");
    }
  }

  const saveSub = (data) =>
    attempt(async () => {
      const old = subs.find((x) => x.productId === data.productId);
      if (old) {
        await api.updateSubscription(old.id, data);
        setSubs((l) => l.map((x) => (x.id === old.id ? { ...x, ...data } : x)));
      } else {
        const created = await api.saveSubscription(data);
        setSubs((l) => [...l, created]);
      }
      setModal(null);
    });

  const toggleSub = (sub) =>
    attempt(async () => {
      await api.updateSubscription(sub.id, { active: !sub.active });
      setSubs((l) => l.map((x) => (x.id === sub.id ? { ...x, active: !x.active } : x)));
    });

  const removeSub = (id) =>
    attempt(async () => {
      await api.deleteSubscription(id);
      setSubs((l) => l.filter((x) => x.id !== id));
    });

  async function checkout() {
    setBusy(true);
    await attempt(async () => {
      const res = await api.placeOrder({ items: items.map(({ id, qty }) => ({ id, qty })), total: subtotal + fee });
      setOrder(res);
      setStep(0);
      setCart({});
    });
    setBusy(false);
  }

  return (
    <main className={s.page} data-cart={count > 0 || order ? "" : undefined}>
      <header className={s.header}>
        <div className={s.headerInner}>
          <div className={s.brandRow}>
            <Link href="/" className={s.backBtn} aria-label="Back to home">
              <ArrowLeftIcon size={18} />
            </Link>
            <div className={s.brandLogo}>
              <BrandMark size={28} />
            </div>
            <div className={s.etaBlock}>
              <div className={s.etaTop}>
                <strong>Direct in 14 mins</strong>
                <span className={s.etaTag}>
                  <ClockIcon size={11} /> Fresh dawn batch
                </span>
              </div>
              <div className={s.address}>
                <MapPinIcon size={13} />
                <span>Home — Kondapur, Hyderabad</span>
              </div>
            </div>
          </div>

          <div className={s.searchWrap}>
            <SearchIcon size={17} />
            <input
              type="search"
              className={s.search}
              placeholder="Search tomatoes, farm milk, rice…"
              aria-label="Search produce"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setTab("shop"); }}
            />
          </div>

          <div className={s.seg} role="tablist" aria-label="View">
            <button type="button" role="tab" aria-selected={tab === "shop"} onClick={() => setTab("shop")}>
              Shop fresh
            </button>
            <button type="button" role="tab" aria-selected={tab === "auto"} onClick={() => setTab("auto")}>
              Weekly ({subs.filter((x) => x.active).length})
            </button>
          </div>
        </div>
      </header>

      {error && <p role="alert" className={s.error}>{error}</p>}

      {tab === "shop" ? (
        <div className={s.layout}>
          <aside className={s.sidebar} aria-label="Categories">
            {CATS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={cat === id}
                className={cat === id ? s.catActive : ""}
                onClick={() => setCat(id)}
              >
                {label}
              </button>
            ))}
          </aside>

          <div className={s.content}>
            <div className={s.contentHead}>
              <div>
                <h1>{CATS.find(([id]) => id === cat)?.[1] || "All items"}</h1>
                <p>{shown ? `${shown.length} farm-direct items available` : "Loading harvest…"}</p>
              </div>
              <span className={s.originNote}>
                <CheckIcon size={14} /> Direct farm pricing · 0 godowns
              </span>
            </div>

            <section className={s.grid}>
              {!shown && [1, 2, 3, 4, 5, 6].map((n) => <div key={n} className={`skeleton ${s.skel}`} />)}
              {shown?.map((p, idx) => {
                const mrp = p.mrp || Math.round(p.price * (1 + MARKET_MARKUP));
                const off = Math.round(((mrp - p.price) / mrp) * 100);
                const hasSub = subs.some((x) => x.productId === p.id);
                return (
                  <article key={p.id} className={s.product}>
                    <div className={s.artBox}>
                      <ProduceArt id={p.id} name={p.name} image={p.image} priority={idx < 8} />
                      {off > 0 && <span className={`mono ${s.discount}`}>{off}% OFF</span>}
                    </div>
                    <div className={s.metaLine}>
                      <span className={s.origin}>{farmName(p.farmerId)}</span>
                      {farmVillage(p.farmerId) && <span className={s.village}>{farmVillage(p.farmerId)}</span>}
                    </div>
                    <h3 className={s.pName}>{p.name}</h3>
                    <span className={s.weight}>{p.weight}</span>
                    <div className={s.buyRow}>
                      <div className={s.prices}>
                        <b className="tabular">₹{p.price}</b>
                        <s className="tabular">₹{mrp}</s>
                      </div>
                      <Stepper qty={cart[p.id] || 0} name={p.name} onChange={(n) => change(p.id, n)} />
                    </div>
                    <button
                      type="button"
                      className={`${s.autoLink} ${hasSub ? s.autoLinkOn : ""}`}
                      onClick={() => setModal(p)}
                    >
                      <RepeatIcon size={12} />
                      <span>{hasSub ? "Auto scheduled · Edit" : "Automate weekly"}</span>
                    </button>
                  </article>
                );
              })}
            </section>
            {shown?.length === 0 && (
              <div className={s.empty}>
                <h3>No matching produce</h3>
                <p>Try clearing your search or choosing another category.</p>
              </div>
            )}
          </div>
        </div>
      ) : (
        <section className={s.subSection}>
          <div className={s.subHead}>
            <h1>Weekly Basket</h1>
            <p>Auto-scheduled harvests delivered straight from the morning route truck.</p>
          </div>

          {!subs.length && (
            <div className={s.empty}>
              <h3>No weekly schedules yet</h3>
              <p>Tap &ldquo;Automate weekly&rdquo; on any product to build your recurring basket.</p>
            </div>
          )}

          <div className={s.subList}>
            {subs.map((sub) => {
              const p = find(sub.productId);
              if (!p) return null;
              return (
                <article key={sub.id} className={`${s.subCard} ${sub.active ? "" : s.paused}`}>
                  <div className={s.subArt}>
                    <ProduceArt id={p.id} name={p.name} image={p.image} />
                  </div>
                  <div className={s.grow}>
                    <div className={s.subTitleRow}>
                      <b>{p.name}</b>
                      <span className={`mono ${s.subQty}`}>×{sub.qty}</span>
                    </div>
                    <small>{sub.frequency || "Weekly"} · {sub.days.join(", ")} · ₹{p.price * sub.qty}/drop</small>
                    <div className={s.subActions}>
                      <button type="button" className={s.textBtn} onClick={() => setModal(p)}>
                        <EditIcon size={13} /> Edit
                      </button>
                      <button type="button" className={`${s.textBtn} ${s.danger}`} onClick={() => removeSub(sub.id)}>
                        <TrashIcon size={13} /> Remove
                      </button>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={sub.active}
                    aria-label={`${p.name} automation active`}
                    className={s.switch}
                    onClick={() => toggleSub(sub)}
                  />
                </article>
              );
            })}
          </div>
        </section>
      )}

      {(count > 0 || order) && (
        <button type="button" className={s.cartBar} onClick={() => setDrawer(true)}>
          {count ? (
            <>
              <div className={s.cartInfo}>
                <span className={`tabular ${s.cartCount}`}>{count} {count === 1 ? "ITEM" : "ITEMS"}</span>
                <b className="tabular">₹{subtotal}</b>
              </div>
              <span className={s.cartCta}>
                View cart <ArrowRightIcon size={16} />
              </span>
            </>
          ) : (
            <>
              <div className={s.trackBarLeft}>
                <span className="live-dot" />
                <span>Order <span className="mono">{order.id}</span> · <b>{STEPS[step]}</b></span>
              </div>
              <span className={s.cartCta}>
                Track <ArrowRightIcon size={16} />
              </span>
            </>
          )}
        </button>
      )}

      {drawer && (
        <div className={s.overlay} onClick={() => setDrawer(false)}>
          <aside className={s.drawer} role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <div className={s.drawerHead}>
              <h2>{order && !count ? "Live order status" : "Your cart"}</h2>
              <button type="button" className={s.iconBtn} onClick={() => setDrawer(false)} aria-label="Close">
                <XIcon size={18} />
              </button>
            </div>

            {order && !count ? (
              <div className={s.orderPane}>
                <div className={s.confirmCard}>
                  <svg className={`checkmark ${s.check}`} viewBox="0 0 52 52">
                    <path d="M12 27l10 10 19-21" />
                  </svg>
                  <div>
                    <strong>Order confirmed</strong>
                    <small className="mono">{order.id} · Direct farm dispatch</small>
                  </div>
                </div>

                <ol className={s.timeline}>
                  {STEPS.map((label, i) => (
                    <li key={label} className={`${i <= step ? s.stepDone : ""} ${i === step ? s.stepNow : ""}`}>
                      <span className={s.stepNode}>
                        {i < step ? <CheckIcon size={12} /> : i === step ? <span className="live-dot" /> : null}
                      </span>
                      <div>
                        <b>{label}</b>
                        <small>{i === step ? "In progress right now" : i < step ? "Completed" : "Upcoming"}</small>
                      </div>
                    </li>
                  ))}
                </ol>

                <button type="button" className="btn" onClick={() => { setOrder(null); setDrawer(false); }}>
                  Done
                </button>
              </div>
            ) : (
              <div className={s.drawerBody}>
                {savings > 0 && (
                  <div className={s.savingsBanner}>
                    You save <b className="tabular">₹{savings}</b> on this order vs retail — direct farm pricing
                  </div>
                )}

                <div className={s.drawerCard}>
                  <span className={s.cardHeading}>One-time items</span>
                  {!items.length && <small className={s.muted}>Your cart is empty.</small>}
                  {items.map((i) => (
                    <div key={i.id} className={s.lineItem}>
                      <div className={s.miniArt}>
                        <ProduceArt id={i.id} name={i.name} image={i.image} />
                      </div>
                      <div className={s.grow}>
                        <b>{i.name}</b>
                        <small className="tabular">{i.weight} · ₹{i.price}</small>
                      </div>
                      <Stepper qty={i.qty} name={i.name} onChange={(n) => change(i.id, n)} />
                    </div>
                  ))}
                </div>

                {active.length > 0 && (
                  <div className={s.drawerCard}>
                    <span className={s.cardHeading}>Weekly basket (billed on drop day)</span>
                    {active.map((x) => {
                      const p = find(x.productId);
                      return (
                        <div key={x.id} className={s.lineItem}>
                          <div className={s.grow}>
                            <b>{p.name} × {x.qty}</b>
                            <small>{x.days.join(", ")}</small>
                          </div>
                          <span className={`tabular ${s.linePrice}`}>₹{p.price * x.qty}</span>
                        </div>
                      );
                    })}
                  </div>
                )}

                {count > 0 && (
                  <>
                    <div className={s.drawerCard}>
                      <span className={s.cardHeading}>Bill details</span>
                      <div className={s.billRow}>
                        <span>Items total</span>
                        <span className="tabular">₹{subtotal}</span>
                      </div>
                      <div className={s.billRow}>
                        <span>Delivery charge {subtotal >= 199 ? "(Free above ₹199)" : ""}</span>
                        <span className="tabular">{fee ? `₹${fee}` : "FREE"}</span>
                      </div>
                      <div className={`${s.billRow} ${s.billTotal}`}>
                        <b>Grand total</b>
                        <b className="tabular">₹{subtotal + fee}</b>
                      </div>
                    </div>

                    <button type="button" className={`btn ${s.checkoutBtn}`} disabled={busy} onClick={checkout}>
                      <span>{busy ? "Placing order…" : `Place order · ₹${subtotal + fee}`}</span>
                      {!busy && <ArrowRightIcon size={17} />}
                    </button>
                  </>
                )}
                {error && <p role="alert" className={s.errorInline}>{error}</p>}
              </div>
            )}
          </aside>
        </div>
      )}

      {modal && (
        <AutoModal
          product={modal}
          existing={subs.find((x) => x.productId === modal.id)}
          onClose={() => setModal(null)}
          onSave={saveSub}
        />
      )}
    </main>
  );
}
