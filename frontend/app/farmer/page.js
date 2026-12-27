// app/farmer/page.js
"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import { ProduceArt } from "../../components/ProduceArt";

// Lazy-load the heavy ElevenLabs voice SDK so /farmer opens instantaneously
const FarmerAiCall = dynamic(
  () => import("../../components/FarmerAiCall").then((m) => m.FarmerAiCall),
  { ssr: false }
);
import {
  ArrowLeftIcon,
  CheckIcon,
  ClockIcon,
  PlusIcon,
  RefreshIcon,
  ShieldCheckIcon,
  TruckIcon,
  XIcon,
} from "../../components/Icons";
import s from "./farmer.module.css";

const farmer = farmers[0];
const DEMO = !process.env.NEXT_PUBLIC_API_URL;
const CATEGORIES = ["Vegetables", "Fruits", "Dairy", "Leafy Greens", "Grains"];
const SLOTS = ["5:00 – 7:00 AM", "7:00 – 9:00 AM", "4:00 – 6:00 PM"];
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const when = (d) =>
  new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

function CountUp({ value, format }) {
  const [shown, setShown] = useState(0);
  const shownRef = useRef(0);
  useEffect(() => {
    let frame;
    const start = performance.now();
    const from = shownRef.current;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 600);
      const next = Math.round(from + (value - from) * (1 - (1 - t) ** 3));
      shownRef.current = next;
      setShown(next);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return format(shown);
}

function HarvestModal({ listings, onClose, onSave }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", category: CATEGORIES[0], stockKg: "", price: "", readyBy: SLOTS[0] });
  const field = (key) => ({
    value: form[key],
    required: true,
    onChange: (e) => setForm({ ...form, [key]: e.target.value }),
  });

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  function changeName(e) {
    const name = e.target.value;
    const match = listings.find((l) => l.name.toLowerCase() === name.trim().toLowerCase());
    setForm((f) =>
      match
        ? { ...f, name, category: match.category, stockKg: match.stockKg, price: match.price, readyBy: match.readyBy || f.readyBy }
        : { ...f, name }
    );
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave({ ...form, name: form.name.trim(), stockKg: Number(form.stockKg), price: Number(form.price) });
      onClose();
    } catch {
      setError("Could not save harvest. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className={s.overlay} onClick={onClose}>
      <form className={s.sheet} onSubmit={submit} onClick={(e) => e.stopPropagation()}>
        <div className={s.sheetHead}>
          <h2>Log or update harvest</h2>
          <button type="button" className={s.iconBtn} onClick={onClose} aria-label="Close">
            <XIcon size={18} />
          </button>
        </div>

        <label className={s.field}>
          <span>Product name</span>
          <input {...field("name")} onChange={changeName} list="listing-names" placeholder="e.g. Tomatoes" />
        </label>
        <datalist id="listing-names">
          {listings.map((l) => <option key={l.id} value={l.name} />)}
        </datalist>

        <label className={s.field}>
          <span>Category</span>
          <select {...field("category")}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>

        <div className={s.two}>
          <label className={s.field}>
            <span>Available stock (kg)</span>
            <input type="number" min="0" inputMode="decimal" {...field("stockKg")} placeholder="120" />
          </label>
          <label className={s.field}>
            <span>Farm rate (₹/kg)</span>
            <input type="number" min="1" inputMode="decimal" {...field("price")} placeholder="38" />
          </label>
        </div>

        <label className={s.field}>
          <span>Ready for pickup by</span>
          <select {...field("readyBy")}>
            {SLOTS.map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>

        {error && <p role="alert" className={s.error}>{error}</p>}

        <button type="submit" className="btn" disabled={busy}>
          {busy ? "Saving…" : "Save harvest entry"}
        </button>
      </form>
    </div>
  );
}

function PickupTicket({ stop, truck, onVerify }) {
  const stage = stop.status === "paid" ? 2 : stop.status === "verified" ? 1 : 0;
  const labels = ["Awaiting pickup", "Payment triggered", "Paid"];

  return (
    <article className={s.ticket}>
      <div className={s.ticketTop}>
        <div className={s.truckMeta}>
          <TruckIcon size={16} />
          <span className="mono">{truck.id}</span>
          <span className={s.etaPill}>
            <ClockIcon size={12} /> ETA {stop.eta}
          </span>
        </div>
        <span className={`${s.statusPill} ${s[`stage${stage}`]}`}>{labels[stage]}</span>
      </div>

      <div className={s.ticketSummary}>
        <div>
          <small>Total pickup load</small>
          <strong className="mono">{stop.weightKg} kg</strong>
        </div>
        <div className={s.right}>
          <small>Instant payout value</small>
          <strong className={`mono ${s.money}`}>{rupees(stop.amount)}</strong>
        </div>
      </div>

      {stop.demand?.length > 0 && (
        <table className={s.table}>
          <thead>
            <tr>
              <th>Item</th>
              <th>One-time</th>
              <th>Weekly</th>
              <th className={s.right}>Total</th>
            </tr>
          </thead>
          <tbody>
            {stop.demand.map((d) => (
              <tr key={d.name}>
                <td><b>{d.name}</b></td>
                <td className="mono">{d.oneTimeKg} kg</td>
                <td className="mono">{d.weeklyKg} kg</td>
                <td className={`mono ${s.right}`}><b>{d.oneTimeKg + d.weeklyKg} kg</b></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <div className={s.tear} aria-hidden="true" />

      {stage === 0 ? (
        <div className={s.otpBlock}>
          <div className={s.otpMeta}>
            <span className={s.otpLabel}>
              <ShieldCheckIcon size={15} /> Pickup OTP
            </span>
            <small>Share only after crates are weighed and loaded on the truck.</small>
          </div>
          <div className={s.otpDigits} aria-label={`Pickup OTP ${stop.otp}`}>
            {String(stop.otp).split("").map((digit, i) => (
              <span key={i} className={`mono ${s.digitBox}`}>{digit}</span>
            ))}
          </div>
          {DEMO && (
            <button type="button" className={s.demoBtn} onClick={() => onVerify(stop)}>
              Simulate driver entering OTP
            </button>
          )}
        </div>
      ) : (
        <div className={s.verifiedBox}>
          <span className={s.verifiedIcon}>
            <CheckIcon size={18} />
          </span>
          <div>
            <b>{stage === 1 ? "OTP verified · Initiating transfer…" : `${rupees(stop.amount)} paid directly`}</b>
            <small>Verified against route {truck.id}</small>
          </div>
        </div>
      )}
    </article>
  );
}

export default function FarmerPage() {
  const [route, setRoute] = useState(null);
  const [listings, setListings] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [modal, setModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const timersRef = useRef([]);

  useEffect(() => {
    api.getTruckRoute().then(setRoute);
    api.getFarmerListings(farmer.id).then(setListings);
    api.getPayoutStatus(farmer.id).then(setPayouts);
    const timers = timersRef.current;
    return () => timers.forEach(clearTimeout);
  }, []);

  const stops = route?.stops.filter((x) => x.farmerId === farmer.id) || [];
  const sum = (list, key) => list.reduce((n, x) => n + x[key], 0);
  const today = new Date().toDateString();

  const totalLoad = sum(stops, "weightKg");
  const pendingVal = sum(stops.filter((x) => x.status === "pending"), "amount");
  const paidToday = sum(payouts.filter((p) => p.status === "paid" && new Date(p.date).toDateString() === today), "amount");

  const setStatus = (id, status) =>
    setRoute((r) => ({ ...r, stops: r.stops.map((x) => (x.id === id ? { ...x, status } : x)) }));

  async function verify(stop) {
    setError("");
    try {
      const res = await api.verifyPickupOtp(stop.id, stop.otp);
      if (!res.success) return setError(res.message);
      setStatus(stop.id, "verified");
      const timer = setTimeout(() => {
        setStatus(stop.id, "paid");
        setPayouts((p) => [
          { id: `PAY-${stop.id.toUpperCase()}`, farmerId: farmer.id, amount: stop.amount, status: "paid", date: new Date().toISOString() },
          ...p,
        ]);
      }, 1500);
      timersRef.current.push(timer);
    } catch {
      setError("Verification failed. No payment was confirmed.");
    }
  }

  async function refresh() {
    setRefreshing(true);
    const [data] = await Promise.all([
      api.getPayoutStatus(farmer.id),
      new Promise((r) => setTimeout(r, 900)),
    ]);
    setPayouts((current) => (DEMO ? current.map((p) => ({ ...p, status: "paid" })) : data));
    setRefreshing(false);
  }

  async function saveHarvest(data) {
    const old = listings.find((l) => l.name.toLowerCase() === data.name.toLowerCase());
    if (old) {
      await api.updateListing(farmer.id, old.id, data);
      setListings((list) => list.map((l) => (l.id === old.id ? { ...l, ...data } : l)));
    } else {
      const created = await api.createListing(farmer.id, data);
      setListings((list) => [...list, created]);
    }
  }

  return (
    <main className={s.page}>
      <header className={s.hero}>
        <div className={s.heroInner}>
          <div className={s.heroRow}>
            <div className={s.heroTitleGroup}>
              <Link href="/" className={s.backBtn} aria-label="Back to home">
                <ArrowLeftIcon size={18} />
              </Link>
              <div>
                <span className={s.eyebrow}>FARMER LEDGER</span>
                <h1>{farmer.farm}</h1>
                <p>{farmer.name} · {farmer.village}</p>
              </div>
            </div>
            <button type="button" className={s.addBtn} onClick={() => setModal(true)}>
              <PlusIcon size={17} /> Log harvest
            </button>
          </div>

          <div className={s.kpiStrip}>
            <div className={s.kpi}>
              <small>Today&apos;s demand</small>
              <strong className="mono"><CountUp value={totalLoad} format={(n) => `${n} kg`} /></strong>
            </div>
            <div className={s.kpi}>
              <small>Pending pickup</small>
              <strong className="mono"><CountUp value={pendingVal} format={rupees} /></strong>
            </div>
            <div className={s.kpi}>
              <small>Paid today</small>
              <strong className={`mono ${s.kpiGreen}`}><CountUp value={paidToday} format={rupees} /></strong>
            </div>
          </div>
        </div>
      </header>

      <div className={s.container}>
        {error && <p role="alert" className={s.error}>{error}</p>}

        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Incoming pickup request</h2>
            <span>Direct farm gate · No mandi middlemen</span>
          </div>
          {!route && <div className={`skeleton ${s.skel}`} />}
          {stops.map((stop) => (
            <PickupTicket key={stop.id} stop={stop} truck={route} onVerify={verify} />
          ))}
        </section>

        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Available harvest</h2>
            <span>{listings.length} active items</span>
          </div>
          <div className={s.ledger}>
            {listings.map((l) => (
              <div key={l.id} className={s.ledgerRow}>
                <div className={s.thumb}>
                  <ProduceArt id={l.id} name={l.name} image={l.image} />
                </div>
                <div className={s.grow}>
                  <b>{l.name}</b>
                  <small className="mono">{l.stockKg} kg{l.readyBy ? ` · Ready ${l.readyBy}` : ""}</small>
                </div>
                <b className={`mono ${s.rate}`}>₹{l.price}/{l.unit || "kg"}</b>
              </div>
            ))}
          </div>
        </section>

        <section className={s.section}>
          <div className={s.sectionHead}>
            <h2>Payout ledger</h2>
            <button type="button" className={s.refreshBtn} disabled={refreshing} onClick={refresh}>
              <RefreshIcon size={14} className={refreshing ? s.spin : ""} />
              <span>{DEMO ? "Refresh payouts" : "Refresh"}</span>
            </button>
          </div>
          <div className={s.ledger}>
            {payouts.map((p) => (
              <div key={p.id} className={s.ledgerRow}>
                <div className={s.grow}>
                  <b className="mono">{rupees(p.amount)}</b>
                  <small>
                    <span className="mono">{p.id}</span> · {when(p.date)}
                  </small>
                </div>
                <span className={`${s.statusPill} ${p.status === "paid" ? s.stage2 : s.stage0}`}>
                  {p.status === "paid" ? "Paid" : "Processing"}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      <FarmerAiCall />

      {modal && <HarvestModal listings={listings} onClose={() => setModal(false)} onSave={saveHarvest} />}
    </main>
  );
}
