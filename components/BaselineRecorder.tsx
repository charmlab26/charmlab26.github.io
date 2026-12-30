"use client";

import { useEffect, useRef, useState } from "react";
import { rms, SyllablePaceTracker, volumePercent } from "@/lib/audio-analysis";
import { saveTake } from "@/lib/idb";
import { getSpeechRecognition } from "@/lib/speech";
import type { BaselineTakeMetrics, TakeMeta } from "@/lib/types";

type Mode = "audio" | "video";

type Props = {
  day: number;
  prompt: string;
  label?: string;
  targetSeconds?: number;
  promptHidden: boolean;
  onRevealPrompt: () => void;
  onSaved: (take: TakeMeta, metrics: BaselineTakeMetrics) => void;
  onDefer?: () => void;
  canDefer?: boolean;
  alreadySaved?: boolean;
};

export function BaselineRecorder({
  day,
  prompt,
  label = "Day 1 Baseline",
  targetSeconds = 30,
  promptHidden,
  onRevealPrompt,
  onSaved,
  onDefer,
  canDefer = false,
  alreadySaved = false,
}: Props) {
  const [mode, setMode] = useState<Mode>("audio");
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [level, setLevel] = useState(0);
  const [liveWpm, setLiveWpm] = useState<number | null>(null);
  const [livePauses, setLivePauses] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [denied, setDenied] = useState(false);
  const [saved, setSaved] = useState(alreadySaved);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);
  const paceTrackerRef = useRef<SyllablePaceTracker>(new SyllablePaceTracker());
  const pauseCountRef = useRef<number>(0);
  const silentSinceRef = useRef<number | null>(null);
  const heardSpeechRef = useRef<boolean>(false);
  const transcriptRef = useRef<string>("");
  const speechRef = useRef<SpeechRecognition | null>(null);
  const stoppingRef = useRef<boolean>(false);

  useEffect(() => {
    setSaved(alreadySaved);
  }, [alreadySaved]);

  useEffect(() => {
    return () => {
      cleanupMedia();
    };
  }, []);

  function cleanupMedia() {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (timerRef.current != null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    try {
      speechRef.current?.stop();
    } catch {
      /* ignore */
    }
    speechRef.current = null;
    try {
      if (recorderRef.current && recorderRef.current.state !== "inactive") {
        recorderRef.current.stop();
      }
    } catch {
      /* ignore */
    }
    recorderRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }

  async function startBaseline() {
    if (recording) return;
    setError(null);
    setDenied(false);
    stoppingRef.current = false;
    onRevealPrompt();

    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setDenied(true);
      setError("This browser does not support audio or video recording. You can still say your 30-second take out loud without recording.");
      return;
    }

    try {
      const constraints: MediaStreamConstraints =
        mode === "video"
          ? { audio: true, video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } } }
          : { audio: true, video: false };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (mode === "video" && videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => undefined);
      }

      // Set up on-device audio analysis (volume, calm pauses >1s, estimated WPM)
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const buf = new Float32Array(analyser.fftSize);

      paceTrackerRef.current.reset(performance.now());
      pauseCountRef.current = 0;
      silentSinceRef.current = null;
      heardSpeechRef.current = false;
      transcriptRef.current = "";
      setLivePauses(0);
      setLiveWpm(null);
      setElapsed(0);
      startedAtRef.current = Date.now();

      // Optional browser speech recognition for transcript WPM
      const rec = getSpeechRecognition();
      if (rec) {
        rec.onresult = (event) => {
          let full = "";
          for (let i = 0; i < event.results.length; i += 1) {
            full += event.results[i]?.[0]?.transcript ?? "";
            full += " ";
          }
          transcriptRef.current = full.trim();
        };
        rec.onerror = () => undefined;
        try {
          rec.start();
          speechRef.current = rec;
        } catch {
          speechRef.current = null;
        }
      }

      // MediaRecorder
      chunksRef.current = [];
      const preferredMimes =
        mode === "video"
          ? ["video/webm;codecs=vp9,opus", "video/webm", "video/mp4"]
          : ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"];
      const mimeType =
        typeof MediaRecorder !== "undefined"
          ? preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) ?? ""
          : "";
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      recorderRef.current = mr;
      mr.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      mr.start(250);
      setRecording(true);

      const tick = () => {
        analyser.getFloatTimeDomainData(buf);
        const now = performance.now();
        const energy = rms(buf);
        setLevel(volumePercent(energy));
        const wpmEst = paceTrackerRef.current.push(energy, now);
        if (wpmEst != null) setLiveWpm(wpmEst);

        if (energy > 0.025) {
          heardSpeechRef.current = true;
          if (silentSinceRef.current != null && now - silentSinceRef.current >= 1000) {
            pauseCountRef.current += 1;
            setLivePauses(pauseCountRef.current);
          }
          silentSinceRef.current = null;
        } else if (heardSpeechRef.current && silentSinceRef.current == null) {
          silentSinceRef.current = now;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      timerRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsed(sec);
      }, 250);
    } catch {
      setDenied(true);
      setError(
        mode === "video"
          ? "Camera or microphone permission was denied. Switch to Audio-only, allow access in your browser settings, or just speak the prompt aloud without recording."
          : "Microphone permission was denied. You can allow access in your browser settings, or just speak the 30-second prompt aloud without recording.",
      );
    }
  }

  async function stopAndSave() {
    if (!recording || stoppingRef.current) return;
    stoppingRef.current = true;
    const mr = recorderRef.current;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));

    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    if (timerRef.current != null) window.clearInterval(timerRef.current);
    timerRef.current = null;
    try {
      speechRef.current?.stop();
    } catch {
      /* ignore */
    }
    speechRef.current = null;

    const blob = await new Promise<Blob>((resolve) => {
      if (!mr || mr.state === "inactive") {
        resolve(new Blob(chunksRef.current, { type: mode === "video" ? "video/webm" : "audio/webm" }));
        return;
      }
      mr.onstop = () => {
        resolve(new Blob(chunksRef.current, { type: mr.mimeType || (mode === "video" ? "video/webm" : "audio/webm") }));
      };
      mr.stop();
    });

    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
    setRecording(false);

    // Compute real on-device metrics
    const words = transcriptRef.current.trim().split(/\s+/).filter(Boolean).length;
    let finalWpm: number | null = null;
    let wpmSource: "transcript" | "estimate" | undefined;
    if (words >= 5 && durationSec >= 3) {
      finalWpm = Math.round((words / durationSec) * 60);
      wpmSource = "transcript";
    } else if (liveWpm != null) {
      finalWpm = liveWpm;
      wpmSource = "estimate";
    }

    const metrics: BaselineTakeMetrics = {
      durationSec,
      wpm: finalWpm,
      wpmSource,
      pauseCount: pauseCountRef.current,
    };

    const take: TakeMeta = {
      id: `baseline-${Date.now()}`,
      kind: mode,
      day,
      label,
      createdAt: new Date().toISOString(),
      mimeType: blob.type || (mode === "video" ? "video/webm" : "audio/webm"),
      durationSec,
      metrics,
    };

    try {
      await saveTake({ ...take, blob });
      setSaved(true);
      onSaved(take, metrics);
    } catch {
      setSaved(true);
      setError("Saved your counts, though the audio file could not be stored in this browser's private mode.");
      onSaved(take, metrics);
    }
  }

  const remaining = Math.max(0, targetSeconds - elapsed);

  return (
    <div className="card active stack baseline-recorder" data-baseline-recorder="true">
      <div className="spread">
        <p className="micro accent">Optional Before Snapshot · {targetSeconds}s</p>
        <span className="caption">100% on-device</span>
      </div>
      <p className="caption">
        Keep it unrehearsed — it’s your “before” picture so you can hear how much calmer you sound later.
      </p>

      {/* Single prompt display directly above recorder */}
      {promptHidden ? (
        <div className="baseline-prompt-box">
          <p className="card-title">Prompt appears when you tap Start baseline</p>
          <p className="caption">Just talk for ~{targetSeconds} seconds like you’re telling a friend.</p>
        </div>
      ) : (
        <div className="baseline-prompt-box revealed" role="status">
          <p className="micro">Your prompt</p>
          <p className="card-title">{prompt}</p>
        </div>
      )}

      {/* Audio-only (default) vs Video choice */}
      {!recording ? (
        <div className="row mode-toggle" role="group" aria-label="Recording format">
          <button
            type="button"
            className={`btn grow ${mode === "audio" ? "primary" : ""}`}
            aria-pressed={mode === "audio"}
            onClick={() => {
              setMode("audio");
              setDenied(false);
              setError(null);
            }}
          >
            Audio-only (default)
          </button>
          <button
            type="button"
            className={`btn grow ${mode === "video" ? "primary" : ""}`}
            aria-pressed={mode === "video"}
            onClick={() => {
              setMode("video");
              setDenied(false);
              setError(null);
            }}
          >
            Video (optional)
          </button>
        </div>
      ) : null}

      {/* Video preview only when video mode is active and recording */}
      {mode === "video" && recording ? (
        <div className="camera-wrap">
          <video ref={videoRef} playsInline muted autoPlay />
          <div className="frame-guide" />
          <div className="eye-ring" aria-hidden="true" />
        </div>
      ) : null}

      {/* Live level & timer while recording */}
      {recording ? (
        <div className="stack" style={{ gap: 8 }}>
          <div className="spread">
            <span className="card-title">{elapsed}s recorded</span>
            <span className="caption">{remaining > 0 ? `~${remaining}s left` : "30s reached — wrap up anytime"}</span>
          </div>
          <div className="meter-track" aria-hidden="true">
            <div className="meter-fill" style={{ width: `${Math.max(4, level)}%` }} />
          </div>
          <p className="caption">
            {liveWpm != null ? `Pace: ~${liveWpm} WPM (est.)` : "Listening for your voice..."} · Calm pauses (&gt;1s): {livePauses}
          </p>
        </div>
      ) : null}

      {/* One clear Start baseline / Stop & save button */}
      {!recording ? (
        <button type="button" className="btn primary" onClick={startBaseline}>
          {saved ? `Record new ${targetSeconds}s snapshot` : `Start baseline (${targetSeconds}s)`}
        </button>
      ) : (
        <button type="button" className="btn primary" onClick={stopAndSave}>
          Stop &amp; save snapshot
        </button>
      )}

      {denied && error ? (
        <div className="card stack" role="alert">
          <p className="card-title">{mode === "video" ? "Camera or mic unavailable" : "Microphone unavailable"}</p>
          <p className="caption">{error}</p>
        </div>
      ) : error ? (
        <p className="caption">{error}</p>
      ) : null}

      {saved && !recording ? (
        <p className="caption" role="status">
          Before snapshot saved on this device. You can play it back in the Self-Check next.
        </p>
      ) : null}

      {canDefer && !saved && !recording && onDefer ? (
        <button type="button" className="btn ghost" onClick={onDefer}>
          Save for Day 2 or 3 instead
        </button>
      ) : null}
    </div>
  );
}
