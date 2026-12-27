// app/page.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "../lib/api";
import {
  ArrowRightIcon,
  BagIcon,
  BikeIcon,
  BrandMark,
  SproutIcon,
  TruckIcon,
} from "../components/Icons";
import styles from "./page.module.css";

const ROLES = [
  {
    id: "customer",
    label: "Customer",
    short: "Order & automate",
    summary: "Browse fresh harvests, set weekly drops, track your truck-to-door order.",
    path: "/customer",
    accent: "var(--green)",
    Icon: BagIcon,
  },
  {
    id: "farmer",
    label: "Farmer",
    short: "List & get paid",
    summary: "Log daily harvest, share 4-digit pickup OTP, receive instant payout.",
    path: "/farmer",
    accent: "var(--amber)",
    Icon: SproutIcon,
  },
  {
    id: "truck",
    label: "Truck Driver",
    short: "Route & OTP pickup",
    summary: "Follow farm route stops, verify crate counts and release farmer payment.",
    path: "/truck",
    accent: "var(--dark)",
    Icon: TruckIcon,
  },
  {
    id: "delivery",
    label: "Deliver Boy",
    short: "Last-mile drops",
    summary: "Collect orders straight off the truck and deliver to customer doors.",
    path: "/delivery",
    accent: "var(--blue)",
    Icon: BikeIcon,
  },
];

const FLOW = [
  { time: "05:30", title: "Farm pickup", meta: "Shamirpet · Chevella · Moinabad", Icon: SproutIcon },
  { time: "07:00", title: "Route truck", meta: "TS-09-TR-4421 · OTP verified", Icon: TruckIcon },
  { time: "07:20", title: "Direct drop", meta: "No godown · Bike to door", Icon: BikeIcon },
];

export default function HomePage() {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState("customer");
  const [busy, setBusy] = useState(false);
  const [navigating, setNavigating] = useState(false);
  const [error, setError] = useState("");

  // Prefetch all 4 role routes immediately so single click opens instantly
  useEffect(() => {
    ROLES.forEach((r) => router.prefetch(r.path));
    setNavigating(false);
  }, [router]);

  const role = ROLES.find((r) => r.id === selectedId) || ROLES[0];

  async function handleLogin(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const data = new FormData(e.currentTarget);
    try {
      await login(role.id, data.get("identifier"), data.get("password"));
      router.push(role.path);
    } catch {
      setError("Login failed. Check your details and try again.");
      setBusy(false);
    }
  }

  return (
    <main className={styles.page} data-home>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <BrandMark size={28} />
          <span>FarmDirect</span>
        </div>
      </header>

      <div className={styles.shell}>
        <section className={styles.left}>
          <p className={styles.eyebrow}>DIRECT FARM-TO-HOME NETWORK</p>
          <h1 className={styles.headline}>
            Harvested at dawn.
            <br />
            At your door by morning.
          </h1>
          <p className={styles.subhead}>
            Zero godowns, zero dark stores. Produce moves from local farms onto a live route truck,
            verified by OTP for instant farmer payout, then straight to your kitchen.
          </p>

          <ol className={styles.flow}>
            {FLOW.map(({ time, title, meta, Icon }, i) => (
              <li key={title} className={styles.flowStep}>
                <div className={styles.flowIcon}>
                  <Icon size={18} />
                </div>
                <div className={styles.flowCopy}>
                  <span className={`mono ${styles.flowTime}`}>{time}</span>
                  <strong>{title}</strong>
                  <small>{meta}</small>
                </div>
                {i < FLOW.length - 1 && <span className={styles.flowConnector} aria-hidden="true" />}
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.panel} aria-label="Sign in">
          <div className={styles.panelHead}>
            <h2>Who</h2>
            <p>{role.summary}</p>
          </div>

          <div className={styles.roleGrid} role="radiogroup" aria-label="Account role">
            {ROLES.map(({ id, label, short, accent, Icon }) => {
              const active = id === selectedId;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => { setSelectedId(id); setError(""); }}
                  className={`${styles.roleTile} ${active ? styles.roleActive : ""}`}
                  style={{ "--role-accent": accent }}
                >
                  <span className={styles.roleIcon}>
                    <Icon size={18} />
                  </span>
                  <span className={styles.roleText}>
                    <b>{label}</b>
                    <small>{short}</small>
                  </span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleLogin} className={styles.form}>
            <label className={styles.field}>
              <span>Phone or email</span>
              <input
                name="identifier"
                placeholder={role.id === "farmer" ? "98765 00001" : "name@example.com"}
                required
              />
            </label>
            <label className={styles.field}>
              <span>Password</span>
              <input name="password" type="password" placeholder="Enter password" required />
            </label>

            {error && <p role="alert" className={styles.error}>{error}</p>}

            <button
              type="submit"
              className={styles.submit}
              disabled={busy}
            >
              {busy ? "Signing in…" : `Continue as ${role.label}`}
              {!busy && <ArrowRightIcon size={17} />}
            </button>
          </form>

          <div className={styles.divider}>
            <span>or pitch mode</span>
          </div>

          <Link
            href={role.path}
            prefetch
            className={styles.demoBtn}
            onClick={() => setNavigating(true)}
          >
            <span>{navigating ? `Opening ${role.label}…` : `Open ${role.label} demo`}</span>
            {!navigating && <ArrowRightIcon size={16} />}
          </Link>
        </section>
      </div>
    </main>
  );
}
