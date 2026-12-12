"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Mafs, Coordinates, Plot, Point, Polygon, Line } from "mafs";
import { RotateCcw, Sliders, Info, AlertCircle, Sparkles, Maximize2, Minimize2 } from "lucide-react";
import MathText from "@/components/common/MathText";
import Tooltip from "@/components/common/Tooltip";
import { useSnackbar } from "@/components/common/SnackbarContext";

const EQUATION_PRESETS = [
  { label: "ax² + b", expr: "a * x^2 + b" },
  { label: "sin(ax) + b", expr: "sin(a * x) + b" },
  { label: "eˣ + b", expr: "exp(x) + b" },
  { label: "ax + b", expr: "a * x + b" },
  { label: "1/(x-a)", expr: "1 / (x - a)" },
];

/**
 * Safely compiles a math expression string (e.g. "a * x^2 + b" or "sin(a * x) + b")
 * into a function (x, params) => number.
 */
function compileExpression(expr) {
  if (!expr || typeof expr !== "string") return null;

  const normalized = expr
    .replace(/\^/g, "**")
    .replace(/\bpi\b/gi, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(
      /\b(sin|cos|tan|abs|sqrt|exp|log|pow|floor|ceil|round|min|max)\b/g,
      "Math.$1"
    );

  if (/[;{}\[\]=`"'\\]/.test(expr)) {
    return null;
  }

  try {
    // eslint-disable-next-line no-new-func
    const fn = new Function(
      "x",
      "params",
      `
      const { a = 1, b = 0, c = 0, x0 = 0, epsilon = 0.5, delta = 0.5 } = params;
      with (params) {
        return (${normalized});
      }
      `
    );
    const testVal = fn(1, {});
    if (typeof testVal !== "number") return null;
    return fn;
  } catch {
    return null;
  }
}

export default function GraphLab({ graphConfig }) {
  const sliders = graphConfig?.sliders || [];

  const getInitialParams = useMemo(() => {
    const obj = {};
    sliders.forEach((s) => {
      obj[s.variable] = s.default ?? 0;
    });
    return obj;
  }, [sliders]);

  const [params, setParams] = useState(getInitialParams);
  const [equation, setEquation] = useState(
    graphConfig?.defaultEquation || "x^2"
  );

  useEffect(() => {
    setParams(getInitialParams);
    setEquation(graphConfig?.defaultEquation || "x^2");
  }, [graphConfig, getInitialParams]);

  const compiledFn = useMemo(() => compileExpression(equation), [equation]);

  const hasEpsilonDelta =
    typeof params.epsilon === "number" && typeof params.delta === "number";
  const x0 = typeof params.x0 === "number" ? params.x0 : 1;

  const limitL = useMemo(() => {
    if (!compiledFn) return NaN;
    try {
      const val = compiledFn(x0, params);
      return Number.isFinite(val) ? val : NaN;
    } catch {
      return NaN;
    }
  }, [compiledFn, x0, params]);

  const epsilonDeltaValid = useMemo(() => {
    if (!hasEpsilonDelta || !compiledFn || !Number.isFinite(limitL)) return null;
    const samples = 40;
    const d = params.delta;
    const eps = params.epsilon;
    for (let i = 1; i < samples; i++) {
      const x = x0 - d + (2 * d * i) / samples;
      try {
        const y = compiledFn(x, params);
        if (!Number.isFinite(y) || Math.abs(y - limitL) >= eps) {
          return false;
        }
      } catch {
        return false;
      }
    }
    return true;
  }, [hasEpsilonDelta, compiledFn, limitL, x0, params]);

  const handleSliderChange = (variable, value) => {
    setParams((prev) => ({ ...prev, [variable]: parseFloat(value) }));
  };

  const { showSnackbar } = useSnackbar();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [graphHeight, setGraphHeight] = useState(430);

  useEffect(() => {
    const updateSize = () => {
      if (isFullscreen) {
        setGraphHeight(Math.max(320, window.innerHeight - 130));
      } else {
        setGraphHeight(window.innerWidth < 640 ? 280 : 430);
      }
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, [isFullscreen]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isFullscreen]);

  const handleReset = () => {
    setParams(getInitialParams);
    setEquation(graphConfig?.defaultEquation || "x^2");
    showSnackbar({
      message: "បានកំណត់ក្រាប និងប៉ារ៉ាម៉ែត្រឡើងវិញ",
      type: "info",
    });
  };

  if (!graphConfig) {
    return (
      <div className="surface-card rounded-[24px] p-10 text-center text-[#47010d] font-medium">
        មិនទាន់មានក្រាបអន្តរកម្មសម្រាប់មេរៀននេះទេ។
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
      {/* Left/Top Bento Tile (8 cols): Interactive Mafs Graph */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <div
          className={`surface-card-elevated p-3.5 sm:p-5 transition-all ${
            isFullscreen
              ? "fixed inset-0 z-[9990] flex flex-col rounded-none bg-white dark:bg-[#12090c] p-3 sm:p-5"
              : "rounded-[24px]"
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3 px-1">
            <div className="flex items-center gap-2.5">
              <span
                className={`inline-flex h-2.5 w-2.5 rounded-full ${
                  compiledFn ? "bg-[#009b5e]" : "bg-[#db073d]"
                }`}
              />
              <span className="text-sm font-bold text-[#160002]">
                ក្រាបអនុគមន៍{" "}
                <code className="rounded-lg bg-[var(--md-sys-color-surface-container-low)] border border-[var(--md-sys-color-outline-variant)] px-2 py-0.5 font-mono text-xs sm:text-sm text-[#0085dd]">
                  f(x) = {equation}
                </code>
              </span>
            </div>

            <div className="flex items-center gap-2">
              {hasEpsilonDelta && Number.isFinite(limitL) && (
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold shadow-2xs ${
                    epsilonDeltaValid
                      ? "bg-[#009b5e] text-white"
                      : "bg-[#db073d] text-white"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-white" />
                  {epsilonDeltaValid
                    ? "លក្ខខណ្ឌ |f(x) - L| < ε ត្រូវបានផ្ទៀងផ្ទាត់!"
                    : "δ ធំពេក៖ ក្រាបចេញក្រៅដែន ε"}
                </div>
              )}

              <Tooltip
                label={isFullscreen ? "ចេញពីពេញអេក្រង់ (Esc)" : "ពង្រីកក្រាបពេញអេក្រង់"}
                position="left"
              >
                <button
                  type="button"
                  onClick={() => setIsFullscreen((v) => !v)}
                  aria-label={isFullscreen ? "ចេញពីពេញអេក្រង់" : "ពង្រីកក្រាបពេញអេក្រង់"}
                  className="md-state-layer inline-flex min-h-[44px] min-w-[44px] sm:min-h-0 sm:min-w-0 sm:h-8 sm:w-8 items-center justify-center rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-[#160002] hover:bg-[var(--md-sys-color-primary-container)] hover:text-[#db073d] active:scale-95 transition cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
              </Tooltip>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[var(--md-sys-color-outline-variant)] bg-white flex-1">
            <Mafs
              height={graphHeight}
              viewBox={{ x: [-5, 5], y: [-4, 6] }}
              zoom={true}
              pan={true}
            >
              <Coordinates.Cartesian subdivisions={2} />

              {/* Epsilon horizontal band (Split-Complementary Green #009b5e) */}
              {hasEpsilonDelta && Number.isFinite(limitL) && (
                <Polygon
                  points={[
                    [-20, limitL - params.epsilon],
                    [20, limitL - params.epsilon],
                    [20, limitL + params.epsilon],
                    [-20, limitL + params.epsilon],
                  ]}
                  color="#009b5e"
                  fillOpacity={0.14}
                  strokeOpacity={0.5}
                  strokeStyle="dashed"
                />
              )}

              {/* Delta vertical band (Complementary Teal #0097a8) */}
              {hasEpsilonDelta && Number.isFinite(limitL) && (
                <Polygon
                  points={[
                    [x0 - params.delta, -20],
                    [x0 + params.delta, -20],
                    [x0 + params.delta, 20],
                    [x0 - params.delta, 20],
                  ]}
                  color="#0097a8"
                  fillOpacity={0.14}
                  strokeOpacity={0.5}
                  strokeStyle="dashed"
                />
              )}

              {/* Function Plot (Split-Complementary Blue #0085dd) */}
              {compiledFn && (
                <Plot.OfX
                  y={(x) => {
                    try {
                      const val = compiledFn(x, params);
                      return Number.isFinite(val) ? val : NaN;
                    } catch {
                      return NaN;
                    }
                  }}
                  color="#0085dd"
                  weight={3}
                />
              )}

              {/* Target Point (x0, L) and guide lines */}
              {hasEpsilonDelta && Number.isFinite(limitL) && (
                <>
                  <Line.Segment
                    point1={[x0, 0]}
                    point2={[x0, limitL]}
                    style="dashed"
                    color="#47010d"
                    opacity={0.55}
                  />
                  <Line.Segment
                    point1={[0, limitL]}
                    point2={[x0, limitL]}
                    style="dashed"
                    color="#47010d"
                    opacity={0.55}
                  />
                  <Point
                    x={x0}
                    y={limitL}
                    color={epsilonDeltaValid ? "#009b5e" : "#db073d"}
                  />
                </>
              )}
            </Mafs>
          </div>

          <p className="mt-2.5 text-xs font-medium text-[#47010d] px-1">
            ព័ត៌មានជំនួយ៖ អ្នកអាចអូសក្រាបដើម្បីផ្លាស់ទី ឬប្រើកង់ម៉ៅ (Scroll) ដើម្បីពង្រីក/បង្រួម។
          </p>
        </div>

        {/* Instructions Bento Banner (M3 Secondary Container) */}
        {graphConfig.instructionsKh && (
          <div className="rounded-2xl border border-[#0097a8]/30 bg-[var(--md-sys-color-secondary-container)] p-4 flex items-start gap-3 text-[var(--md-sys-color-on-secondary-container)]">
            <Info className="h-5 w-5 text-[#0097a8] shrink-0 mt-0.5" />
            <div className="text-sm md:text-base font-medium khmer-prose">
              <MathText text={graphConfig.instructionsKh} />
            </div>
          </div>
        )}
      </div>

      {/* Right Bento Stack (4 cols): Modular Equation, Presets, Sliders & Readout */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        {/* Bento Tile 1: Equation & Quick Presets */}
        <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-[#160002]">
              <Sliders className="h-4 w-4 text-[#db073d]" />
              សមីការ និងគំរូរហ័ស
            </h3>
            <Tooltip label="កំណត់ប៉ារ៉ាម៉ែត្រឡើងវិញ" position="top">
              <button
                type="button"
                onClick={handleReset}
                aria-label="កំណត់ប៉ារ៉ាម៉ែត្រឡើងវិញ"
                className="md-state-layer inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] active:scale-95 transition cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>

          {/* Equation Input (M3 Outlined Field) */}
          <div>
            <label className="block text-xs font-bold text-[#47010d] mb-1.5">
              សមីការអនុគមន៍ f(x)
            </label>
            <input
              type="text"
              value={equation}
              onChange={(e) => setEquation(e.target.value)}
              className="w-full rounded-xl border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] px-3.5 py-2.5 font-mono text-sm font-semibold text-[#160002] focus:border-[#db073d] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#db073d]/20 transition"
              placeholder="ឧ. a * x^2 + b"
            />
            {!compiledFn && (
              <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-[#db073d]">
                <AlertCircle className="h-3.5 w-3.5" />
                សមីការមិនត្រឹមត្រូវ (ឧ. ប្រើ a * x^2 + b ឬ sin(x))
              </p>
            )}
          </div>

          {/* M3 Preset Chips for Instant IxD Exploration */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-[11px] font-bold text-[#7e021f]">
              <Sparkles className="h-3 w-3 text-[#db073d]" />
              <span>គំរូអនុគមន៍រហ័ស៖</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EQUATION_PRESETS.map((preset) => {
                const isCurrent = equation.trim() === preset.expr;
                return (
                  <button
                    key={preset.expr}
                    type="button"
                    onClick={() => setEquation(preset.expr)}
                    className={`md-state-layer inline-flex h-7 items-center rounded-lg px-2.5 font-mono text-[11px] font-bold transition cursor-pointer ${
                      isCurrent
                        ? "bg-[var(--md-sys-color-primary-container)] text-[var(--md-sys-color-on-primary-container)] border border-[#db073d]/30"
                        : "border border-[var(--md-sys-color-outline-variant)] bg-[var(--md-sys-color-surface-container-low)] text-[#47010d] hover:border-[#db073d]/40"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bento Tile 2: Interactive Parameter Sliders */}
        {sliders.length > 0 && (
          <div className="surface-card rounded-[24px] p-4 sm:p-5 space-y-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[#7e021f]">
              ប៉ារ៉ាម៉ែត្រ (Sliders)
            </div>
            {sliders.map((slider) => {
              const currentVal = params[slider.variable] ?? slider.default ?? 0;
              return (
                <div key={slider.variable} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-bold text-[#160002]">
                      {slider.label || slider.variable}
                    </span>
                    <span className="rounded-lg bg-[var(--md-sys-color-primary-container)] border border-[#fdbcbc]/70 px-2 py-0.5 font-mono text-xs font-bold text-[var(--md-sys-color-on-primary-container)]">
                      {slider.variable} ={" "}
                      {Number(currentVal).toFixed(2).replace(/\.00$/, "")}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={currentVal}
                    onChange={(e) =>
                      handleSliderChange(slider.variable, e.target.value)
                    }
                    className="md-slider"
                  />
                  <div className="flex justify-between text-[11px] font-mono font-semibold text-[#620116]">
                    <span>{slider.min}</span>
                    <span>{slider.max}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Bento Tile 3: Live Readout for Epsilon-Delta */}
        {hasEpsilonDelta && Number.isFinite(limitL) && (
          <div className="rounded-[24px] bg-[var(--md-sys-color-primary-container)]/75 border border-[#fdbcbc] p-4 text-xs space-y-2">
            <div className="font-bold text-[var(--md-sys-color-on-primary-container)]">
              តម្លៃគណនាបច្ចុប្បន្ន (ε-δ Readout)៖
            </div>
            <div className="flex justify-between font-mono font-semibold text-[#160002]">
              <span>x₀ = {x0.toFixed(2)}</span>
              <span>L = f(x₀) = {limitL.toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-mono font-semibold text-[#009b5e]">
              <span>(L - ε, L + ε)</span>
              <span>
                ({(limitL - params.epsilon).toFixed(2)},{" "}
                {(limitL + params.epsilon).toFixed(2)})
              </span>
            </div>
            <div className="flex justify-between font-mono font-semibold text-[#0097a8]">
              <span>(x₀ - δ, x₀ + δ)</span>
              <span>
                ({(x0 - params.delta).toFixed(2)},{" "}
                {(x0 + params.delta).toFixed(2)})
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
