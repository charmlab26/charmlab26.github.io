"use client";

import { useEffect, useRef, useState } from "react";
import { estimateWpm, countFillers } from "@/lib/coach";
import { rms, volumePercent, yinPitchHz } from "@/lib/audio-analysis";
import { melodyCue, pauseCue, takeRead, volumeCue } from "@/lib/voice-read";
import { uid } from "@/lib/dates";
import { saveTake } from "@/lib/idb";
import { getSpeechRecognition, speechSupported } from "@/lib/speech";
import type { TakeMeta, VoiceMetrics } from "@/lib/types";

type Props = {
  day: number | null;
  label?: string;
  onSaved?: (take: TakeMeta, metrics: VoiceMetrics) => void;
};

export function VoiceLab({ day, label = "Voice take", onSaved }: Props) {
  const [permission, setPermission] = useState<"idle" | "granted" | "denied">("idle");
  const [recording, setRecording] = useState(false);
  const [volume, setVolume] = useState(0);
  const [pitch, setPitch] = useState<number | null>(null);
  const [pitchRange, setPitchRange] = useState<number | null>(null);
  const [pauses, setPauses] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [metrics, setMetrics] = useState<VoiceMetrics | null>(null);
  const [error, setError] = useState("");

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number>(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const silenceMsRef = useRef(0);
  const inPauseRef = useRef(false);
  const pauseCountRef = useRef(0);
  const pitchMinRef = useRef<number | null>(null);
  const pitchMaxRef = useRef<number | null>(null);
  const volMinRef = useRef(1);
  const volMaxRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const transcriptRef = useRef("");

  useEffect(() => () => stopAll(), []);

  async function ensureMic() {
    if (streamRef.current) return streamRef.current;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setPermission("granted");
      startMeter(stream);
      return stream;
    } catch {
      setPermission("denied");
      setError("Microphone is off. You can still practice with the timer and prompts.");
      return null;
    }
  }

  function startMeter(stream: MediaStream) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    audioCtxRef.current = ctx;
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const data = new Float32Array(analyser.fftSize);
    let last = performance.now();

    const tick = () => {
      analyser.getFloatTimeDomainData(data);
      const level = rms(data);
      const now = performance.now();
      const dt = now - last;
      last = now;
      volMinRef.current = Math.min(volMinRef.current, level);
      volMaxRef.current = Math.max(volMaxRef.current, level);
      setVolume(volumePercent(level));
      const hz = yinPitchHz(data, ctx.sampleRate);
      setPitch(hz);
      if (hz) {
        pitchMinRef.current = pitchMinRef.current == null ? hz : Math.min(pitchMinRef.current, hz);
        pitchMaxRef.current = pitchMaxRef.current == null ? hz : Math.max(pitchMaxRef.current, hz);
        if (pitchMinRef.current != null && pitchMaxRef.current != null) {
          setPitchRange(pitchMaxRef.current - pitchMinRef.current);
        }
      }
      if (level < 0.02) {
        silenceMsRef.current += dt;
        if (!inPauseRef.current && silenceMsRef.current >= 1000) {
          inPauseRef.current = true;
          pauseCountRef.current += 1;
          setPauses(pauseCountRef.current);
        }
      } else {
        silenceMsRef.current = 0;
        inPauseRef.current = false;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  async function startRecording() {
    const stream = await ensureMic();
    if (!stream) return;
    chunksRef.current = [];
    pauseCountRef.current = 0;
    pitchMinRef.current = null;
    pitchMaxRef.current = null;
    volMinRef.current = 1;
    volMaxRef.current = 0;
    setPauses(0);
    setTranscript("");
    transcriptRef.current = "";
    setMetrics(null);
    try {
      if (typeof MediaRecorder === "undefined") throw new Error("MediaRecorder unsupported");
      const mime = ["audio/mp4", "audio/webm"].find((type) => {
        try {
          return MediaRecorder.isTypeSupported(type);
        } catch {
          return false;
        }
      });
      const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.start();
    } catch {
      recorderRef.current = null;
      setError("Recording isn't supported in this browser. You can still practice with the timer and prompts, then tap Mark complete.");
      return;
    }
    startedAtRef.current = Date.now();
    setRecording(true);

    const recognition = getSpeechRecognition();
    recognitionRef.current = recognition;
    if (recognition) {
      recognition.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i += 1) {
          text += event.results[i]?.[0]?.transcript ?? "";
        }
        transcriptRef.current = text.trim();
        setTranscript(transcriptRef.current);
      };
      try {
        recognition.start();
      } catch {
        /* already started */
      }
    }
  }

  async function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const blob = await new Promise<Blob>((resolve) => {
      const finish = () => resolve(new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" }));
      recorder.onstop = finish;
      const timeout = window.setTimeout(finish, 4000);
      recorder.addEventListener("stop", () => window.clearTimeout(timeout), { once: true });
      try {
        if (recorder.state === "inactive") finish();
        else recorder.stop();
      } catch {
        finish();
      }
    });
    recognitionRef.current?.stop();
    setRecording(false);
    const text = transcriptRef.current;
    const fillers = countFillers(text);
    const next: VoiceMetrics = {
      durationSec,
      pauseCount: pauseCountRef.current,
      volumeMin: volMinRef.current,
      volumeMax: volMaxRef.current,
      volumeRange: Math.max(0, volMaxRef.current - volMinRef.current),
      pitchMinHz: pitchMinRef.current,
      pitchMaxHz: pitchMaxRef.current,
      pitchRangeHz:
        pitchMinRef.current != null && pitchMaxRef.current != null
          ? pitchMaxRef.current - pitchMinRef.current
          : null,
      transcript: text,
      wpm: estimateWpm(text, durationSec),
      fillerCount: Object.values(fillers).reduce((sum, n) => sum + n, 0),
      fillers,
      speechSupported: speechSupported(),
    };
    setMetrics(next);
    const take: TakeMeta = {
      id: uid("audio"),
      kind: "audio",
      day,
      label,
      createdAt: new Date().toISOString(),
      mimeType: blob.type,
      durationSec,
    };
    try {
      await saveTake({ ...take, blob });
    } catch {
      setError("The take couldn't be stored on this device, but you can still mark this part complete.");
    }
    onSaved?.(take, next);
  }

  function stopAll() {
    cancelAnimationFrame(rafRef.current);
    recognitionRef.current?.stop();
    recorderRef.current?.state === "recording" && recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    audioCtxRef.current?.close().catch(() => undefined);
  }

  return (
    <div className="stack">
      <p className="privacy">100% Private — Stays on Your Device</p>
      <p className="caption">Record a short answer. Only you will see it. It stays on this phone.</p>
      {error && permission !== "denied" ? <p className="caption">{error}</p> : null}
      {permission === "denied" ? (
        <div className="card">
          <p className="card-title">Microphone unavailable</p>
          <p className="muted">{error || "You can still finish the block with the timer and on-screen prompt."}</p>
        </div>
      ) : null}
      <div className="card stack">
        <div className="spread">
          <span className="caption">Volume</span>
          <span className="caption voice-cue">{volumeCue(volume, recording || permission === "granted")}</span>
        </div>
        <div className="meter zone" aria-label="Live volume">
          <span style={{ width: `${volume}%` }} />
          <i className="zone-start" style={{ left: "8%" }} />
          <i className="zone-end" style={{ left: "70%" }} />
        </div>
        <p className="caption zone-label">Target zone: between the two marks, clear but not loud.</p>
        <div className="spread">
          <span className="caption">Melody</span>
          <span className="caption voice-cue">{melodyCue(pitchRange)}</span>
        </div>
        <div className="meter" aria-label="Pitch variation">
          <span style={{ width: `${Math.min(100, (pitchRange ?? 0) * 1.4)}%` }} />
        </div>
        <p className="caption">{pauseCue(pauses)}</p>
      </div>
      <div className="row">
        {!recording ? (
          <button className="btn primary" onClick={permission === "granted" ? startRecording : ensureMic}>
            {permission === "granted" ? "Start recording" : "Enable microphone"}
          </button>
        ) : (
          <button className="btn primary" onClick={stopRecording}>
            Stop and save
          </button>
        )}
      </div>
      {transcript ? (
        <div className="card">
          <p className="micro">Live transcript</p>
          <p>{transcript}</p>
        </div>
      ) : !speechSupported() ? (
        <p className="caption">Speech recognition is not available in this browser. Duration, pauses, and volume still work.</p>
      ) : null}
      {metrics ? (
        <div className="card stack">
          <p className="card-title">How that take landed</p>
          <dl className="voice-read">
            {takeRead(metrics).map((item) => (
              <div key={item.label} className="voice-read-row">
                <dt className="caption">{item.label}</dt>
                <dd>
                  <span>{item.value}</span>
                  {item.hint ? <span className="caption voice-hint">{item.hint}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
          <details className="voice-details">
            <summary className="caption">Show raw numbers</summary>
            <p className="caption">
              {metrics.durationSec}s · {metrics.pauseCount} pauses · volume range {metrics.volumeRange.toFixed(3)}
              {metrics.wpm ? ` · ${metrics.wpm} WPM` : ""} · {metrics.fillerCount} fillers
            </p>
          </details>
        </div>
      ) : null}
    </div>
  );
}
