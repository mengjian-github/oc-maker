"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { track } from "@/lib/shipsite-events";
import {
  DEFAULT_STATE,
  LAYERS,
  LAYER_MAP,
  SAMPLE_STATE,
  characterSheet,
  cloneState,
  drawCharacter,
  layerOptionLabel,
  lockedSummary,
  normalizeState,
  randomizeUnlocked,
  type CharacterState,
  type LayerId,
} from "@/lib/oc-studio";

const STORAGE_KEY = "oc-maker-state-v1";

function encodeState(state: CharacterState): string {
  const compact: Record<string, { o: string; c: string; t?: string; l: 0 | 1 }> = {};
  for (const layer of LAYERS) {
    const s = state[layer.id];
    compact[layer.id] = { o: s.option, c: s.color, t: s.trim, l: s.locked ? 1 : 0 };
  }
  const bytes = new TextEncoder().encode(JSON.stringify(compact));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function decodeState(token: string): CharacterState | null {
  try {
    const b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
    const json = JSON.parse(new TextDecoder().decode(bytes));
    const raw: Record<string, unknown> = {};
    for (const layer of LAYERS) {
      const c = (json as Record<string, { o?: string; c?: string; t?: string; l?: number }>)[
        layer.id
      ];
      if (c && typeof c === "object") {
        raw[layer.id] = {
          option: c.o,
          color: c.c,
          trim: c.t,
          locked: Boolean(c.l),
        };
      }
    }
    return normalizeState(raw);
  } catch {
    return null;
  }
}

function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export type OcStudioToolProps = {
  /** Alt text of the drawn character on the canvas stage. */
  canvasLabel: string;
};

export default function OcStudioTool({ canvasLabel }: OcStudioToolProps) {
  const [state, setState] = useState<CharacterState>(() => cloneState(DEFAULT_STATE));
  const [history, setHistory] = useState<CharacterState[]>([]);
  const [active, setActive] = useState<LayerId>("hair");
  const [status, setStatus] = useState("");
  const [hydrated, setHydrated] = useState(false);
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Restore from share link or local storage after mount.
  useEffect(() => {
    let restored: CharacterState | null = null;
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get("c");
      if (token) restored = decodeState(token);
      if (!restored) {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) restored = normalizeState(JSON.parse(saved));
      }
    } catch {
      restored = null;
    }
    if (restored) {
      setState(restored);
      setStatus("Restored your last character.");
    }
    setHydrated(true);
  }, []);

  // Persist to local storage.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* storage may be unavailable; the tool still works */
    }
  }, [state, hydrated]);

  // Draw the character whenever the state changes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawCharacter(ctx, state, canvas.width);
  }, [state]);

  const commit = useCallback((next: CharacterState, message?: string) => {
    setState((prev) => {
      setHistory((h) => [...h.slice(-49), cloneState(prev)]);
      return next;
    });
    if (message) setStatus(message);
    setDone(false);
  }, []);

  const updateLayer = useCallback(
    (id: LayerId, patch: Partial<CharacterState[LayerId]>, message?: string) => {
      const next = cloneState(state);
      next[id] = { ...next[id], ...patch };
      commit(next, message);
    },
    [state, commit],
  );

  const onRandomise = useCallback(() => {
    const next = randomizeUnlocked(state);
    const locked = lockedSummary(state);
    track("task_start", { capability: "oc-layer-studio" });
    commit(
      next,
      locked
        ? `Randomised the unlocked layers. ${locked}. Undo to go back.`
        : "Randomised all 7 layers. Undo to go back.",
    );
    track("task_complete", { capability: "oc-layer-studio" });
  }, [state, commit]);

  const onUndo = useCallback(() => {
    setHistory((h) => {
      if (!h.length) return h;
      const prev = h[h.length - 1];
      setState(prev);
      setStatus("Undone — back to the previous character.");
      setDone(false);
      return h.slice(0, -1);
    });
  }, []);

  const onReset = useCallback(() => {
    const base = cloneState(DEFAULT_STATE);
    commit(base, "Reset to the starting character.");
  }, [commit]);

  const onSample = useCallback(() => {
    commit(cloneState(SAMPLE_STATE), "Loaded the sample character. Undo to go back.");
  }, [commit]);

  const onDownloadPng = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) {
      setStatus("The canvas could not be drawn. Try reloading the page.");
      return;
    }
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png"),
      );
      if (!blob) {
        setStatus("The PNG could not be encoded. Try a smaller browser window or reload.");
        return;
      }
      downloadBlob(blob, "oc-transparent-1024.png");
      track("export", { format: "png", capability: "oc-layer-studio" });
      setStatus(
        `Saved oc-transparent-1024.png — ${state.hair.option === "none" ? "no hair" : layerOptionLabel("hair", state.hair.option)} · 1024×1024 transparent PNG.`,
      );
      setDone(true);
    } catch {
      setStatus("The download was blocked. Allow downloads for this page and try again.");
    }
  }, [state]);

  const onDownloadSheet = useCallback(() => {
    try {
      const text = characterSheet(state);
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      downloadBlob(blob, "oc-character-sheet.txt");
      track("export", { format: "txt", capability: "oc-layer-studio" });
      setStatus(
        `Saved oc-character-sheet.txt — the 7 layer settings and colours written out. ${
          history.length ? "Undo still works." : ""
        }`.trim(),
      );
      setDone(true);
    } catch {
      setStatus("The character sheet could not be saved. Try again.");
    }
  }, [state, history.length]);

  const onCopyLink = useCallback(async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("c", encodeState(state));
      await navigator.clipboard.writeText(url.toString());
      setStatus("Copied a link that reopens this exact character.");
    } catch {
      setStatus("The link could not be copied. Copy the address bar instead.");
    }
  }, [state]);

  const activeDef = LAYER_MAP[active];
  const activeState = state[active];
  const lockText = useMemo(() => lockedSummary(state), [state]);
  const statusText =
    status ||
    `${lockText ? `${lockText}.` : "No layers locked."} Pick a layer, change its shape or colour, or randomise the rest.`;

  return (
    <div
      className="oc-tool-root" data-tool-root=""
      data-capability="oc-layer-studio"
      data-operation="create-character"
      data-state={done ? "done" : "idle"}
      data-shipsite-manual-tasks
    >
      <div className="oc-workbench">
        <div className="oc-stage">
          <canvas
            ref={canvasRef}
            width={1024}
            height={1024}
            role="img"
            aria-label={canvasLabel}
          />
          <p className="oc-stage-cap">
            Transparent background · 1024 × 1024 px · drawn in your browser
          </p>
        </div>

        <div className="oc-panel">
          <div className="oc-tabs" role="tablist" aria-label="Character layers">
            {LAYERS.map((layer) => (
              <button
                key={layer.id}
                type="button"
                role="tab"
                className="oc-tab"
                aria-selected={active === layer.id}
                aria-controls="oc-layer-detail"
                data-layer-tab={layer.id}
                onClick={() => setActive(layer.id)}
              >
                {layer.name}
              </button>
            ))}
          </div>

          <div
            id="oc-layer-detail"
            className="oc-detail"
            role="tabpanel"
            data-layer={active}
          >
            <div className="oc-detail-head">
              <div>
                <h3>{activeDef.name}</h3>
                <p className="oc-detail-hint">{activeDef.hint}</p>
              </div>
              <button
                type="button"
                className="oc-lock"
                data-lock=""
                aria-pressed={activeState.locked}
                onClick={() =>
                  updateLayer(
                    active,
                    { locked: !activeState.locked },
                    activeState.locked
                      ? `${activeDef.name} unlocked — randomise can change it again.`
                      : `${activeDef.name} locked — randomise leaves it alone.`,
                  )
                }
              >
                {activeState.locked ? "Locked" : "Lock layer"}
              </button>
            </div>

            <p className="oc-group-label">Style</p>
            <div className="oc-chips">
              {activeDef.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="oc-chip"
                  aria-pressed={activeState.option === opt.id}
                  onClick={() =>
                    updateLayer(active, { option: opt.id }, `${activeDef.name}: ${opt.label}.`)
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <p className="oc-group-label">
              {active === "eyes" ? "Iris colour" : active === "body" || active === "face" ? "Skin tone" : "Colour"}
            </p>
            <div className="oc-swatches">
              {activeDef.colors.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="oc-swatch"
                  style={{ backgroundColor: c.hex }}
                  aria-label={c.label}
                  aria-pressed={activeState.color.toLowerCase() === c.hex.toLowerCase()}
                  onClick={() =>
                    updateLayer(active, { color: c.hex }, `${activeDef.name} colour: ${c.label}.`)
                  }
                />
              ))}
            </div>

            {activeDef.trimColors ? (
              <>
                <p className="oc-group-label">Trim colour</p>
                <div className="oc-swatches">
                  {activeDef.trimColors.map((c) => (
                    <button
                      key={`trim-${c.id}`}
                      type="button"
                      className="oc-swatch"
                      style={{ backgroundColor: c.hex }}
                      aria-label={`Trim ${c.label}`}
                      aria-pressed={
                        (activeState.trim ?? "").toLowerCase() === c.hex.toLowerCase()
                      }
                      onClick={() =>
                        updateLayer(
                          active,
                          { trim: c.hex },
                          `${activeDef.name} trim: ${c.label}.`,
                        )
                      }
                    />
                  ))}
                </div>
              </>
            ) : null}
          </div>

          <div className="oc-actions">
            <button type="button" className="oc-linkbtn" onClick={onRandomise}>
              Randomise rest
            </button>
            <button
              type="button"
              className="oc-linkbtn"
              onClick={onUndo}
              disabled={history.length === 0}
            >
              Undo
            </button>
            <button type="button" className="oc-linkbtn" onClick={onReset}>
              Reset
            </button>
            <button type="button" className="oc-linkbtn" onClick={onSample}>
              Try a sample
            </button>
          </div>

          <div className="oc-actions">
            <div className="ss-action">
              <button
                type="button"
                className="oc-btn oc-btn-primary ss-primary"
                data-primary=""
                data-primary-action=""
                data-tool-primary=""
                data-shipsite-primary=""
                data-tool-action="export"
                onClick={onDownloadPng}
              >
                Download transparent PNG
              </button>
            </div>
            <button type="button" className="oc-btn" onClick={onDownloadSheet}>
              Download character sheet
            </button>
            <button type="button" className="oc-linkbtn" onClick={onCopyLink}>
              Copy link to this character
            </button>
          </div>

          <div className="oc-status" data-tool-output role="status" aria-live="polite">
            {statusText}
          </div>
        </div>
      </div>
    </div>
  );
}
