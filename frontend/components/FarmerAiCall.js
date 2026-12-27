// components/FarmerAiCall.js
"use client";

import { useEffect, useState } from "react";
import { ConversationProvider, useConversation } from "@elevenlabs/react";
import { MicIcon, MicOffIcon, PhoneIcon, PhoneOffIcon, XIcon } from "./Icons";
import s from "./FarmerAiCall.module.css";

const DEFAULT_PUBLIC_AGENT_ID = "agent_2401mart1vbxed7b2fdwvb5df4zt";
const ENV_AGENT_ID = (process.env.NEXT_PUBLIC_ELEVENLABS_AGENT_ID || DEFAULT_PUBLIC_AGENT_ID).trim();

function formatDuration(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, "0");
  const rem = String(sec % 60).padStart(2, "0");
  return `${m}:${rem}`;
}

function getReadableError(err) {
  const raw = typeof err === "string" ? err : err?.message || "";
  if (/NotAllowedError|Permission denied|permission/i.test(raw)) {
    return "Allow microphone permission in your browser and try again.";
  }
  if (/NotFoundError|no.*device|device not found/i.test(raw)) {
    return "No microphone detected. Connect a microphone and try again.";
  }
  if (/NotReadableError|in use|could not start audio/i.test(raw)) {
    return "Microphone is busy in another app. Close it and try again.";
  }
  if (/401|403|unauthorized|forbidden|signed/i.test(raw)) {
    return "Agent rejected connection. Check that it is set to Public in ElevenLabs.";
  }
  if (/404|not found/i.test(raw)) {
    return "Agent ID not found. Check NEXT_PUBLIC_ELEVENLABS_AGENT_ID.";
  }
  return raw || "Connection failed. Tap below to retry using WebSocket.";
}

function FloatingCallInner() {
  const [open, setOpen] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [transport, setTransport] = useState("webrtc");
  const [starting, setStarting] = useState(false);

  const conversation = useConversation({
    micMuted,
    onConnect: () => {
      setError("");
      setStarting(false);
      setElapsed(0);
    },
    onDisconnect: () => {
      setStarting(false);
      setMicMuted(false);
    },
    onError: (err) => {
      setStarting(false);
      setError(getReadableError(err));
    },
  });

  const status = conversation.status || "disconnected";
  const isConnected = status === "connected";
  const isConnecting = status === "connecting" || starting;
  const isSpeaking = Boolean(conversation.isSpeaking);

  useEffect(() => {
    if (status === "error" && conversation.message) {
      setStarting(false);
      setError(getReadableError(conversation.message));
    }
  }, [status, conversation.message]);

  useEffect(() => {
    if (!isConnected) return;
    const id = setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [isConnected]);

  // Prevent background scroll and allow Escape to minimize when full screen is open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  async function startCall(overrideTransport) {
    const mode = overrideTransport || transport;
    setOpen(true);
    setError("");

    if (!ENV_AGENT_ID) {
      setError("Missing NEXT_PUBLIC_ELEVENLABS_AGENT_ID in .env.local.");
      return;
    }
    if (typeof window !== "undefined" && !window.isSecureContext) {
      setError("Voice calls require HTTPS or http://localhost:3000.");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Microphone is not supported in this browser.");
      return;
    }

    setStarting(true);
    try {
      const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      probeStream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      setStarting(false);
      setError(getReadableError(err?.name ? `${err.name}: ${err.message}` : err));
      return;
    }

    setMicMuted(false);
    setElapsed(0);
    try {
      conversation.startSession({
        agentId: ENV_AGENT_ID,
        connectionType: mode,
      });
    } catch (err) {
      setStarting(false);
      setError(getReadableError(err));
    }
  }

  function endCall() {
    setStarting(false);
    setMicMuted(false);
    try {
      conversation.endSession();
    } catch {
      // already disconnected
    }
  }

  function retryAltMode() {
    const next = transport === "webrtc" ? "websocket" : "webrtc";
    setTransport(next);
    startCall(next);
  }

  const statusText = isConnecting
    ? "Connecting…"
    : isConnected
      ? isSpeaking
        ? "Speaking"
        : micMuted
          ? "Muted"
          : "Listening"
      : error
        ? "Disconnected"
        : "Ready";

  return (
    <>
      {/* Full-screen call experience using the first-page OKLCH palette */}
      {open && (
        <div className={s.fullScreen} role="dialog" aria-modal="true" aria-label="Voice call">
          <div className={s.topBar}>
            <div className={s.statusPill}>
              <span className={`${s.dot} ${isConnected ? s.dotLive : isConnecting ? s.dotBusy : ""}`} />
              <span>{statusText}</span>
              {isConnected && <span className={`mono ${s.timer}`}>{formatDuration(elapsed)}</span>}
            </div>
            <button
              type="button"
              className={s.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="Close call screen"
            >
              <XIcon size={20} />
            </button>
          </div>

          <div className={s.stage}>
            <div className={`${s.halo} ${isConnected ? s.haloLive : ""} ${isSpeaking ? s.haloSpeak : ""}`}>
              <div className={`${s.orb} ${isConnected ? s.orbLive : ""} ${isSpeaking ? s.orbSpeak : ""}`}>
                <div className={s.bars} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            </div>

            <p className={s.stageStatus}>{statusText}</p>
            <span className={`mono ${s.stageTimer}`}>
              {isConnected ? formatDuration(elapsed) : isConnecting ? transport.toUpperCase() : "Tap to call"}
            </span>

            {error && (
              <div role="alert" className={s.errorBox}>
                <p>{error}</p>
                {!isConnected && !isConnecting && (
                  <button type="button" className={s.retryBtn} onClick={retryAltMode}>
                    Retry with {transport === "webrtc" ? "WebSocket" : "WebRTC"}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className={s.bottomBar}>
            {(isConnected || isConnecting) && (
              <button
                type="button"
                className={`${s.ctrlSm} ${micMuted ? s.mutedOn : ""}`}
                onClick={() => setMicMuted((m) => !m)}
                disabled={isConnecting}
                aria-pressed={micMuted}
                aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
              >
                {micMuted ? <MicOffIcon size={22} /> : <MicIcon size={22} />}
              </button>
            )}

            {isConnected || isConnecting ? (
              <button
                type="button"
                className={`${s.ctrlLg} ${s.endBtn}`}
                onClick={endCall}
                aria-label="End call"
              >
                <PhoneOffIcon size={26} />
              </button>
            ) : (
              <button
                type="button"
                className={`${s.ctrlLg} ${s.callBtn}`}
                onClick={() => startCall()}
                aria-label="Start call"
              >
                <PhoneIcon size={26} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating round call button matching the first-page indigo-lavender palette */}
      <button
        type="button"
        className={`${s.fab} ${isConnected || isConnecting ? s.fabLive : ""}`}
        onClick={() => (isConnected || isConnecting ? setOpen(true) : startCall())}
        aria-label={isConnected ? "Return to active call" : "Start voice call"}
      >
        {isConnected ? (
          <span className={s.fabBars} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        ) : (
          <PhoneIcon size={24} />
        )}
      </button>
    </>
  );
}

export function FarmerAiCall() {
  return (
    <ConversationProvider>
      <FloatingCallInner />
    </ConversationProvider>
  );
}
