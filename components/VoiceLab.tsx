"use client";

import { useEffect, useRef, useState } from "react";
import { estimateWpm, countFillers } from "@/lib/coach";
import { rms, SyllablePaceTracker, volumePercent, yinPitchHz } from "@/lib/audio-analysis";
import {
  melodyCue,
  PACE_MAX_WPM,
  PACE_MIN_WPM,
  paceBarPercent,
  paceZone,
  pauseCue,
  takeRead,
  VOLUME_CLEAR_MAX,
  VOLUME_CLEAR_MIN,
  volumeZone,
} from "@/lib/voice-read";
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
  const [liveWpm, setLiveWpm] = useState<number | null>(null);
  const [pitch, setPitch] = useState<number | null>(null);
  const [pitchRange, setPitchRange] = useState<number | null>(null);
  const [pauses, setPauses] = useState(0);
  const [activePauseSec, setActivePauseSec] = useState<number | null>(null);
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
  const hasSpokenRef = useRef(false);
  const pauseCountRef = useRef(0);
  const pitchMinRef = useRef<number | null>(null);
  const pitchMaxRef = useRef<number | null>(null);
  const volMinRef = useRef(1);
  const volMaxRef = useRef(0);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const transcriptRef = useRef("");
  const paceTrackerRef = useRef(new SyllablePaceTracker());
  const lastUiTickRef = useRef(0);

  useEffect(() => () => stopAll(), []);

  async function ensureMic() {
    if (streamRef.current) return streamRef.current;
    setError("");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      setPermission("granted");
      startMeter(stream);
      return stream;
    } catch {
      setPermission("denied");
      setError("Microphone is off. You can still practice with the timer, prompts, and breathing pacer.");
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
    paceTrackerRef.current.reset(last);
    hasSpokenRef.current = false;
    silenceMsRef.current = 0;
    inPauseRef.current = false;

    const tick = () => {
      analyser.getFloatTimeDomainData(data);
      const level = rms(data);
      const now = performance.now();
      const dt = Math.min(250, Math.max(0, now - last));
      last = now;

      volMinRef.current = Math.min(volMinRef.current, level);
      volMaxRef.current = Math.max(volMaxRef.current, level);
      const volPct = volumePercent(level);

      const estWpm = paceTrackerRef.current.push(level, now);

      if (level >= 0.02) {
        hasSpokenRef.current = true;
        silenceMsRef.current = 0;
        if (inPauseRef.current) {
          inPauseRef.current = false;
          setActivePauseSec(null);
        }
      } else if (hasSpokenRef.current) {
        silenceMsRef.current += dt;
        if (silenceMsRef.current >= 1000) {
          if (!inPauseRef.current) {
            inPauseRef.current = true;
            pauseCountRef.current += 1;
            setPauses(pauseCountRef.current);
          }
          setActivePauseSec(Math.round((silenceMsRef.current / 1000) * 10) / 10);
        }
      }

      // Throttle React state updates to ~15 fps so mobile stays smooth
      if (now - lastUiTickRef.current >= 65) {
        lastUiTickRef.current = now;
        setVolume(volPct);

        // Prefer live transcript WPM if we have >=4 words during recording; otherwise syllable-peak estimate
        const spokenWords = transcriptRef.current.trim().split(/\s+/).filter(Boolean).length;
        const elapsedSec = startedAtRef.current > 0 ? (now - startedAtRef.current) / 1000 : 0;
        if (spokenWords >= 4 && elapsedSec >= 2) {
          setLiveWpm(Math.round((spokenWords / elapsedSec) * 60));
        } else {
          setLiveWpm(estWpm);
        }

        const hz = yinPitchHz(data, ctx.sampleRate);
        setPitch(hz);
        if (hz) {
          pitchMinRef.current = pitchMinRef.current == null ? hz : Math.min(pitchMinRef.current, hz);
          pitchMaxRef.current = pitchMaxRef.current == null ? hz : Math.max(pitchMaxRef.current, hz);
          if (pitchMinRef.current != null && pitchMaxRef.current != null) {
            setPitchRange(pitchMaxRef.current - pitchMinRef.current);
          }
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }

  function stopAll() {
    cancelAnimationFrame(rafRef.current);
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
  }

  async function startRecording() {
    const stream = await ensureMic();
    if (!stream) return;
    setMetrics(null);
    setTranscript("");
    transcriptRef.current = "";
    setPauses(0);
    setActivePauseSec(null);
    setLiveWpm(null);
    pauseCountRef.current = 0;
    silenceMsRef.current = 0;
    inPauseRef.current = false;
    hasSpokenRef.current = false;
    pitchMinRef.current = null;
    pitchMaxRef.current = null;
    setPitchRange(null);
    volMinRef.current = 1;
    volMaxRef.current = 0;
    chunksRef.current = [];
    startedAtRef.current = performance.now();
    paceTrackerRef.current.reset(startedAtRef.current);

    const rec = getSpeechRecognition();
    recognitionRef.current = rec;
    if (rec) {
      rec.onresult = (event) => {
        let text = "";
        for (let i = 0; i < event.results.length; i += 1) {
          text += (event.results[i]?.[0]?.transcript ?? "") + " ";
        }
        transcriptRef.current = text.trim();
        setTranscript(transcriptRef.current);
      };
      try {
        rec.start();
      } catch {
        /* already started */
      }
    }

    if (typeof MediaRecorder !== "undefined") {
      try {
        const mimeType = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "";
        const rec = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
        rec.ondataavailable = (event) => {
          if (event.data.size > 0) chunksRef.current.push(event.data);
        };
        rec.onstop = () => void finishRecording(rec.mimeType || "audio/webm");
        rec.start();
        recorderRef.current = rec;
      } catch {
        recorderRef.current = null;
      }
    }
    setRecording(true);
  }

  function stopRecording() {
    setRecording(false);
    setActivePauseSec(null);
    recognitionRef.current?.stop();
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    } else {
      void finishRecording("audio/webm");
    }
  }

  async function finishRecording(mimeType: string) {
    const durationSec = Math.max(1, Math.round((performance.now() - startedAtRef.current) / 1000));
    const text = transcriptRef.current.trim();
    const fillers = countFillers(text);
    const transcriptWpm = estimateWpm(text, durationSec);
    const estimatedWpm = paceTrackerRef.current.currentWpm();
    const finalWpm = transcriptWpm ?? estimatedWpm;
    const wpmSource: "transcript" | "estimate" | undefined =
      transcriptWpm != null ? "transcript" : estimatedWpm != null ? "estimate" : undefined;

    const pitchMinHz = pitchMinRef.current ? Math.round(pitchMinRef.current) : null;
    const pitchMaxHz = pitchMaxRef.current ? Math.round(pitchMaxRef.current) : null;
    const result: VoiceMetrics = {
      durationSec,
      pauseCount: pauseCountRef.current,
      volumeMin: volMinRef.current === 1 ? 0 : Number(volMinRef.current.toFixed(3)),
      volumeMax: Number(volMaxRef.current.toFixed(3)),
      volumeRange: Number(Math.max(0, volMaxRef.current - (volMinRef.current === 1 ? 0 : volMinRef.current)).toFixed(3)),
      pitchMinHz,
      pitchMaxHz,
      pitchRangeHz: pitchMinHz != null && pitchMaxHz != null ? pitchMaxHz - pitchMinHz : null,
      transcript: text,
      wpm: finalWpm,
      wpmSource,
      fillerCount: Object.values(fillers).reduce((sum, n) => sum + n, 0),
      fillers,
      speechSupported: speechSupported(),
    };
    setMetrics(result);

    const take: TakeMeta = {
      id: uid("audio"),
      kind: "audio",
      day,
      label,
      createdAt: new Date().toISOString(),
      mimeType,
      durationSec,
    };
    if (chunksRef.current.length > 0) {
      const blob = new Blob(chunksRef.current, { type: mimeType });
      try {
        await saveTake({ ...take, blob });
      } catch {
        setError("Saved metrics locally, but audio storage is full or unavailable.");
      }
    }
    onSaved?.(take, result);
  }

  const micActive = permission === "granted";
  const pace = paceZone(liveWpm, micActive);
  const pacePos = paceBarPercent(liveWpm);
  const vol = volumeZone(volume, micActive);
  const paceBandLeft = paceBarPercent(PACE_MIN_WPM);
  const paceBandWidth = paceBarPercent(PACE_MAX_WPM) - paceBandLeft;

  return (
    <div className="stack">
      <p className="privacy">100% Private — Stays on Your Device</p>

      {permission === "denied" ? (
        <div className="card stack" role="status" data-mic-fallback="true">
          <p className="card-title">Microphone is off</p>
          <p className="muted">
            {error || "You can still practice with the timer, prompts, and breathing pacer."}
          </p>
          <p className="caption">
            Want live voice zones later? Allow microphone access in your browser settings and tap Try again.
          </p>
          <div className="row">
            <button type="button" className="btn" onClick={() => void ensureMic()}>
              Try microphone again
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="card stack voice-zones" data-voice-zones="true">
            {/* Pace target zone */}
            <div className="zone-block">
              <div className="spread">
                <span className="micro">Pace (est.)</span>
                <span className={`zone-status ${pace.status}`}>{pace.text}</span>
              </div>
              <div className="zone-bar" aria-label={`Estimated pace: ${pace.text}`}>
                <div
                  className="zone-target"
                  style={{ left: `${paceBandLeft}%`, width: `${paceBandWidth}%` }}
                  title="Calm target zone: 120–160 WPM"
                />
                {liveWpm != null ? (
                  <div className={`zone-marker ${pace.status}`} style={{ left: `${pacePos}%` }} />
                ) : null}
              </div>
              <div className="spread zone-scale">
                <span>Slow</span>
                <span className="zone-target-label">Calm zone · 120–160 WPM</span>
                <span>Fast</span>
              </div>
            </div>

            {/* Volume clear zone */}
            <div className="zone-block">
              <div className="spread">
                <span className="micro">Volume</span>
                <span className={`zone-status ${vol.status}`}>{vol.text}</span>
              </div>
              <div className="zone-bar" aria-label={`Volume: ${vol.text}`}>
                <div
                  className="zone-target"
                  style={{
                    left: `${VOLUME_CLEAR_MIN}%`,
                    width: `${VOLUME_CLEAR_MAX - VOLUME_CLEAR_MIN}%`,
                  }}
                  title="Clear volume zone"
                />
                <div className={`zone-fill ${vol.status}`} style={{ width: `${volume}%` }} />
                {micActive ? (
                  <div className={`zone-marker ${vol.status}`} style={{ left: `${volume}%` }} />
                ) : null}
              </div>
              <div className="spread zone-scale">
                <span>Soft</span>
                <span className="zone-target-label">Clear zone</span>
                <span>Loud</span>
              </div>
            </div>

            {/* Positive >1s pause highlight */}
            <div className={`pause-banner ${activePauseSec != null ? "active" : pauses > 0 ? "logged" : ""}`} role="status">
              <span className="pause-dot" aria-hidden="true" />
              <div className="stack" style={{ gap: 2 }}>
                <span className="pause-title">
                  {activePauseSec != null
                    ? `Good pause — letting the thought land (${activePauseSec.toFixed(1)}s)`
                    : pauseCue(pauses)}
                </span>
                <span className="caption">
                  {activePauseSec != null
                    ? "A quiet beat over 1 second signals calm confidence."
                    : "Silences past 1 second highlight here as calm pauses."}
                </span>
              </div>
            </div>

            {/* Melody read */}
            <div className="spread">
              <span className="micro">Melody</span>
              <span className="caption">{pitch ? melodyCue(pitchRange) : "Waiting for your voice"}</span>
            </div>

            <p className="caption">
              Live pace and volume are on-device estimates from your microphone — use them as a calm guide, not a score.
            </p>
          </div>

          <div className="row">
            {permission !== "granted" ? (
              <button type="button" className="btn primary" onClick={() => void ensureMic()}>
                Enable microphone
              </button>
            ) : !recording ? (
              <button type="button" className="btn primary" onClick={() => void startRecording()}>
                Start recording
              </button>
            ) : (
              <button type="button" className="btn primary" onClick={stopRecording}>
                Stop and save take
              </button>
            )}
          </div>
        </>
      )}

      {error && permission !== "denied" ? <p className="caption">{error}</p> : null}

      {transcript ? (
        <div className="card">
          <p className="micro">Live transcript (on device)</p>
          <p>{transcript}</p>
        </div>
      ) : null}

      {metrics ? (
        <div className="card stack">
          <p className="micro">Your take</p>
          <div className="voice-reads">
            {takeRead(metrics).map((item) => (
              <div key={item.label} className="voice-read">
                <span className="caption">{item.label}</span>
                <strong>{item.value}</strong>
                {item.hint ? <span className="caption">{item.hint}</span> : null}
              </div>
            ))}
          </div>
          {!metrics.speechSupported ? (
            <p className="caption">Live transcription isn’t available in this browser — pace is estimated from speech rhythm on your device.</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
