"use client";

import React, { useState, useEffect, useLayoutEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Maximize2,
  Minimize2,
  MousePointer,
  PenTool,
  Eraser,
  Undo2,
  Gauge,
  FileDown,
  Sparkles,
  Trash2,
  StickyNote,
  Target,
  Lightbulb,
  BookOpen,
  CheckCircle2,
  HelpCircle,
  Eye,
  EyeOff,
  LayoutGrid,
  Wand2,
  Scan,
  X,
  Presentation,
} from "lucide-react";
import MathText from "@/components/common/MathText";
import SlideGraph from "@/components/lesson-tabs/SlideGraph";

// Reference 16:9 design width (used purely for native font-size / em proportionality — NO CSS transform scaling!)
const DESIGN_W = 1120;

const PEN_COLORS = [
  { id: "crimson", value: "#db073d", label: "ក្រហមដិត" },
  { id: "teal", value: "#0097a8", label: "ខៀវបៃតង" },
  { id: "amber", value: "#b95a00", label: "ទឹកក្រូច" },
  { id: "ink", value: "#160002", label: "ខ្មៅទឹកប៊ិច" },
];

const PEN_WIDTHS = [
  { id: "thin", value: 2, dot: "h-1.5 w-1.5", label: "ស្តើង (2px)" },
  { id: "medium", value: 4, dot: "h-2.5 w-2.5", label: "មធ្យម (4px)" },
  { id: "thick", value: 7, dot: "h-3.5 w-3.5", label: "ក្រាស់ (7px)" },
  { id: "bold", value: 12, dot: "h-4.5 w-4.5", label: "ធំ (12px)" },
];

const TRANSITION_STYLES = [
  { id: "glide", labelKh: "រំអិលទំនើប", shortKh: "រំអិល" },
  { id: "zoom", labelKh: "ពង្រីករលោង", shortKh: "ពង្រីក" },
  { id: "fade", labelKh: "រលាយស្ងប់ស្ងាត់", shortKh: "រលាយ" },
  { id: "flip", labelKh: "បង្វិល 3D", shortKh: "3D" },
];

const SLIDE_TYPE_META = {
  title: {
    label: "ចំណងជើងមេរៀន",
    bg: "bg-gradient-to-r from-[#db073d] to-[#9c0329]",
    softBg: "bg-[#fff2f3] dark:bg-[#2a121b] border-[#fdbcbc] dark:border-[#6a3342]",
    accent: "from-[#db073d] via-[#cc1a8b] to-[#7950ee]",
    glow: "rgba(219, 7, 61, 0.24)",
    dotColor: "#db073d",
    icon: Presentation,
  },
  objective: {
    label: "គោលបំណងសិក្សា",
    bg: "bg-[#0085dd]",
    softBg: "bg-[#0085dd]/8 border-[#0085dd]/30",
    accent: "from-[#0085dd] via-[#0097a8] to-[#db073d]",
    glow: "rgba(0, 133, 221, 0.22)",
    dotColor: "#0085dd",
    icon: Target,
  },
  intuition: {
    label: "គោលគំនិត (Concept)",
    bg: "bg-[#0097a8]",
    softBg: "bg-[#0097a8]/8 border-[#0097a8]/30",
    accent: "from-[#0097a8] via-[#0085dd] to-[#009b5e]",
    glow: "rgba(0, 151, 168, 0.22)",
    dotColor: "#0097a8",
    icon: Lightbulb,
  },
  definition: {
    label: "និយមន័យ និងទ្រឹស្តីបទ",
    bg: "bg-[#db073d]",
    softBg: "bg-[#ffe9e8]/80 border-[#fdbcbc]",
    accent: "from-[#db073d] via-[#cc1a8b] to-[#0097a8]",
    glow: "rgba(219, 7, 61, 0.22)",
    dotColor: "#db073d",
    icon: BookOpen,
  },
  example: {
    label: "លំហាត់គំរូក្នុងថ្នាក់",
    bg: "bg-[#009b5e]",
    softBg: "bg-[#009b5e]/8 border-[#009b5e]/30",
    accent: "from-[#009b5e] via-[#0097a8] to-[#0085dd]",
    glow: "rgba(0, 155, 94, 0.22)",
    dotColor: "#009b5e",
    icon: CheckCircle2,
  },
  practice: {
    label: "លំហាត់អនុវត្តន៍សម្រាប់និស្សិត",
    bg: "bg-[#b95a00]",
    softBg: "bg-[#b95a00]/8 border-[#b95a00]/30",
    accent: "from-[#b95a00] via-[#db073d] to-[#cc1a8b]",
    glow: "rgba(185, 90, 0, 0.22)",
    dotColor: "#b95a00",
    icon: HelpCircle,
  },
  summary: {
    label: "សង្ខេប និងចំណុចគួរប្រយ័ត្ន",
    bg: "bg-[#7950ee]",
    softBg: "bg-[#7950ee]/8 border-[#7950ee]/30",
    accent: "from-[#7950ee] via-[#db073d] to-[#0097a8]",
    glow: "rgba(121, 80, 238, 0.22)",
    dotColor: "#7950ee",
    icon: Sparkles,
  },
};

function drawStrokesOnCanvas(canvas, strokes = [], dpr = 1) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  if (!strokes.length || w === 0 || h === 0) return;

  for (const stroke of strokes) {
    const pts = stroke.points || [];
    if (pts.length === 0) continue;

    ctx.save();
    ctx.globalCompositeOperation = stroke.isEraser ? "destination-out" : "source-over";
    ctx.strokeStyle = stroke.color || "#db073d";
    ctx.fillStyle = stroke.color || "#db073d";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (pts.length === 1) {
      const p0 = pts[0];
      ctx.beginPath();
      ctx.arc(
        p0.nx * w,
        p0.ny * h,
        ((p0.w || stroke.baseWidth || 3) * dpr) / 2,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.restore();
      continue;
    }

    for (let i = 1; i < pts.length; i++) {
      const p0 = pts[i - 1];
      const p1 = pts[i];
      ctx.beginPath();
      ctx.moveTo(p0.nx * w, p0.ny * h);
      ctx.lineTo(p1.nx * w, p1.ny * h);
      ctx.lineWidth = (p1.w || stroke.baseWidth || 3) * dpr;
      ctx.stroke();
    }
    ctx.restore();
  }
}

function renderSlideStrokesToDataUrl(strokes = [], width = 1920, height = 1080) {
  if (!strokes || strokes.length === 0 || typeof document === "undefined") return null;
  const offscreen = document.createElement("canvas");
  offscreen.width = width;
  offscreen.height = height;
  drawStrokesOnCanvas(offscreen, strokes, width / DESIGN_W);
  return offscreen.toDataURL("image/png");
}

/**
 * Vector-Sharp Single-Page 16:9 PDF Print Slide:
 * Uses native em-based font scaling (ZERO CSS transform: scale!) so exported PDF text
 * and KaTeX formulas remain 100% vector-sharp AND fit strictly on 1 A4 landscape page.
 */
function PrintSlidePage({
  slide,
  idx,
  totalSlides,
  lessonTitle,
  includeNotes,
  overlayImg,
}) {
  const frameRef = useRef(null);
  const innerRef = useRef(null);
  const [innerScale, setInnerScale] = useState(1);

  const meta = SLIDE_TYPE_META[slide.slideType] || SLIDE_TYPE_META.definition;
  const MetaIcon = meta.icon;
  const isTitleSlide = slide.slideType === "title";
  const hasNotes = Boolean(includeNotes && slide.teacherNotes);

  // Exact 16:9 frame inside A4 Landscape (297mm x 209.5mm):
  // Without notes: 279mm x 156.94mm (~1054px x 593px)
  // With notes:    256mm x 144.00mm (~968px  x 544px)
  const frameWidthMm = hasNotes ? 256 : 279;
  const frameHeightMm = hasNotes ? 144 : 156.94;
  const refFramePx = hasNotes ? 967.56 : 1054.49;
  const baseFontPx = (refFramePx / DESIGN_W) * 16 * innerScale;

  useLayoutEffect(() => {
    const frame = frameRef.current;
    const inner = innerRef.current;
    if (!frame || !inner) return;
    const availH = frame.clientHeight - 28;
    const h = inner.scrollHeight;
    if (availH > 100 && h > availH && innerScale > 0.54) {
      const ratio = availH / h;
      const next = Math.max(0.54, Number((innerScale * ratio * 0.96).toFixed(3)));
      if (next < innerScale - 0.008) {
        setInnerScale(next);
      }
    }
  }, [slide, innerScale]);

  return (
    <div
      className="slide-print-page flex flex-col justify-between bg-white text-[#160002]"
      style={{ padding: hasNotes ? "6mm 9mm" : "8mm 9mm" }}
    >
      {/* Slim Header Bar */}
      <div className="flex items-center justify-between text-[11px] font-bold text-[#7e021f] shrink-0">
        <span className="truncate max-w-[75%]">
          {lessonTitle || "ស្លាយបង្រៀន — University Math Studio"}
        </span>
        <span>
          ស្លាយទី {slide.slideNumber || idx + 1} / {totalSlides} (16:9)
        </span>
      </div>

      {/* Centered Exact 16:9 Native-Vector Slide Frame */}
      <div className="flex-1 flex items-center justify-center min-h-0">
        <div
          ref={frameRef}
          className="surface-slide-canvas relative flex flex-col overflow-hidden rounded-2xl"
          style={{
            width: `${frameWidthMm}mm`,
            height: `${frameHeightMm}mm`,
            fontSize: `${baseFontPx}px`,
          }}
        >
          {/* Top Accent Strip */}
          <div className={`h-[0.35em] w-full shrink-0 bg-gradient-to-r ${meta.accent}`} />

          {/* Centered Native-Vector Content */}
          <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden px-[2.3em] py-[0.8em]">
            <div ref={innerRef} className="w-full space-y-[0.85em]">
              <div className="flex items-center justify-between">
                <span
                  className={`inline-flex items-center gap-[0.4em] rounded-full px-[0.95em] py-[0.25em] text-[0.78em] font-bold text-white ${meta.bg}`}
                >
                  <MetaIcon className="h-[1.05em] w-[1.05em]" />
                  {meta.label}
                </span>
                <span className="text-[0.78em] font-bold text-[#7e021f]">
                  {slide.slideNumber || idx + 1} / {totalSlides}
                </span>
              </div>

              <div className="space-y-[0.25em]">
                <h2
                  className={`font-bold text-[#160002] khmer-prose leading-snug ${
                    isTitleSlide ? "text-[2.0em]" : "text-[1.58em]"
                  }`}
                >
                  <MathText text={slide.heading} />
                </h2>
                {slide.subtitle && (
                  <p className="text-[1.06em] font-semibold text-[#7e021f] khmer-prose">
                    <MathText text={slide.subtitle} />
                  </p>
                )}
              </div>

              {slide.formulaBox && (
                <div className="surface-card relative overflow-hidden rounded-[0.9em] px-[1.3em] py-[0.75em] text-[1.18em] font-semibold text-[#160002] khmer-prose">
                  <div
                    className={`absolute inset-y-0 left-0 w-[0.3em] bg-gradient-to-b ${meta.accent}`}
                  />
                  <div className="pl-[0.25em]">
                    <MathText text={slide.formulaBox} />
                  </div>
                </div>
              )}

              <div
                className={
                  slide.visualGraph
                    ? "grid grid-cols-12 gap-[1.3em] items-start"
                    : "space-y-[0.6em]"
                }
              >
                <div className={slide.visualGraph ? "col-span-7 space-y-[0.6em]" : "space-y-[0.6em]"}>
                  {(slide.bullets || []).length > 0 && (
                    <ul className="surface-card overflow-hidden rounded-[0.9em] divide-y divide-[#160002]/[0.07]">
                      {slide.bullets.map((b, bIdx) => (
                        <li
                          key={bIdx}
                          className="flex items-start gap-[0.75em] px-[1.1em] py-[0.62em] text-[1.04em] font-medium text-[#160002] khmer-prose"
                        >
                          <span
                            className="mt-[0.52em] h-[0.5em] w-[0.5em] shrink-0 rounded-full"
                            style={{ backgroundColor: meta.dotColor }}
                          />
                          <div className="flex-1 leading-relaxed">
                            <MathText text={b} />
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}

                  {(slide.exampleSteps || []).length > 0 && (
                    <div className="surface-card relative overflow-hidden rounded-[0.9em] px-[1em] py-[0.65em] space-y-[0.35em]">
                      <div className="absolute inset-y-0 left-0 w-[0.26em] bg-[#009b5e]" />
                      <div className="pl-[0.25em] text-[0.78em] font-bold text-[#005936]">
                        ដំណោះស្រាយតាមជំហាន៖
                      </div>
                      <div className="pl-[0.25em] divide-y divide-[#160002]/[0.06]">
                        {slide.exampleSteps.map((step, stIdx) => (
                          <div
                            key={stIdx}
                            className="py-[0.38em] first:pt-0 last:pb-0 text-[0.88em] font-medium text-[#160002] khmer-prose"
                          >
                            <MathText text={step} />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {slide.practiceAnswer && (
                    <div className="surface-card relative overflow-hidden rounded-[0.9em] px-[1em] py-[0.6em] text-[0.92em] font-medium text-[#160002] khmer-prose">
                      <div className="absolute inset-y-0 left-0 w-[0.26em] bg-[#b95a00]" />
                      <div className="pl-[0.25em]">
                        <strong className="text-[#8a4300]">ចម្លើយផ្ទៀងផ្ទាត់៖ </strong>
                        <MathText text={slide.practiceAnswer} />
                      </div>
                    </div>
                  )}
                </div>

                {slide.visualGraph && (
                  <div className="col-span-5">
                    <SlideGraph
                      visualGraph={slide.visualGraph}
                      height={Math.round(210 * innerScale)}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 1:1 Aligned HiDPI Handwritten Annotations */}
          {overlayImg && (
            <img
              src={overlayImg}
              alt={`គំនូសស្លាយទី ${idx + 1}`}
              className="pointer-events-none absolute inset-0 h-full w-full object-fill z-20"
            />
          )}
        </div>
      </div>

      {/* Compact Single-Page Footer Notes */}
      {hasNotes && (
        <div
          className="shrink-0 overflow-hidden rounded-xl border border-[#fdbcbc] bg-[#ffe9e8] px-3.5 py-2 text-[11px] text-[#2d0006] khmer-prose leading-relaxed"
          style={{ maxHeight: "34mm" }}
        >
          <strong className="text-[#9c0329]">ការពន្យល់បន្ថែម៖ </strong>
          <MathText text={slide.teacherNotes} />
        </div>
      )}
    </div>
  );
}

export default function SlideViewer({ slides = [], lessonTitle = "" }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showFsNotes, setShowFsNotes] = useState(false);
  const [showOverview, setShowOverview] = useState(false);
  const [transitionStyle, setTransitionStyle] = useState("glide"); // "glide" | "zoom" | "fade" | "flip"
  const [hasStrokesOnSlide, setHasStrokesOnSlide] = useState(false);

  // Exact 16:9 Stage dimensions & Native Vector Auto-Fit font multiplier (ZERO transform: scale!)
  const [stageBox, setStageBox] = useState({ width: 960, height: 540 });
  const [contentScale, setContentScale] = useState(1);
  const [isCompactViewport, setIsCompactViewport] = useState(false);

  useEffect(() => {
    const checkViewport = () => {
      setIsCompactViewport(window.innerWidth < 1024 || window.innerHeight < 560);
    };
    checkViewport();
    window.addEventListener("resize", checkViewport);
    return () => window.removeEventListener("resize", checkViewport);
  }, []);

  const isCompactFullscreen = isFullscreen && isCompactViewport;

  const [tool, setTool] = useState("pointer"); // "pointer" | "laser" | "pen" | "eraser"
  const [penColor, setPenColor] = useState(PEN_COLORS[0].value);
  const [penWidth, setPenWidth] = useState(4);
  const [pressureEnabled, setPressureEnabled] = useState(true);
  const [laserPos, setLaserPos] = useState(null);

  // Export PDF states
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [includeNotesInPdf, setIncludeNotesInPdf] = useState(true);
  const [printConfig, setPrintConfig] = useState(null);

  // Pedagogical interactive states per slide
  const [navDirection, setNavDirection] = useState("next");
  const [revealedStepsCount, setRevealedStepsCount] = useState(0);
  const [showPracticeAnswer, setShowPracticeAnswer] = useState(false);

  const containerRef = useRef(null);
  const stageOuterRef = useRef(null);
  const stageRef = useRef(null);
  const innerSlotRef = useRef(null);
  const fitContentRef = useRef(null);
  const fitAttemptsRef = useRef(0);
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const strokesBySlideRef = useRef({});
  const activeStrokeRef = useRef(null);
  const lastPointMetaRef = useRef(null);
  const exportMenuRef = useRef(null);
  const touchSwipeRef = useRef(null);

  const getDpr = () =>
    typeof window !== "undefined" ? Math.min(2, window.devicePixelRatio || 1) : 1;

  const redrawCurrentCanvas = useCallback(
    (slideIdx = currentIndex) => {
      drawStrokesOnCanvas(
        canvasRef.current,
        strokesBySlideRef.current[slideIdx] || [],
        getDpr()
      );
    },
    [currentIndex]
  );

  const clearCanvas = useCallback(() => {
    strokesBySlideRef.current[currentIndex] = [];
    setHasStrokesOnSlide(false);
    drawStrokesOnCanvas(canvasRef.current, [], getDpr());
  }, [currentIndex]);

  const handleUndo = useCallback(() => {
    const list = strokesBySlideRef.current[currentIndex];
    if (!list || list.length === 0) return;
    list.pop();
    setHasStrokesOnSlide(list.length > 0);
    redrawCurrentCanvas(currentIndex);
  }, [currentIndex, redrawCurrentCanvas]);

  useEffect(() => {
    setCurrentIndex(0);
    setRevealedStepsCount(0);
    setShowPracticeAnswer(false);
    setShowOverview(false);
    setHasStrokesOnSlide(false);
    strokesBySlideRef.current = {};
    drawStrokesOnCanvas(canvasRef.current, [], getDpr());
  }, [slides]);

  useEffect(() => {
    setRevealedStepsCount(0);
    setShowPracticeAnswer(false);
    setHasStrokesOnSlide((strokesBySlideRef.current[currentIndex] || []).length > 0);
    redrawCurrentCanvas(currentIndex);
  }, [currentIndex, redrawCurrentCanvas]);

  // Lock background page scroll in fullscreen mode
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  const totalSlides = slides.length;
  const activeSlide = slides[currentIndex] || null;
  const progressPercent = totalSlides > 0 ? ((currentIndex + 1) / totalSlides) * 100 : 0;

  const slideMeta =
    SLIDE_TYPE_META[activeSlide?.slideType] || SLIDE_TYPE_META.definition;
  const SlideTypeIcon = slideMeta.icon;
  const isTitleSlide = activeSlide?.slideType === "title";

  const goPrev = useCallback(() => {
    setNavDirection("prev");
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev));
  }, []);

  const goNext = useCallback(() => {
    setNavDirection("next");
    setCurrentIndex((prev) => (prev < totalSlides - 1 ? prev + 1 : prev));
  }, [totalSlides]);

  const jumpToSlide = useCallback(
    (idx) => {
      setNavDirection(idx >= currentIndex ? "next" : "prev");
      setCurrentIndex(idx);
      setShowOverview(false);
    },
    [currentIndex]
  );

  const cycleTransition = useCallback(() => {
    setTransitionStyle((prev) => {
      const idx = TRANSITION_STYLES.findIndex((t) => t.id === prev);
      return TRANSITION_STYLES[(idx + 1) % TRANSITION_STYLES.length].id;
    });
  }, []);

  // 1) Measure outer container and lock stage to the LARGEST exact 16:9 frame
  useEffect(() => {
    const outer = stageOuterRef.current;
    if (!outer) return;

    const measureFrame = () => {
      const rect = outer.getBoundingClientRect();
      const outerW = rect.width;
      const outerH = rect.height;
      if (outerW <= 0) return;

      let frameW;
      let frameH;
      if (isFullscreen && outerH > 0) {
        frameW = Math.min(outerW, (outerH * 16) / 9);
        frameH = (frameW * 9) / 16;
      } else {
        frameW = outerW;
        frameH = (outerW * 9) / 16;
      }

      const nextW = Math.max(240, Math.floor(frameW));
      const nextH = Math.max(135, Math.floor(frameH));

      setStageBox((prev) =>
        Math.abs(prev.width - nextW) < 1 && Math.abs(prev.height - nextH) < 1
          ? prev
          : { width: nextW, height: nextH }
      );
    };

    measureFrame();
    const rafId = requestAnimationFrame(measureFrame);
    const t1 = setTimeout(measureFrame, 120);
    const ro = new ResizeObserver(measureFrame);
    ro.observe(outer);
    window.addEventListener("resize", measureFrame);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t1);
      ro.disconnect();
      window.removeEventListener("resize", measureFrame);
    };
  }, [isFullscreen]);

  // 2a) Reset native font auto-fit multiplier whenever slide or stage size changes
  useLayoutEffect(() => {
    fitAttemptsRef.current = 0;
    setContentScale(1);
  }, [currentIndex, stageBox.width, stageBox.height, revealedStepsCount, showPracticeAnswer, slides]);

  // 2b) Native Vector Auto-Fit (shrinks font-size in em natively — ZERO CSS transform: scale blur!)
  useLayoutEffect(() => {
    const slot = innerSlotRef.current;
    const content = fitContentRef.current;
    if (!slot || !content) return;

    const checkAndFit = () => {
      if (fitAttemptsRef.current >= 6) return;
      const availH = slot.clientHeight - 16;
      const naturalH = content.scrollHeight;
      if (availH <= 100 || naturalH <= 0) return;

      if (naturalH > availH && contentScale > 0.42) {
        const ratio = availH / naturalH;
        const next = Math.max(0.42, Number((contentScale * ratio * 0.95).toFixed(3)));
        if (next < contentScale - 0.008) {
          fitAttemptsRef.current += 1;
          setContentScale(next);
        }
      }
    };

    checkAndFit();
    const t1 = setTimeout(checkAndFit, 120);
    return () => clearTimeout(t1);
  }, [contentScale, currentIndex, stageBox.width, stageBox.height, revealedStepsCount, showPracticeAnswer, slides]);

  // 3) Sync HiDPI drawing canvas 1:1 with the 16:9 stage frame
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = getDpr();
    const targetW = Math.round(stageBox.width * dpr);
    const targetH = Math.round(stageBox.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      drawStrokesOnCanvas(canvas, strokesBySlideRef.current[currentIndex] || [], dpr);
    }
  }, [stageBox.width, stageBox.height, currentIndex]);

  const toggleFullscreen = useCallback(async () => {
    if (!isFullscreen) {
      setIsFullscreen(true);
      setShowFsNotes(false);
      setShowOverview(false);
      if (containerRef.current?.requestFullscreen) {
        try {
          await containerRef.current.requestFullscreen();
        } catch {
          // Fallback to fixed overlay fullscreen
        }
      }
      // Auto-rotate mobile device to landscape for full-width 16:9 slide show
      if (
        typeof window !== "undefined" &&
        window.innerWidth < 1024 &&
        typeof screen !== "undefined" &&
        screen.orientation?.lock
      ) {
        try {
          await screen.orientation.lock("landscape");
        } catch {
          // Browser/OS may disallow orientation lock (e.g. iOS Safari)
        }
      }
    } else {
      setIsFullscreen(false);
      setShowOverview(false);
      setShowFsNotes(false);
      if (typeof screen !== "undefined" && screen.orientation?.unlock) {
        try {
          screen.orientation.unlock();
        } catch {
          // ignore
        }
      }
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // ignore
        }
      }
    }
  }, [isFullscreen]);

  // Presentation keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "PageDown" || (isFullscreen && e.key === " ")) {
        e.preventDefault();
        if (!showOverview) goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        if (!showOverview) goPrev();
      } else if (e.key === "Escape") {
        if (showOverview) {
          setShowOverview(false);
        } else if (showFsNotes) {
          setShowFsNotes(false);
        } else if (isFullscreen) {
          setIsFullscreen(false);
          if (document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        }
      } else if (isFullscreen && (e.key === "g" || e.key === "G")) {
        e.preventDefault();
        setShowOverview((v) => !v);
      } else if (isFullscreen && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        setShowFsNotes((v) => !v);
      } else if (e.key === "f" || e.key === "F") {
        if (!e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          toggleFullscreen();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, isFullscreen, showOverview, showFsNotes, toggleFullscreen]);

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
        setShowOverview(false);
        setShowFsNotes(false);
      }
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  const computeStrokeWidth = (e, prevMeta, baseWidth, isEraser) => {
    if (isEraser) return Math.max(14, baseWidth * 3.2);
    if (!pressureEnabled) return baseWidth;

    if (e.pointerType === "pen" && typeof e.pressure === "number" && e.pressure > 0) {
      const factor = 0.3 + 1.45 * Math.min(1, Math.max(0.05, e.pressure));
      return Math.max(1, Number((baseWidth * factor).toFixed(2)));
    }

    if (prevMeta) {
      const dt = Math.max(1, performance.now() - prevMeta.t);
      const dx = e.clientX - prevMeta.clientX;
      const dy = e.clientY - prevMeta.clientY;
      const velocity = Math.hypot(dx, dy) / dt;
      const targetFactor = Math.max(0.45, Math.min(1.28, 1.25 - velocity * 0.35));
      const smoothedFactor = prevMeta.factor * 0.65 + targetFactor * 0.35;
      return {
        width: Math.max(1, Number((baseWidth * smoothedFactor).toFixed(2))),
        factor: smoothedFactor,
      };
    }

    return { width: baseWidth, factor: 1 };
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const dpr = getDpr();
    const cssX = e.clientX - rect.left;
    const cssY = e.clientY - rect.top;
    return {
      x: cssX * dpr,
      y: cssY * dpr,
      nx: rect.width > 0 ? cssX / rect.width : 0,
      ny: rect.height > 0 ? cssY / rect.height : 0,
      dpr,
    };
  };

  const handleCanvasPointerDown = (e) => {
    if ((tool !== "pen" && tool !== "eraser") || !canvasRef.current) return;
    if (e.button !== undefined && e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    try {
      canvasRef.current.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }

    isDrawingRef.current = true;
    const isEraser = tool === "eraser";
    const { x, y, nx, ny, dpr } = getCanvasCoords(e);
    const widthRes = computeStrokeWidth(e, null, penWidth, isEraser);
    const w = typeof widthRes === "object" ? widthRes.width : widthRes;
    const factor = typeof widthRes === "object" ? widthRes.factor : 1;

    lastPointMetaRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      t: performance.now(),
      factor,
    };

    const newStroke = {
      color: penColor,
      baseWidth: penWidth,
      isEraser,
      points: [{ nx, ny, w }],
    };
    activeStrokeRef.current = newStroke;

    if (!strokesBySlideRef.current[currentIndex]) {
      strokesBySlideRef.current[currentIndex] = [];
    }
    strokesBySlideRef.current[currentIndex].push(newStroke);

    const ctx = canvasRef.current.getContext("2d");
    ctx.save();
    ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
    ctx.fillStyle = penColor;
    ctx.beginPath();
    ctx.arc(x, y, (w * dpr) / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const handleCanvasPointerMove = (e) => {
    if (
      (tool !== "pen" && tool !== "eraser") ||
      !isDrawingRef.current ||
      !canvasRef.current ||
      !activeStrokeRef.current
    ) {
      return;
    }
    e.preventDefault();

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const isEraser = activeStrokeRef.current.isEraser;
    const { x, y, nx, ny, dpr } = getCanvasCoords(e);

    const prevPt =
      activeStrokeRef.current.points[activeStrokeRef.current.points.length - 1];
    const widthRes = computeStrokeWidth(
      e,
      lastPointMetaRef.current,
      penWidth,
      isEraser
    );
    const w = typeof widthRes === "object" ? widthRes.width : widthRes;
    const factor = typeof widthRes === "object" ? widthRes.factor : 1;

    lastPointMetaRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      t: performance.now(),
      factor,
    };

    activeStrokeRef.current.points.push({ nx, ny, w });

    ctx.save();
    ctx.globalCompositeOperation = isEraser ? "destination-out" : "source-over";
    ctx.strokeStyle = activeStrokeRef.current.color;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = w * dpr;
    ctx.beginPath();
    ctx.moveTo(prevPt.nx * canvas.width, prevPt.ny * canvas.height);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
  };

  const handleCanvasPointerUp = (e) => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    activeStrokeRef.current = null;
    lastPointMetaRef.current = null;
    setHasStrokesOnSlide((strokesBySlideRef.current[currentIndex] || []).length > 0);
    if (canvasRef.current && e?.pointerId !== undefined) {
      try {
        if (canvasRef.current.hasPointerCapture(e.pointerId)) {
          canvasRef.current.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignore
      }
    }
  };

  const handleStagePointerMove = (e) => {
    if (!stageRef.current) return;
    if (tool === "laser") {
      const rect = stageRef.current.getBoundingClientRect();
      setLaserPos({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
    } else if (laserPos) {
      setLaserPos(null);
    }
  };

  useEffect(() => {
    if (!showExportMenu) return;
    const onDocClick = (e) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(e.target)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [showExportMenu]);

  // Wait briefly for PrintSlidePage vector auto-fit measurements before opening print dialog
  useEffect(() => {
    if (!printConfig) return;
    const timer = setTimeout(() => {
      window.print();
    }, 340);
    const onAfterPrint = () => setPrintConfig(null);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, [printConfig]);

  const handleExportPdf = (mode) => {
    setShowExportMenu(false);
    const targetIndices =
      mode === "current" ? [currentIndex] : slides.map((_, idx) => idx);

    const slideImages = {};
    for (const idx of targetIndices) {
      const strokes = strokesBySlideRef.current[idx];
      if (strokes && strokes.length > 0) {
        const dataUrl = renderSlideStrokesToDataUrl(strokes, 1920, 1080);
        if (dataUrl) slideImages[idx] = dataUrl;
      }
    }

    setPrintConfig({
      mode,
      indices: targetIndices,
      includeNotes: includeNotesInPdf,
      slideImages,
    });
  };

  if (!activeSlide) {
    return (
      <div className="rounded-2xl border border-[#ffd3d2] bg-white p-10 text-center text-[#47010d] font-medium">
        មិនទាន់មានស្លាយបង្រៀនសម្រាប់មេរៀននេះទេ។
      </div>
    );
  }

  const exampleSteps = activeSlide.exampleSteps || [];
  const activeTransitionMeta =
    TRANSITION_STYLES.find((t) => t.id === transitionStyle) || TRANSITION_STYLES[0];
  const slideAnimClass = `slide-trans-${transitionStyle}-${navDirection}`;
  const notesActive = isFullscreen ? showFsNotes : showNotes;

  // Native Vector Typography Base Size (crisp ClearType/Retina rendering, ZERO transform: scale blur!)
  // Generous 19.5px reference so normal 3-bullet slides fill the 16:9 canvas comfortably while Auto-Fit shrinks dense slides cleanly
  const baseFontPx = Math.max(7.5, (stageBox.width / DESIGN_W) * 19.5 * contentScale);
  const dynamicGraphHeight = Math.max(
    140,
    Math.min(340, Math.round(stageBox.height * 0.42 * contentScale))
  );

  const tipBubbleClass =
    "pointer-events-none absolute left-1/2 top-full z-50 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#160002] px-2.5 py-1 text-[11px] font-bold text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100 hidden sm:block";

  return (
    <div
      ref={containerRef}
      className={`flex flex-col ${
        isFullscreen
          ? isCompactFullscreen
            ? "fixed inset-0 z-[9990] h-dvh w-screen overflow-hidden bg-[#0e0509] p-1.5 gap-0"
            : "fixed inset-0 z-[9990] h-dvh w-screen overflow-hidden bg-[#0e0509] px-2.5 py-2 sm:px-5 sm:py-3 gap-2 sm:gap-2.5"
          : "gap-3"
      }`}
      style={
        isFullscreen
          ? {
              backgroundImage: `radial-gradient(ellipse 75% 55% at 50% 0%, ${slideMeta.glow}, transparent 68%), radial-gradient(ellipse 60% 50% at 85% 100%, rgba(121, 80, 238, 0.14), transparent 65%)`,
            }
          : undefined
      }
    >
      {/* Discreet Floating Exit Button in Mobile Pure-Slide Fullscreen */}
      {isCompactFullscreen && (
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label="ចេញពីពេញអេក្រង់"
          className="fixed top-2.5 right-2.5 z-[9995] inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white/90 backdrop-blur-md shadow-lg active:scale-95 transition cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>
      )}

      {/* Presentation Studio Top Bar — Hidden in Mobile Compact Fullscreen for Pure Slide View */}
      {!isCompactFullscreen && (
      <div
        className={`shrink-0 flex flex-wrap items-center justify-between gap-2 rounded-2xl transition-all ${
          isFullscreen
            ? "border border-white/15 bg-[#1a0b12]/90 backdrop-blur-xl px-3 py-1.5 text-white shadow-lg"
            : "surface-card px-2.5 sm:px-3.5 py-2 text-[#160002]"
        }`}
      >
        {/* GROUP 1: Slide Navigation & Transition */}
        <div
          className={`flex items-center gap-1 rounded-xl border p-1 ${
            isFullscreen
              ? "border-white/12 bg-white/6"
              : "border-[#160002]/[0.06] bg-[#f7f3f4]/80 dark:border-white/10 dark:bg-white/[0.04]"
          }`}
        >
          <button
            type="button"
            onClick={() => setShowOverview((v) => !v)}
            aria-label="មើលបញ្ជីស្លាយទាំងអស់ (G)"
            className={`group/tip relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer ${
              showOverview
                ? "bg-[#db073d] text-white shadow-2xs"
                : isFullscreen
                ? "bg-white/10 text-white hover:bg-white/20"
                : "bg-[#ffe9e8] text-[#7e021f] hover:bg-[#ffd3d2]"
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" />
            <span>
              {currentIndex + 1} / {totalSlides}
            </span>
            <span className={tipBubbleClass}>បញ្ជីស្លាយទាំងអស់ (G)</span>
          </button>

          <button
            type="button"
            onClick={cycleTransition}
            aria-label={`ប្តូរចលនាផ្លាស់ប្តូរស្លាយ៖ ${activeTransitionMeta.labelKh}`}
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
              isFullscreen
                ? "text-[#ffe9e8] hover:bg-white/15"
                : "text-[#7e021f] hover:bg-[#ffe9e8]"
            }`}
          >
            <Wand2 className="h-3.5 w-3.5 text-[#db073d]" />
            <span className={tipBubbleClass}>ចលនាប្តូរស្លាយ៖ {activeTransitionMeta.labelKh}</span>
          </button>

          <span
            className={`group/tip relative hidden xl:inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-mono font-bold ${
              isFullscreen
                ? "bg-[#009b5e]/20 text-[#7de8bc]"
                : "bg-[#e7f7f0] text-[#005936]"
            }`}
          >
            <Scan className="h-3 w-3" />
            <span>16:9{contentScale < 1 ? ` • ${Math.round(contentScale * 100)}%` : ""}</span>
            <span className={tipBubbleClass}>ទំហំស្លាយស្តង់ដារ 16:9 Vector HD</span>
          </span>

          {isFullscreen && lessonTitle && (
            <span className="hidden xl:inline pl-1.5 text-xs font-bold text-[#ffe9e8]/90 truncate max-w-[200px]">
              {lessonTitle}
            </span>
          )}
        </div>

        {/* GROUP 2: Annotation Tools (Segmented Pill + Contextual Pen Options) */}
        <div
          className={`flex flex-wrap items-center gap-1 rounded-xl border p-1 ${
            isFullscreen
              ? "border-white/12 bg-white/6"
              : "border-[#160002]/[0.06] bg-[#f7f3f4]/80 dark:border-white/10 dark:bg-white/[0.04]"
          }`}
        >
          <button
            type="button"
            onClick={() => setTool("pointer")}
            aria-label="ទ្រនិចធម្មតា (Pointer)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
              tool === "pointer"
                ? "bg-[#db073d] text-white shadow-2xs"
                : isFullscreen
                ? "hover:bg-white/15 text-[#ffe9e8]"
                : "hover:bg-[#ffe9e8] text-[#160002]"
            }`}
          >
            <MousePointer className="h-3.5 w-3.5" />
            <span className={tipBubbleClass}>ទ្រនិចធម្មតា (Pointer)</span>
          </button>

          <button
            type="button"
            onClick={() => setTool("laser")}
            aria-label="ឡាស៊ែរ (Laser Pointer)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
              tool === "laser"
                ? "bg-[#db073d] text-white shadow-2xs"
                : isFullscreen
                ? "hover:bg-white/15 text-[#ffe9e8]"
                : "hover:bg-[#ffe9e8] text-[#160002]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className={tipBubbleClass}>ឡាស៊ែរចង្អុល (Laser)</span>
          </button>

          <button
            type="button"
            onClick={() => setTool("pen")}
            aria-label="ប៊ិកគូសចំណាំ (Pen)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
              tool === "pen"
                ? "bg-[#9a4a00] text-white shadow-2xs"
                : isFullscreen
                ? "hover:bg-white/15 text-[#ffe9e8]"
                : "hover:bg-[#ffe9e8] text-[#160002]"
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            <span className={tipBubbleClass}>ប៊ិកគូសលើស្លាយ (Pen)</span>
          </button>

          <button
            type="button"
            onClick={() => setTool("eraser")}
            aria-label="ជ័រលុប (Eraser)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition cursor-pointer ${
              tool === "eraser"
                ? "bg-[#7e021f] text-white shadow-2xs"
                : isFullscreen
                ? "hover:bg-white/15 text-[#ffe9e8]"
                : "hover:bg-[#ffe9e8] text-[#160002]"
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            <span className={tipBubbleClass}>ជ័រលុបគំនូស (Eraser)</span>
          </button>

          {(tool === "pen" || tool === "eraser" || hasStrokesOnSlide) && (
            <div className="flex flex-wrap items-center gap-1 pl-1.5 border-l border-[#fdbcbc]/60">
              {tool === "pen" &&
                PEN_COLORS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setPenColor(c.value)}
                    aria-label={`ពណ៌ប៊ិក៖ ${c.label}`}
                    className={`group/tip relative h-4.5 w-4.5 rounded-full border-2 transition cursor-pointer ${
                      penColor === c.value
                        ? "border-white scale-115 ring-2 ring-[#db073d]"
                        : "border-transparent"
                    }`}
                    style={{ backgroundColor: c.value }}
                  >
                    <span className={tipBubbleClass}>ពណ៌៖ {c.label}</span>
                  </button>
                ))}

              {(tool === "pen" || tool === "eraser") && (
                <div className="flex items-center gap-0.5 rounded-lg border border-[#fdbcbc]/60 bg-white px-1 py-0.5">
                  {PEN_WIDTHS.map((pw) => (
                    <button
                      key={pw.id}
                      type="button"
                      onClick={() => setPenWidth(pw.value)}
                      aria-label={`កម្រាស់៖ ${pw.label}`}
                      className={`group/tip relative flex h-5 w-5 items-center justify-center rounded-md transition cursor-pointer ${
                        penWidth === pw.value
                          ? "bg-[#db073d] text-white shadow-2xs"
                          : "text-[#47010d] hover:bg-[#ffe9e8]"
                      }`}
                    >
                      <span
                        className={`rounded-full ${pw.dot} ${
                          penWidth === pw.value ? "bg-white" : "bg-current"
                        }`}
                      />
                      <span className={tipBubbleClass}>កម្រាស់៖ {pw.label}</span>
                    </button>
                  ))}
                </div>
              )}

              {tool === "pen" && (
                <button
                  type="button"
                  onClick={() => setPressureEnabled((v) => !v)}
                  aria-label="បើក/បិទសម្ពាធប៊ិក"
                  className={`group/tip relative inline-flex items-center rounded-lg border px-1.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                    pressureEnabled
                      ? "border-[#007a88] bg-[#e6f7f9] text-[#005f6b]"
                      : isFullscreen
                      ? "border-white/15 text-white/75 hover:bg-white/10"
                      : "border-[#ffd3d2] text-[#47010d] hover:bg-[#ffe9e8]"
                  }`}
                >
                  <Gauge className="h-3.5 w-3.5" />
                  <span className={tipBubbleClass}>
                    សម្ពាធប៊ិក៖ {pressureEnabled ? "បើក" : "បិទ"}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={handleUndo}
                disabled={!hasStrokesOnSlide}
                aria-label="ត្រឡប់ក្រោយ ១ ជំហាន (Undo)"
                className={`group/tip relative inline-flex items-center rounded-lg p-1.5 text-xs font-bold transition disabled:opacity-35 cursor-pointer ${
                  isFullscreen
                    ? "hover:bg-white/15 text-[#ffe9e8]"
                    : "hover:bg-[#ffe9e8] text-[#47010d]"
                }`}
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span className={tipBubbleClass}>ត្រឡប់ក្រោយ (Undo)</span>
              </button>

              <button
                type="button"
                onClick={clearCanvas}
                disabled={!hasStrokesOnSlide}
                aria-label="លុបគំនូសទាំងអស់លើស្លាយនេះ"
                className={`group/tip relative inline-flex items-center rounded-lg p-1.5 text-xs font-bold transition disabled:opacity-35 cursor-pointer ${
                  isFullscreen
                    ? "hover:bg-white/15 text-[#ffe9e8]"
                    : "hover:bg-[#ffe9e8] text-[#7e021f]"
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className={tipBubbleClass}>លុបគំនូសលើស្លាយនេះ</span>
              </button>
            </div>
          )}
        </div>

        {/* GROUP 3: Export, Notes & Fullscreen Actions */}
        <div className="flex items-center gap-1.5">
          {/* Export PDF Dropdown */}
          <div className="relative" ref={exportMenuRef}>
            <button
              type="button"
              onClick={() => setShowExportMenu((v) => !v)}
              aria-label="នាំចេញស្លាយ 16:9 ជា PDF"
              className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold transition cursor-pointer ${
                isFullscreen
                  ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                  : "border-[#fdbcbc] bg-[#ffe9e8] text-[#7e021f] hover:bg-[#ffd3d2]"
              }`}
            >
              <FileDown className="h-4 w-4" />
              <span className={tipBubbleClass}>នាំចេញ PDF (១ ស្លាយ = ១ ទំព័រ)</span>
            </button>

            {showExportMenu && (
              <div className="fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 mt-2 sm:w-72 rounded-2xl border border-[#ffd3d2] bg-white p-3 shadow-xl z-50 text-[#160002] space-y-2.5">
                <div className="text-xs font-bold text-[#7e021f] px-1">
                  នាំចេញស្លាយ 16:9 ជា PDF (១ ស្លាយ = ១ ទំព័រ)
                </div>
                <label className="flex items-center gap-2 rounded-xl bg-[#fffafa] border border-[#ffd3d2] px-2.5 py-2 text-xs font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeNotesInPdf}
                    onChange={(e) => setIncludeNotesInPdf(e.target.checked)}
                    className="rounded border-[#fdbcbc] accent-[#db073d]"
                  />
                  <span>រួមបញ្ចូលការពន្យល់បន្ថែម (Notes)</span>
                </label>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => handleExportPdf("current")}
                    className="flex w-full items-center justify-between rounded-xl border border-[#ffd3d2] bg-white px-3 py-2 text-left text-xs font-bold text-[#160002] hover:bg-[#ffe9e8] hover:border-[#fdbcbc] transition cursor-pointer"
                  >
                    <span>ស្លាយបច្ចុប្បន្ន (១ ទំព័រ)</span>
                    <FileDown className="h-3.5 w-3.5 text-[#db073d]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExportPdf("all")}
                    className="flex w-full items-center justify-between rounded-xl bg-[#db073d] px-3 py-2 text-left text-xs font-bold text-white hover:bg-[#bb0533] transition cursor-pointer"
                  >
                    <span>ស្លាយទាំងអស់ ({totalSlides} ទំព័រ)</span>
                    <FileDown className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-[11px] text-[#47010d] px-1 leading-relaxed">
                  ស្លាយនីមួយៗត្រូវបានតម្រឹមទំហំ 16:9 បែប Vector ច្បាស់ល្អឱ្យសមត្រឹម ១ ទំព័រ A4 ផ្តេកគត់។
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              isFullscreen
                ? setShowFsNotes((v) => !v)
                : setShowNotes((v) => !v)
            }
            aria-label="បើក/បិទការពន្យល់បន្ថែម (N)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-xl border text-xs font-bold transition cursor-pointer ${
              notesActive
                ? "border-[#007a88] bg-[#007a88] text-white shadow-xs"
                : isFullscreen
                ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            <StickyNote className="h-4 w-4" />
            <span className={tipBubbleClass}>បើក/បិទការពន្យល់បន្ថែម (N)</span>
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="បើក/ចេញពីពេញអេក្រង់ (F)"
            className={`group/tip relative inline-flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold transition cursor-pointer shadow-xs ${
              isFullscreen
                ? "bg-[#db073d] text-white hover:bg-[#bb0533]"
                : "bg-gradient-to-r from-[#160002] to-[#47010d] text-white hover:from-[#db073d] hover:to-[#9c0329]"
            }`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
            <span className={tipBubbleClass}>
              {isFullscreen ? "ចេញពីពេញអេក្រង់ (Esc)" : "បង្ហាញស្លាយពេញអេក្រង់ (F)"}
            </span>
          </button>
        </div>
      </div>
      )}

      {/* Exact 16:9 Stage Outer Host */}
      <div
        ref={stageOuterRef}
        className={
          isFullscreen
            ? "relative flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden"
            : "relative w-full aspect-[16/9] flex items-center justify-center"
        }
      >
        {/* Exact 16:9 Native-Vector Slide Frame (ZERO transform: scale -> 100% razor-sharp text!) */}
        <div
          ref={stageRef}
          onPointerMove={handleStagePointerMove}
          onPointerLeave={() => setLaserPos(null)}
          onTouchStart={(e) => {
            if (tool !== "pointer" || e.touches.length !== 1) return;
            touchSwipeRef.current = {
              x: e.touches[0].clientX,
              y: e.touches[0].clientY,
            };
          }}
          onTouchEnd={(e) => {
            if (tool !== "pointer" || !touchSwipeRef.current) return;
            const t = e.changedTouches?.[0];
            if (!t) return;
            const dx = t.clientX - touchSwipeRef.current.x;
            const dy = t.clientY - touchSwipeRef.current.y;
            touchSwipeRef.current = null;
            if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
              if (dx < 0) goNext();
              else goPrev();
            }
          }}
          style={{
            width: `${stageBox.width}px`,
            height: `${stageBox.height}px`,
            fontSize: `${baseFontPx}px`,
          }}
          className={`surface-slide-canvas relative flex flex-col overflow-hidden transition-shadow rounded-2xl sm:rounded-3xl ${
            isFullscreen
              ? "shadow-[0_30px_90px_-20px_rgba(0,0,0,0.8)]"
              : ""
          } ${
            tool === "pen"
              ? "cursor-crosshair"
              : tool === "eraser"
              ? "cursor-cell"
              : tool === "laser"
              ? "cursor-none"
              : ""
          }`}
        >
          {/* Animated Top Progress Bar */}
          <div className="relative z-20 h-[0.35em] min-h-[4px] w-full shrink-0 bg-[#160002]/[0.06] dark:bg-white/10 overflow-hidden">
            <div
              className={`h-full bg-gradient-to-r ${slideMeta.accent} transition-all duration-500 ease-out`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Subtle Ambient Dot-Matrix & Soft Corner Tint (crisp, non-blurring) */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.022]"
            style={{
              backgroundImage: "radial-gradient(#9c0329 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-[0.045]"
            style={{
              background: `radial-gradient(circle, ${slideMeta.dotColor} 0%, transparent 70%)`,
            }}
          />
          <div
            className="pointer-events-none absolute -left-20 -bottom-24 h-64 w-64 rounded-full opacity-[0.035]"
            style={{
              background: "radial-gradient(circle, #0097a8 0%, transparent 70%)",
            }}
          />

          {/* Centered Native-Vector Content Slot */}
          <div
            ref={innerSlotRef}
            className="relative z-10 flex-1 min-h-0 w-full flex items-center justify-center overflow-hidden px-[2.2em] py-[0.8em]"
          >
            <div ref={fitContentRef} className="w-full">
              {/* Animated Slide Content Body */}
              <div
                key={`${activeSlide.slideNumber || currentIndex}-${currentIndex}-${transitionStyle}`}
                className={`${slideAnimClass} w-full select-text space-y-[1.02em]`}
              >
                {/* Top Badge + Slide Counter */}
                <div
                  className="animate-obj-up flex items-center justify-between gap-[0.6em]"
                  style={{ animationDelay: "25ms" }}
                >
                  <span
                    className={`inline-flex items-center gap-[0.45em] rounded-full px-[1em] py-[0.28em] text-[0.82em] font-bold text-white shadow-xs ${slideMeta.bg}`}
                  >
                    <SlideTypeIcon className="h-[1.1em] w-[1.1em]" />
                    {slideMeta.label}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-[#160002]/[0.08] dark:border-white/10 bg-white/80 dark:bg-white/[0.06] px-[0.9em] py-[0.22em] text-[0.82em] font-bold text-[#7e021f] dark:text-[#ffb3c1]">
                    ស្លាយទី {activeSlide.slideNumber || currentIndex + 1} / {totalSlides}
                  </span>
                </div>

                {/* Slide Heading & Optional Subtitle */}
                <div
                  className={`animate-obj-up space-y-[0.35em] ${
                    isTitleSlide ? "pt-[0.15em] pb-[0.15em]" : ""
                  }`}
                  style={{ animationDelay: "65ms" }}
                >
                  <h2
                    className={`font-bold text-[#160002] khmer-prose leading-snug ${
                      isTitleSlide ? "text-[1.95em]" : "text-[1.58em]"
                    }`}
                  >
                    <MathText text={activeSlide.heading} />
                  </h2>

                  {activeSlide.subtitle && (
                    <p className="text-[1.14em] font-bold text-[#7e021f] dark:text-[#ffb3c1] khmer-prose">
                      <MathText text={activeSlide.subtitle} />
                    </p>
                  )}
                </div>

                {/* Highlighted Formula Card (Pure white elevated surface + left accent bar) */}
                {activeSlide.formulaBox && (
                  <div
                    className="animate-obj-scale surface-card relative overflow-hidden rounded-[0.95em] px-[1.35em] py-[0.82em] text-[#160002]"
                    style={{ animationDelay: "110ms" }}
                  >
                    <div
                      className={`absolute inset-y-0 left-0 w-[0.3em] bg-gradient-to-b ${slideMeta.accent}`}
                    />
                    <div className="khmer-prose font-semibold pl-[0.25em] text-[1.24em] overflow-x-auto">
                      <MathText text={activeSlide.formulaBox} />
                    </div>
                  </div>
                )}

                {/* Main Body Grid: Single Unified Bullets Card + Optional Visual Graph */}
                <div
                  className={
                    activeSlide.visualGraph
                      ? "grid grid-cols-12 gap-[1.35em] items-center"
                      : "space-y-[0.75em]"
                  }
                >
                  <div
                    className={
                      activeSlide.visualGraph
                        ? "col-span-7 space-y-[0.75em]"
                        : "space-y-[0.75em]"
                    }
                  >
                    {(activeSlide.bullets || []).length > 0 && (
                      <ul className="surface-card overflow-hidden rounded-[0.95em] divide-y divide-[#160002]/[0.06] dark:divide-white/[0.08]">
                        {activeSlide.bullets.map((bullet, idx) => (
                          <li
                            key={`${currentIndex}-b-${idx}`}
                            className="animate-obj-bullet flex items-start gap-[0.8em] px-[1.25em] py-[0.78em] text-[1.15em] text-[#160002] khmer-prose"
                            style={{ animationDelay: `${150 + idx * 65}ms` }}
                          >
                            <span
                              className="mt-[0.52em] h-[0.5em] w-[0.5em] shrink-0 rounded-full"
                              style={{ backgroundColor: slideMeta.dotColor }}
                            />
                            <div className="flex-1 min-w-0 leading-relaxed">
                              <MathText text={bullet} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Optional Interactive Step-by-Step Worked Example (Single Unified Card) */}
                    {exampleSteps.length > 0 && (
                      <div className="surface-card relative z-30 overflow-hidden rounded-[0.95em] px-[1.05em] py-[0.8em] space-y-[0.5em]">
                        <div className="absolute inset-y-0 left-0 w-[0.28em] bg-[#009b5e]" />
                        <div className="pl-[0.25em] flex flex-wrap items-center justify-between gap-[0.5em]">
                          <span className="text-[0.82em] font-bold text-[#005936] dark:text-[#6ee7b7]">
                            ដំណោះស្រាយតាមជំហាន ({revealedStepsCount} / {exampleSteps.length})
                          </span>
                          <div className="flex items-center gap-[0.45em]">
                            {revealedStepsCount < exampleSteps.length ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedStepsCount((c) =>
                                      Math.min(c + 1, exampleSteps.length)
                                    )
                                  }
                                  className="inline-flex items-center gap-[0.35em] rounded-[0.55em] bg-[#007a49] px-[0.75em] py-[0.35em] text-[0.75em] font-bold text-white hover:opacity-90 transition cursor-pointer"
                                >
                                  <Eye className="h-[1.1em] w-[1.1em]" />
                                  បង្ហាញជំហានបន្ទាប់
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setRevealedStepsCount(exampleSteps.length)
                                  }
                                  className="inline-flex items-center gap-[0.35em] rounded-[0.55em] border border-[#009b5e]/35 bg-[#f7f3f4]/70 dark:bg-white/5 px-[0.75em] py-[0.35em] text-[0.75em] font-bold text-[#160002] dark:text-white hover:bg-[#009b5e]/10 transition cursor-pointer"
                                >
                                  បង្ហាញទាំងអស់
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setRevealedStepsCount(0)}
                                className="inline-flex items-center gap-[0.35em] rounded-[0.55em] border border-[#009b5e]/35 bg-[#f7f3f4]/70 dark:bg-white/5 px-[0.75em] py-[0.35em] text-[0.75em] font-bold text-[#160002] dark:text-white hover:bg-[#009b5e]/10 transition cursor-pointer"
                              >
                                <EyeOff className="h-[1.1em] w-[1.1em]" />
                                លាក់ជំហាន
                              </button>
                            )}
                          </div>
                        </div>

                        {revealedStepsCount > 0 && (
                          <div className="pl-[0.25em] divide-y divide-[#160002]/[0.06] dark:divide-white/[0.08] border-t border-[#160002]/[0.06] dark:border-white/[0.08] pt-[0.3em]">
                            {exampleSteps
                              .slice(0, revealedStepsCount)
                              .map((step, sIdx) => (
                                <div
                                  key={sIdx}
                                  style={{
                                    animationDelay: `${Math.min(sIdx * 55, 220)}ms`,
                                  }}
                                  className="animate-step-reveal py-[0.45em] first:pt-[0.2em] last:pb-0 text-[0.94em] font-medium text-[#160002] khmer-prose"
                                >
                                  <MathText text={step} />
                                </div>
                              ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Optional Quick Practice Answer Toggle */}
                    {activeSlide.practiceAnswer && (
                      <div className="relative z-30 pt-[0.15em] space-y-[0.45em]">
                        <button
                          type="button"
                          onClick={() => setShowPracticeAnswer((v) => !v)}
                          className="inline-flex items-center gap-[0.4em] rounded-[0.65em] bg-[#9a4b00] px-[0.95em] py-[0.45em] text-[0.82em] font-bold text-white shadow-xs hover:opacity-90 transition cursor-pointer"
                        >
                          {showPracticeAnswer ? (
                            <>
                              <EyeOff className="h-[1.1em] w-[1.1em]" />
                              លាក់ចម្លើយផ្ទៀងផ្ទាត់
                            </>
                          ) : (
                            <>
                              <Eye className="h-[1.1em] w-[1.1em]" />
                              បង្ហាញចម្លើយផ្ទៀងផ្ទាត់
                            </>
                          )}
                        </button>

                        {showPracticeAnswer && (
                          <div className="animate-hint-pop surface-card relative overflow-hidden rounded-[0.85em] px-[1.05em] py-[0.7em] text-[0.96em] font-medium text-[#160002] khmer-prose">
                            <div className="absolute inset-y-0 left-0 w-[0.28em] bg-[#b95a00]" />
                            <div className="pl-[0.25em]">
                              <MathText text={activeSlide.practiceAnswer} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {activeSlide.visualGraph && (
                    <div
                      className="animate-obj-right relative z-30 col-span-5"
                      style={{ animationDelay: "190ms" }}
                    >
                      <SlideGraph
                        visualGraph={activeSlide.visualGraph}
                        height={dynamicGraphHeight}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* HiDPI 1:1 Aligned Drawing Overlay Canvas */}
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            style={{
              width: `${stageBox.width}px`,
              height: `${stageBox.height}px`,
            }}
            className={`absolute inset-0 z-20 ${
              tool === "pen" || tool === "eraser"
                ? "pointer-events-auto touch-none"
                : "pointer-events-none"
            }`}
          />

          {/* Laser Pointer Dot */}
          {tool === "laser" && laserPos && (
            <div
              className="pointer-events-none absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#db073d] shadow-[0_0_18px_7px_rgba(219,7,61,0.8)]"
              style={{ left: laserPos.x, top: laserPos.y }}
            />
          )}

          {/* Floating Presenter Notes Overlay in Fullscreen */}
          {isFullscreen && showFsNotes && activeSlide.teacherNotes && (
            <div className="animate-panel-enter absolute inset-x-4 bottom-4 z-40 mx-auto max-w-4xl rounded-2xl border border-[#fdbcbc]/70 bg-[#1c0c13]/92 backdrop-blur-xl px-4 py-3 text-white shadow-2xl text-sm">
              <div className="flex items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#ff9eb3]">
                  <StickyNote className="h-3.5 w-3.5" />
                  ការពន្យល់បន្ថែមសម្រាប់គ្រូ (Presenter Notes)
                </div>
                <button
                  type="button"
                  onClick={() => setShowFsNotes(false)}
                  className="rounded-lg p-1 text-white/70 hover:bg-white/15 hover:text-white transition cursor-pointer"
                  aria-label="បិទការពន្យល់បន្ថែម"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <p className="text-xs sm:text-sm font-medium khmer-prose text-[#ffe9e8] leading-relaxed">
                <MathText text={activeSlide.teacherNotes} />
              </p>
            </div>
          )}

          {/* Slide Overview Grid Overlay */}
          {showOverview && (
            <div className="animate-fade-fast absolute inset-0 z-40 flex flex-col bg-[#14070c]/94 backdrop-blur-xl p-4 sm:p-6 text-base">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/12">
                <div className="flex items-center gap-2 text-white">
                  <LayoutGrid className="h-4 w-4 text-[#ff6b8b]" />
                  <span className="text-sm sm:text-base font-bold">
                    បញ្ជីស្លាយទាំងអស់ ({totalSlides} ស្លាយ • 16:9)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowOverview(false)}
                  className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20 transition cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  បិទ (Esc)
                </button>
              </div>

              <div className="mt-4 flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pr-1">
                {slides.map((s, idx) => {
                  const meta = SLIDE_TYPE_META[s.slideType] || SLIDE_TYPE_META.definition;
                  const isCurrent = idx === currentIndex;
                  return (
                    <button
                      key={`grid-slide-${idx}`}
                      type="button"
                      onClick={() => jumpToSlide(idx)}
                      className={`group flex flex-col justify-between rounded-2xl border p-3 text-left transition cursor-pointer ${
                        isCurrent
                          ? "border-[#db073d] bg-[#db073d]/20 ring-2 ring-[#db073d]/50"
                          : "border-white/12 bg-white/6 hover:border-white/30 hover:bg-white/12"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${meta.bg}`}
                        >
                          {meta.label}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-[#ffb3c1]">
                          #{s.slideNumber || idx + 1}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-white leading-snug line-clamp-2 khmer-prose">
                        <MathText text={s.heading} />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Floating Bottom Navigation Dock — Hidden in Mobile Compact Fullscreen for Pure Slide View */}
      {!isCompactFullscreen && (
      <div
        className={`shrink-0 flex flex-wrap items-center justify-between gap-2.5 ${
          isFullscreen
            ? "mx-auto w-full max-w-[1440px] rounded-2xl border border-white/12 bg-[#1a0b12]/85 backdrop-blur-xl px-3 py-1.5 shadow-lg"
            : ""
        }`}
      >
        <button
          type="button"
          onClick={goPrev}
          disabled={currentIndex === 0}
          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold shadow-xs transition disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer ${
            isFullscreen
              ? "border-white/15 bg-white/10 text-white hover:bg-white/20"
              : "border-[#fdbcbc] bg-white text-[#160002] hover:bg-[#ffe9e8]"
          }`}
        >
          <ChevronLeft className="h-4 w-4" />
          <span>ស្លាយមុន</span>
        </button>

        {/* Interactive Slide Dots + Progress Indicator */}
        <div className="flex items-center gap-2 min-w-0 max-w-full overflow-x-auto py-1">
          <div className="flex items-center gap-1.5">
            {slides.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => jumpToSlide(idx)}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === currentIndex
                    ? "w-7 bg-[#db073d] shadow-[0_0_10px_rgba(219,7,61,0.55)]"
                    : isFullscreen
                    ? "w-2 bg-white/30 hover:bg-white/60"
                    : "w-2 bg-[#faa6a6] hover:bg-[#e33f52]"
                }`}
                aria-label={`ទៅស្លាយទី ${idx + 1}`}
              />
            ))}
          </div>

          {isFullscreen && (
            <span className="hidden lg:inline-flex items-center rounded-lg border border-white/10 bg-white/6 px-2 py-0.5 text-[10px] font-medium text-white/60 ml-2">
              ← → Space • G បញ្ជី • N ពន្យល់ • F ពេញអេក្រង់
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={currentIndex === totalSlides - 1}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#db073d] to-[#b50532] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm shadow-[#db073d]/30 transition hover:brightness-110 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>ស្លាយបន្ទាប់</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
      )}

      {/* Collapsible Teacher Notes Bar (Collapsed by Default to Keep Slide Page Compact) */}
      {!isFullscreen && activeSlide.teacherNotes && (
        <div className="surface-card rounded-2xl overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => setShowNotes((v) => !v)}
            aria-expanded={showNotes}
            className="flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left hover:bg-[#faf6f7] dark:hover:bg-white/[0.04] transition cursor-pointer"
          >
            <span className="flex items-center gap-2 text-xs sm:text-[13px] font-bold text-[#7e021f] dark:text-[#ffb3c1]">
              <StickyNote className="h-4 w-4 text-[#007a88] shrink-0" />
              <span>ការពន្យល់បន្ថែមតាមស្លាយ (Teaching Notes)</span>
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7e021f] dark:text-[#ffb3c1]">
              <span className="hidden sm:inline">{showNotes ? "បត់ចូល" : "មើលការពន្យល់"}</span>
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  showNotes ? "rotate-180" : ""
                }`}
              />
            </span>
          </button>
          {showNotes && (
            <div className="border-t border-[#160002]/[0.06] dark:border-white/[0.08] bg-[#faf6f7]/80 dark:bg-white/[0.02] px-4 py-3 text-sm md:text-base font-medium khmer-prose text-[#160002] dark:text-[#fbecee] leading-relaxed animate-fade-fast">
              <MathText text={activeSlide.teacherNotes} />
            </div>
          )}
        </div>
      )}

      {/* Vector-Sharp Offscreen-Measured Print Portal: Strictly 1 Slide (16:9) = 1 A4 Landscape Page */}
      {printConfig &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="slide-print-portal fixed -left-[99999px] top-0 opacity-0 pointer-events-none print:static print:left-auto print:opacity-100 print:pointer-events-auto bg-white text-[#160002]">
            {printConfig.indices.map((idx) => {
              const s = slides[idx];
              if (!s) return null;
              return (
                <PrintSlidePage
                  key={`print-slide-${idx}`}
                  slide={s}
                  idx={idx}
                  totalSlides={totalSlides}
                  lessonTitle={lessonTitle}
                  includeNotes={printConfig.includeNotes}
                  overlayImg={printConfig.slideImages?.[idx]}
                />
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
