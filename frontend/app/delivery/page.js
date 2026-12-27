// app/delivery/page.js
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import * as api from "../../lib/api";
import { products } from "../../lib/mockData";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  MapPinIcon,
  NavigationIcon,
  PhoneIcon,
  RepeatIcon,
  ShieldCheckIcon,
  TruckIcon,
  XIcon,
} from "../../components/Icons";
import s from "./delivery.module.css";

const DEMO = !process.env.NEXT_PUBLIC_API_URL;
const TRUCK = "TS-09-TR-4421";
const FLOW = ["assigned", "picked_up", "out_for_delivery", "delivered"];
const ACTIONS = ["Picked up from truck", "Start delivery", "Complete drop · OTP"];
const STEP_LABELS = ["Truck ready", "Picked up", "En route", "Delivered"];
const itemNames = (ids) => ids.map((id) => products.find((p) => p.id === id)?.name || id).join(", ");
const formatTime = (d) => new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

function TypeBadge({ type }) {
  return (
    <span className={`${s.badge} ${type === "weekly" ? s.weekly : s.once}`}>
      {type === "weekly" ? (
        <>
          <RepeatIcon size={11} /> Weekly Auto Drop
        </>
      ) : (
        "One-Time Order"
      )}
    </span>
  );
}

function MiniRouteMap({ step }) {
  const pct = step === 0 ? 12 : step === 1 ? 38 : step === 2 ? 72 : 100;
  return (
    <div className={s.mapBox} aria-hidden="true">
      <svg viewBox="0 0 400 120" className={s.mapSvg} preserveAspectRatio="xMidYMid slice">
        <rect width="400" height="120" fill="#eef0eb" />
        {/* Minimal street grid */}
        <path d="M0 32h400M0 78h400M64 0v120M162 0v120M266 0v120M348 0v120" stroke="#e1e3dc" strokeWidth="5" />
        <path d="M0 54l400 12M118 0l40 120" stroke="#e5e7e1" strokeWidth="2.5" />
        {/* Route base path */}
        <path d="M54 84 C 130 84, 170 36, 342 36" stroke="#c8cac2" strokeWidth="4" strokeDasharray="6 6" fill="none" />
        {/* Active progress arc */}
        <path
          d="M54 84 C 130 84, 170 36, 342 36"
          stroke="#0c831f"
          strokeWidth="4"
          fill="none"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - pct}
          style={{ transition: "stroke-dashoffset 0.55s cubic-bezier(0.22, 1, 0.36, 1)" }}
        />
        {/* Truck pickup node */}
        <circle cx="54" cy="84" r="9" fill="#0c831f" stroke="#fff" strokeWidth="3" />
        {/* Drop destination node */}
        <circle cx="342" cy="36" r="9" fill="#09090b" stroke="#fff" strokeWidth="3" />
        {/* Labels */}
        <g transform="translate(20,104)">
          <rect width="98" height="18" rx="4" fill="#fff" stroke="#d9dbd3" />
          <text x="8" y="12.5" fill="#111110" fontSize="9.5" fontWeight="700" fontFamily="monospace">TRUCK · 4421</text>
        </g>
        <g transform="translate(292,6)">
          <rect width="92" height="18" rx="4" fill="#09090b" />
          <text x="8" y="12.5" fill="#facc15" fontSize="9.5" fontWeight="700" fontFamily="monospace">CUSTOMER</text>
        </g>
      </svg>
      <div className={s.mapOverlay}>
        <span className="live-dot" />
        <span>{STEP_LABELS[step]}</span>
      </div>
    </div>
  );
}

function DeliverModal({ task, onClose, onDelivered }) {
  const [otp, setOtp] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    const esc = (e) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [busy, onClose]);

  async function finish(withOtp) {
    setBusy(true);
    setError("");
    try {
      if (withOtp) {
        const res = await api.verifyDeliveryOtp(task.id, otp);
        if (!res.success) {
          setError(res.message || "Incorrect OTP.");
          setBusy(false);
          return;
        }
      }
      await onDelivered();
      setDone(true);
    } catch {
      setError("Could not complete drop. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className={s.overlay} onClick={() => !busy && onClose()}>
      <div className={s.modal} role="dialog" aria-modal="true" aria-label="Confirm delivery" onClick={(e) => e.stopPropagation()}>
        {done ? (
          <div className={s.donePane}>
            <div className={s.successCircle}>
              <svg className="checkmark" viewBox="0 0 52 52" width="54" height="54" aria-hidden="true">
                <path d="M12 27l10 10 19-21" />
              </svg>
            </div>
            <h2 role="status">Drop completed</h2>
            <p className={s.earnedNote}>
              <b className="mono">+₹{task.payout}</b> added to today&apos;s earnings
            </p>
            <button type="button" className={s.primary} autoFocus onClick={onClose}>
              Next drop <ArrowRightIcon size={17} />
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); finish(true); }} className={s.modalForm}>
            <div className={s.modalHead}>
              <div>
                <span className={s.pinTag}>
                  <ShieldCheckIcon size={13} /> HANDOVER PIN
                </span>
                <h2>Customer delivery OTP</h2>
                <p>
                  Ask <b>{task.customer}</b> for the 4-digit code.
                  {DEMO && <> Demo: <span className={`mono ${s.demoPin}`}>{task.otp}</span></>}
                </p>
              </div>
              <button type="button" className={s.iconBtn} disabled={busy} onClick={onClose} aria-label="Close">
                <XIcon size={18} />
              </button>
            </div>

            <input
              className={`mono ${s.otpInput}`}
              autoFocus
              inputMode="numeric"
              maxLength={4}
              placeholder="••••"
              aria-label="Delivery OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
            />

            {error && <p role="alert" className={s.errorInline}>{error}</p>}

            <button type="submit" className={s.primary} disabled={busy || otp.length < 4}>
              {busy ? "Confirming…" : "Verify & mark delivered"}
            </button>
            <button type="button" className={s.ghost} disabled={busy} onClick={() => finish(false)}>
              Complete without OTP
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default function DeliveryPage() {
  const [tasks, setTasks] = useState(null);
  const [online, setOnline] = useState(true);
  const [tab, setTab] = useState("active");
  const [modal, setModal] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getDeliveryTasks().then(setTasks);
  }, []);

  const pending = tasks?.filter((t) => t.status !== "delivered") || [];
  const completed = (tasks?.filter((t) => t.status === "delivered") || []).sort(
    (a, b) => new Date(b.deliveredAt) - new Date(a.deliveredAt)
  );
  const today = completed.filter((t) => new Date(t.deliveredAt).toDateString() === new Date().toDateString());
  const earnings = today.reduce((n, t) => n + t.payout, 0);
  const [active, ...queue] = pending;
  const step = active ? Math.max(0, FLOW.indexOf(active.status)) : 0;

  async function setStatus(id, status) {
    await api.updateDelivery(id, status);
    setTasks((list) =>
      list.map((t) =>
        t.id === id ? { ...t, status, ...(status === "delivered" && { deliveredAt: new Date().toISOString() }) } : t
      )
    );
  }

  async function advance() {
    if (step === 2) return setModal(active);
    setBusy(true);
    setError("");
    try {
      await setStatus(active.id, FLOW[step + 1]);
    } catch {
      setError("Status not updated. Please try again.");
    }
    setBusy(false);
  }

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
                <span className={s.roleEyebrow}>LAST-MILE RIDER</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={online}
                  aria-label="Online"
                  className={`${s.dutyPill} ${online ? s.dutyOn : ""}`}
                  onClick={() => setOnline(!online)}
                >
                  <span className={online ? "live-dot" : s.offDot} />
                  <span>{online ? "ONLINE" : "OFFLINE"}</span>
                </button>
              </div>
            </div>
            <div className={s.earnBox}>
              <small>Today&apos;s earnings</small>
              <strong className="mono">₹{earnings}</strong>
            </div>
          </div>

          <div className={s.hudMeta}>
            <span>{today.length} {today.length === 1 ? "drop" : "drops"} completed</span>
            <span>Direct from truck · 0 hub waits</span>
          </div>
        </header>

        <nav className={s.tabs} role="tablist">
          <button type="button" role="tab" aria-selected={tab === "active"} onClick={() => setTab("active")}>
            Active <span className="mono">({pending.length})</span>
          </button>
          <button type="button" role="tab" aria-selected={tab === "done"} onClick={() => setTab("done")}>
            Completed <span className="mono">({completed.length})</span>
          </button>
        </nav>

        {!online && (
          <div className={s.offlineBanner}>
            You are offline. Switch to <b>ONLINE</b> to update active drops.
          </div>
        )}
        {error && <p role="alert" className={s.error}>{error}</p>}
        {!tasks && <div className={`skeleton ${s.skel}`} />}

        {tasks && tab === "active" && (
          <section className={s.list}>
            {!active && (
              <div className={s.empty}>
                <h3>All drops completed</h3>
                <p>Stay online — new truck handovers will show up here.</p>
              </div>
            )}

            {active && (
              <article key={active.id} className={s.tripCard}>
                <MiniRouteMap step={step} />

                <div className={s.tripBody}>
                  <div className={s.tripTop}>
                    <span className={`mono ${s.tripId}`}>{active.id}</span>
                    <TypeBadge type={active.type} />
                  </div>

                  {/* Step progress dots */}
                  <div className={s.stepBar}>
                    {STEP_LABELS.map((label, i) => (
                      <div key={label} className={`${s.stepItem} ${i <= step ? s.stepActive : ""}`}>
                        <span className={s.stepDot} />
                        <small>{label}</small>
                      </div>
                    ))}
                  </div>

                  <div className={s.stopRows}>
                    <div className={s.addrRow}>
                      <span className={s.pinGreen}><TruckIcon size={14} /></span>
                      <div className={s.grow}>
                        <small>PICKUP (NO GODOWN)</small>
                        <b>Truck {TRUCK}</b>
                      </div>
                    </div>
                    <div className={s.addrRow}>
                      <span className={s.pinDark}><MapPinIcon size={14} /></span>
                      <div className={s.grow}>
                        <small>DROP-OFF</small>
                        <b>{active.customer}</b>
                        <p>{active.address}</p>
                        <div className={s.tripMetrics}>
                          <span><NavigationIcon size={11} /> {active.distanceKm} km</span>
                          <span><ClockIcon size={11} /> {active.etaMin} min</span>
                        </div>
                      </div>
                      <a className={s.callBtn} href={`tel:${active.phone}`} aria-label={`Call ${active.customer}`}>
                        <PhoneIcon size={18} />
                      </a>
                    </div>
                  </div>

                  <div className={s.orderRow}>
                    <span className={s.orderItems}>{itemNames(active.items)}</span>
                    <b className={`mono ${s.payout}`}>₹{active.payout}</b>
                  </div>

                  <button
                    type="button"
                    className={`${s.primary} ${step === 2 ? s.primaryDark : ""}`}
                    disabled={!online || busy}
                    onClick={advance}
                  >
                    <span>{busy ? "Updating…" : ACTIONS[step]}</span>
                    {!busy && <ArrowRightIcon size={17} />}
                  </button>
                </div>
              </article>
            )}

            {queue.length > 0 && (
              <div className={s.queueHead}>
                <h2>Up next</h2>
                <span>{queue.length} queued</span>
              </div>
            )}
            {queue.map((t) => (
              <article key={t.id} className={s.queueCard}>
                <div className={s.queueTop}>
                  <div>
                    <b className={s.queueName}>{t.customer}</b>
                    <small>{t.address} · {t.items.length} {t.items.length === 1 ? "item" : "items"}</small>
                  </div>
                  <b className={`mono ${s.queuePay}`}>₹{t.payout}</b>
                </div>
                <div className={s.queueBottom}>
                  <TypeBadge type={t.type} />
                  <span className={`mono ${s.queueDist}`}>{t.distanceKm} km</span>
                </div>
              </article>
            ))}
          </section>
        )}

        {tasks && tab === "done" && (
          <section className={s.list}>
            {!completed.length && (
              <div className={s.empty}>
                <h3>No completed trips yet</h3>
                <p>Finished deliveries and payouts will appear here.</p>
              </div>
            )}
            <div className={s.ledger}>
              {completed.map((t) => (
                <div key={t.id} className={s.ledgerRow}>
                  <span className={s.doneIcon}><CheckIcon size={15} /></span>
                  <div className={s.grow}>
                    <b>{t.customer} <span className={`mono ${s.doneId}`}>· {t.id}</span></b>
                    <small>Delivered at {formatTime(t.deliveredAt)}</small>
                  </div>
                  <b className={`mono ${s.payout}`}>+₹{t.payout}</b>
                </div>
              ))}
            </div>
          </section>
        )}

        {modal && (
          <DeliverModal
            task={modal}
            onClose={() => setModal(null)}
            onDelivered={() => setStatus(modal.id, "delivered")}
          />
        )}
      </main>
    </div>
  );
}
