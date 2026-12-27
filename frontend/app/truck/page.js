// app/truck/page.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "../../lib/api";
import { farmers } from "../../lib/mockData";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BackspaceIcon,
  BikeIcon,
  BoxIcon,
  CheckIcon,
  ChevronDownIcon,
  ClockIcon,
  NavigationIcon,
  ShieldCheckIcon,
  XIcon,
} from "../../components/Icons";
import s from "./truck.module.css";

const CRATE_KG = 20;
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;
const getFarmer = (id) => farmers.find((f) => f.id === id);

function cratesFor(stop) {
  return (stop.demand || [{ name: "Produce", oneTimeKg: stop.weightKg, weeklyKg: 0 }]).map((d) => {
    const kg = d.oneTimeKg + d.weeklyKg;
    return { key: `${stop.id}-${d.name}`, name: d.name, kg, crates: Math.ceil(kg / CRATE_KG) };
  });
}

function OtpModal({ stop, onClose, onSuccess }) {
  const farmer = getFarmer(stop.farmerId);
  const [digits, setDigits] = useState("");
  const [busy, setBusy] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState("");
  const [paid, setPaid] = useState(null);

  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [busy, onClose]);

  async function verify(otp) {
    setBusy(true);
    setError("");
    try {
      const res = await api.verifyPickupOtp(stop.id, otp);
      if (res.success) {
        setPaid(res.payout?.amount ?? stop.amount);
        onSuccess(stop.id);
      } else {
        setError(res.message || "Incorrect OTP. Ask the farmer to read it again.");
        setShake(true);
        setDigits("");
      }
    } catch {
      setError("Network error. No payment confirmed.");
      setDigits("");
    }
    setBusy(false);
  }

  function press(key) {
    if (busy || paid !== null) return;
    if (key === "clear") return setDigits("");
    if (key === "back") return setDigits((d) => d.slice(0, -1));
    if (digits.length >= 4) return;
    const next = digits + key;
    setDigits(next);
    if (next.length === 4) verify(next);
  }

  return (
    <div className={s.overlay} onClick={() => !busy && onClose()}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-label="Pickup OTP" onClick={(e) => e.stopPropagation()}>
        {paid === null ? (
          <>
            <div className={s.modalHead}>
              <div>
                <span className={s.pinTag}>
                  <ShieldCheckIcon size={13} /> START PICKUP
                </span>
                <h2>Enter farmer PIN</h2>
                <p>Ask <b>{farmer.name}</b> ({farmer.farm}) for the 4-digit OTP.</p>
              </div>
              <button type="button" className={s.iconBtn} disabled={busy} onClick={onClose} aria-label="Close">
                <XIcon size={18} />
              </button>
            </div>

            <div className={`${s.pinRow} ${shake ? s.shake : ""}`} onAnimationEnd={() => setShake(false)}>
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className={`mono ${s.pinBox} ${digits[i] ? s.pinFilled : ""} ${digits.length === i ? s.pinCursor : ""}`}>
                  {digits[i] || ""}
                </span>
              ))}
            </div>

            <p role="status" className={error ? s.pinError : s.pinHint}>
              {busy ? "Verifying OTP & releasing payout…" : error || `Releases ${rupees(stop.amount)} instantly on match`}
            </p>

            {/* Rapido/Uber thumb keypad */}
            <div className={s.keypad} aria-label="Numeric keypad">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((n) => (
                <button key={n} type="button" className={`mono ${s.key}`} onClick={() => press(n)} disabled={busy}>
                  {n}
                </button>
              ))}
              <button type="button" className={`${s.key} ${s.keyAlt}`} onClick={() => press("clear")} disabled={busy}>
                Clear
              </button>
              <button type="button" className={`mono ${s.key}`} onClick={() => press("0")} disabled={busy}>
                0
              </button>
              <button type="button" className={`${s.key} ${s.keyAlt}`} onClick={() => press("back")} disabled={busy} aria-label="Backspace">
                <BackspaceIcon size={20} />
              </button>
            </div>
          </>
        ) : (
          <div className={s.paidState}>
            <div className={s.successCircle}>
              <svg className="checkmark" viewBox="0 0 52 52" width="56" height="56" aria-hidden="true">
                <path d="M12 27l10 10 19-21" />
              </svg>
            </div>
            <h2 role="status">Pickup verified</h2>
            <p className={s.paidAmount}>
              <span className="mono">{rupees(paid)}</span> paid directly to {farmer.name}
            </p>
            <button type="button" className={s.primary} autoFocus onClick={onClose}>
              Continue route <ArrowRightIcon size={17} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TruckPage() {
  const [route, setRoute] = useState(null);
  const [online, setOnline] = useState(true);
  const [open, setOpen] = useState(null);
  const [loaded, setLoaded] = useState({});
  const [active, setActive] = useState(null);
  const [handedOver, setHandedOver] = useState(0);

  useEffect(() => {
    api.getTruckRoute().then(setRoute);
  }, []);

  const stops = route?.stops || [];
  const collected = stops.filter((x) => x.status !== "pending");
  const nextId = stops.find((x) => x.status === "pending")?.id;
  const totalKg = stops.reduce((n, x) => n + x.weightKg, 0);
  const totalValue = stops.reduce((n, x) => n + x.amount, 0);
  const farmCount = new Set(stops.map((x) => x.farmerId)).size;
  const readyCrates = collected.flatMap(cratesFor).reduce((n, c) => n + c.crates, 0) - handedOver;
  const pct = stops.length ? Math.round((collected.length / stops.length) * 100) : 0;

  const markCollected = (id) =>
    setRoute((r) => ({ ...r, stops: r.stops.map((x) => (x.id === id ? { ...x, status: "collected" } : x)) }));

  return (
    <div className={s.stage}>
      <main className={s.app}>
        <header className={s.hud}>
          <div className={s.hudTop}>
            <div className={s.hudTitleGroup}>
              <Link href="/" className={s.backBtn} aria-label="Back to home">
                <ArrowLeftIcon size={18} />
              </Link>
              <div>
                <span className={s.roleEyebrow}>TRUCK DISPATCH</span>
                <div className={s.plateRow}>
                  <span className={`mono ${s.plate}`}>{route?.vehicle || "TS 09 TR 4421"}</span>
                  <span className={s.driverName}>{route?.driver || "Loading…"}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={online}
              aria-label="Shift active"
              className={`${s.dutyPill} ${online ? s.dutyOn : ""}`}
              onClick={() => setOnline(!online)}
            >
              <span className={online ? "live-dot" : s.offDot} />
              <span>{online ? "ON DUTY" : "OFFLINE"}</span>
            </button>
          </div>

          <div className={s.hudStats}>
            <div>
              <strong className="mono">{farmCount}</strong>
              <small>Farms</small>
            </div>
            <div>
              <strong className="mono">{totalKg} kg</strong>
              <small>Total load</small>
            </div>
            <div>
              <strong className="mono">{rupees(totalValue)}</strong>
              <small>Payout pool</small>
            </div>
          </div>

          <div className={s.progressWrap}>
            <div className={s.progressBar}>
              <span style={{ width: `${pct}%` }} />
            </div>
            <small className="mono">{collected.length}/{stops.length} pickups</small>
          </div>
        </header>

        {!online && (
          <div className={s.offlineBanner}>
            You are offline. Switch to <b>ON DUTY</b> to verify farm pickups.
          </div>
        )}

        <ol className={s.route}>
          {!route && <li className={`skeleton ${s.skel}`} />}
          {stops.map((stop, i) => {
            const farmer = getFarmer(stop.farmerId);
            const items = cratesFor(stop);
            const done = stop.status !== "pending";
            const isNext = stop.id === nextId;
            const count = items.filter((c) => loaded[c.key]).length;
            const ready = count === items.length;
            const expanded = open === stop.id;

            return (
              <li key={stop.id} className={`${s.stopItem} ${done ? s.stopDone : ""} ${isNext ? s.stopNext : ""}`}>
                <div className={s.spine}>
                  <span className={`mono ${s.node}`}>
                    {done ? <CheckIcon size={13} /> : i + 1}
                  </span>
                </div>

                <article className={s.stopCard}>
                  <div className={s.stopTop}>
                    <div>
                      <span className={s.stopState}>
                        {done ? "COLLECTED" : isNext ? "NEXT STOP" : `STOP ${i + 1}`}
                      </span>
                      <h2>{farmer.farm}</h2>
                      <small className={s.locLine}>
                        <NavigationIcon size={12} />
                        {farmer.village} · {stop.distanceKm} km · <ClockIcon size={12} /> {stop.eta}
                      </small>
                    </div>
                    <div className={s.stopRight}>
                      <b className="mono">{stop.weightKg} kg</b>
                      <small className={`mono ${s.stopAmt}`}>{rupees(stop.amount)}</small>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={s.checkToggle}
                    aria-expanded={expanded}
                    onClick={() => setOpen(expanded ? null : stop.id)}
                  >
                    <BoxIcon size={15} />
                    <span>Crate checklist ({done ? items.length : count}/{items.length})</span>
                    <ChevronDownIcon size={16} className={expanded ? s.rot : ""} />
                  </button>

                  {expanded && (
                    <div className={s.checkList}>
                      {items.map((c) => (
                        <label key={c.key} className={s.checkRow}>
                          <input
                            type="checkbox"
                            checked={done || !!loaded[c.key]}
                            disabled={done}
                            onChange={() => setLoaded((l) => ({ ...l, [c.key]: !l[c.key] }))}
                          />
                          <span className={s.checkName}>{c.name}</span>
                          <span className={`mono ${s.checkMeta}`}>{c.kg} kg · {c.crates} {c.crates === 1 ? "crate" : "crates"}</span>
                        </label>
                      ))}
                      {!done && !ready && (
                        <button
                          type="button"
                          className={s.markAll}
                          onClick={() => setLoaded((l) => ({ ...l, ...Object.fromEntries(items.map((c) => [c.key, true])) }))}
                        >
                          Mark all crates loaded
                        </button>
                      )}
                    </div>
                  )}

                  {!done && (
                    <button
                      type="button"
                      className={`${s.primary} ${ready ? s.primaryGreen : s.primaryDark}`}
                      disabled={!online}
                      onClick={() => (ready ? setActive(stop) : setOpen(stop.id))}
                    >
                      {ready ? (
                        <>
                          <ShieldCheckIcon size={17} /> Arrived · Enter farmer OTP
                        </>
                      ) : (
                        <>
                          <BoxIcon size={17} /> Load crates to unlock OTP
                        </>
                      )}
                    </button>
                  )}
                </article>
              </li>
            );
          })}
        </ol>

        {collected.length > 0 && (
          <section className={s.handover}>
            <div className={s.handoverHead}>
              <span className={s.handoverIcon}>
                <BikeIcon size={20} />
              </span>
              <div>
                <h2>Direct rider handover</h2>
                <small>No godown storage · Truck to gig worker</small>
              </div>
              <b className={`mono ${s.crateCount}`}>{readyCrates}</b>
            </div>
            {readyCrates > 0 ? (
              <button
                type="button"
                className={`${s.primary} ${s.primaryGreen}`}
                onClick={() => setHandedOver((n) => n + readyCrates)}
              >
                Confirm handover ({readyCrates} {readyCrates === 1 ? "crate" : "crates"})
              </button>
            ) : (
              <p className={s.handedDone}>
                <CheckIcon size={15} /> All collected crates handed over for last-mile delivery.
              </p>
            )}
          </section>
        )}

        {active && <OtpModal stop={active} onClose={() => setActive(null)} onSuccess={markCollected} />}
      </main>
    </div>
  );
}
