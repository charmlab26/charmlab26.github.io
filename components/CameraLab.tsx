"use client";

import { useEffect, useRef, useState } from "react";
import { uid } from "@/lib/dates";
import { saveTake } from "@/lib/idb";
import type { TakeMeta } from "@/lib/types";

type Props = {
  day: number | null;
  label?: string;
  allowRetake?: boolean;
  prompt?: string;
  promptHidden?: boolean;
  onRevealPrompt?: () => void;
  onSaved?: (take: TakeMeta) => void;
};

export function CameraLab({
  day,
  label = "Camera take",
  allowRetake = true,
  prompt,
  promptHidden = false,
  onRevealPrompt,
  onSaved,
}: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startedAtRef = useRef(0);
  const [permission, setPermission] = useState<"idle" | "granted" | "denied">("idle");
  const [recording, setRecording] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => stopStream(), []);

  async function startPreview() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setPermission("granted");
    } catch {
      setPermission("denied");
      setError("The camera checks eye contact on your device. Nothing is uploaded. You can still practice with the prompt.");
    }
  }

  function stopStream() {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  }

  async function startRecording() {
    // Reveal the speaking prompt right away, even if the camera or recorder is unavailable.
    onRevealPrompt?.();
    if (!streamRef.current) await startPreview();
    if (!streamRef.current) return;
    chunksRef.current = [];
    try {
      if (typeof MediaRecorder === "undefined") throw new Error("MediaRecorder unsupported");
      const candidates = ["video/mp4", "video/webm;codecs=vp8,opus", "video/webm"];
      const mime = candidates.find((type) => {
        try {
          return MediaRecorder.isTypeSupported(type);
        } catch {
          return false;
        }
      });
      const recorder = mime
        ? new MediaRecorder(streamRef.current, { mimeType: mime })
        : new MediaRecorder(streamRef.current);
      recorderRef.current = recorder;
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.start();
    } catch {
      recorderRef.current = null;
      setError("Recording isn't supported in this browser. Your prompt is shown above — practice out loud, then tap Mark complete.");
      return;
    }
    startedAtRef.current = Date.now();
    setRecording(true);
    setSaved(false);
  }

  async function stopRecording() {
    const recorder = recorderRef.current;
    if (!recorder) return;
    const durationSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    const blob = await new Promise<Blob>((resolve) => {
      const finish = () => resolve(new Blob(chunksRef.current, { type: recorder.mimeType || "video/webm" }));
      recorder.onstop = finish;
      // Never hang if the browser doesn't fire "stop" (some mobile browsers misbehave).
      const timeout = window.setTimeout(finish, 4000);
      recorder.addEventListener("stop", () => window.clearTimeout(timeout), { once: true });
      try {
        if (recorder.state === "inactive") finish();
        else recorder.stop();
      } catch {
        finish();
      }
    });
    setRecording(false);
    const take: TakeMeta = {
      id: uid("video"),
      kind: "video",
      day,
      label,
      createdAt: new Date().toISOString(),
      mimeType: blob.type,
      durationSec,
    };
    try {
      await saveTake({ ...take, blob });
      setSaved(true);
      onSaved?.(take);
    } catch {
      setSaved(true);
      setError("The take couldn't be stored on this device, but you can still mark this part complete.");
      onSaved?.(take);
    }
  }

  return (
    <div className="stack">
      <p className="privacy">100% Private — Stays on Your Device</p>
      <p className="caption">The camera checks eye contact on your device. Nothing is uploaded.</p>
      {promptHidden ? (
        <div className="card">
          <p className="card-title">Prompt hidden until you start</p>
          <p className="muted">Do not rehearse. The prompt appears when recording begins.</p>
        </div>
      ) : prompt ? (
        <div className="card">
          <p className="micro">Prompt</p>
          <p>{prompt}</p>
        </div>
      ) : null}
      {permission === "denied" ? (
        <div className="card">
          <p className="card-title">Camera unavailable</p>
          <p className="muted">{error}</p>
        </div>
      ) : (
        <div className="camera-wrap">
          <video ref={videoRef} playsInline muted autoPlay />
          <div className="frame-guide" />
          <div className="eye-ring" aria-hidden="true" />
        </div>
      )}
      <div className="row">
        {permission !== "granted" ? (
          <button className="btn primary" onClick={startPreview}>
            Enable camera
          </button>
        ) : !recording ? (
          <button className="btn primary" onClick={startRecording} disabled={saved && !allowRetake}>
            {saved && !allowRetake ? "Take saved" : "Start recording"}
          </button>
        ) : (
          <button className="btn primary" onClick={stopRecording}>
            Stop and save
          </button>
        )}
      </div>
      {error && permission !== "denied" ? <p className="caption">{error}</p> : null}
      {saved ? <p className="caption">Saved on this device as {label}.</p> : null}
    </div>
  );
}
