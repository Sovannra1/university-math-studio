"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { Mafs, Coordinates, Plot, Point, Polygon, Line, Circle } from "mafs";

const PRESET_LEGENDS = {
  "hole-limit": [
    { color: "#0085dd", label: "f(x) = (x² - 1)/(x - 1)" },
    { color: "#db073d", label: "រន្ធ (1, 2)" },
  ],
  "one-sided-jump": [
    { color: "#db073d", label: "y = -1 (x < 0)" },
    { color: "#0097a8", label: "y = 1 (x > 0)" },
  ],
  "squeeze-theorem": [
    { color: "#db073d", label: "f(x) = x²·sin(8/x)" },
    { color: "#009b5e", label: "g(x) = x²" },
    { color: "#0097a8", label: "h(x) = -x²" },
  ],
  "trig-limit": [
    { color: "#db073d", label: "f(x) = sin(x)/x" },
    { color: "#009b5e", label: "លីមីត (0, 1)" },
  ],
  "vertical-line-pass": [
    { color: "#0085dd", label: "y = x² - 1" },
    { color: "#009b5e", label: "បន្ទាត់ឈរ x = c" },
  ],
  "vertical-line-fail": [
    { color: "#0085dd", label: "x² + y² = 4 (រង្វង់)" },
    { color: "#db073d", label: "x = 1 (កាត់ ២ ចំណុច)" },
  ],
  "piecewise-function": [
    { color: "#0085dd", label: "x² (x < 1)" },
    { color: "#db073d", label: "3 - x (x ≥ 1)" },
  ],
  "linear-slope": [
    { color: "#0085dd", label: "y = mx + 1" },
  ],
  "trig-sine-cosine": [
    { color: "#db073d", label: "y = sin(x)" },
    { color: "#0085dd", label: "y = cos(x)" },
  ],
  "exp-log-inverse": [
    { color: "#db073d", label: "y = eˣ" },
    { color: "#009b5e", label: "y = ln(x)" },
    { color: "#64748b", label: "y = x" },
  ],
  "graph-shift-scale": [
    { color: "#0085dd", label: "y = x² (ដើម)" },
    { color: "#db073d", label: "y = (x - h)² + k" },
  ],
  "inverse-reflection": [
    { color: "#db073d", label: "f(x) = x² (x ≥ 0)" },
    { color: "#009b5e", label: "f⁻¹(x) = √x" },
    { color: "#64748b", label: "y = x" },
  ],
  "graph-scaling": [
    { color: "#0085dd", label: "y = sin(x)" },
    { color: "#db073d", label: "y = c·sin(x)" },
    { color: "#009b5e", label: "y = sin(cx)" },
  ],
  "graph-reflection": [
    { color: "#0085dd", label: "f(x) = √x (ដើម)" },
    { color: "#db073d", label: "y = -f(x) = -√x (ឆ្លុះ Ox)" },
    { color: "#009b5e", label: "y = f(-x) = √(-x) (ឆ្លុះ Oy)" },
  ],
  "graph-abs-transform": [
    { color: "#0085dd", label: "f(x) = x² - 2x (ដើម)" },
    { color: "#db073d", label: "y = |f(x)| (បត់ក្រោម Ox ឡើងលើ)" },
    { color: "#009b5e", label: "y = f(|x|) (ឆ្លុះស្តាំ Oy ទៅឆ្វេង)" },
  ],
  "example-parabola-steps": [
    { color: "#0085dd", label: "ជំហានមុន (យោង)" },
    { color: "#db073d", label: "ក្រាបជំហានបច្ចុប្បន្ន" },
  ],
  "secant-to-tangent": [
    { color: "#0085dd", label: "f(x) = x²" },
    { color: "#009b5e", label: "បន្ទាត់កាត់ PQ (Secant)" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x = 1 (Tangent)" },
  ],
  "non-diff-corner": [
    { color: "#db073d", label: "f(x) = |x| (ចំណុចមុំ) / ∛x (ប៉ះឈរ)" },
  ],
  "secant-rate": [
    { color: "#0085dd", label: "f(x) = x²" },
    { color: "#009b5e", label: "បន្ទាត់កាត់ PQ (Secant)" },
    { color: "#b95a00", label: "Δx = h និង Δy" },
  ],
  "tangent-normal": [
    { color: "#0085dd", label: "f(x) = x² - 3x + 1" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះ (T): y = x - 3" },
    { color: "#009b5e", label: "បន្ទាត់កែង (N): y = -x + 1" },
  ],
  "chain-rule-flow": [
    { color: "#0085dd", label: "អនុគមន៍ខាងក្នុង u = f(x)" },
    { color: "#009b5e", label: "អនុគមន៍ខាងក្រៅ y = g(u)" },
    { color: "#db073d", label: "ដេរីវេបណ្តាក់ g'(f(x)) · f'(x)" },
  ],
  "circle-tangent": [
    { color: "#0085dd", label: "រង្វង់ x² + y² = 25" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះ 3x + 4y = 25 ត្រង់ M(3, 4)" },
    { color: "#009b5e", label: "កាំ OM (កែងនឹងបន្ទាត់ប៉ះ)" },
  ],
  "folium-descartes": [
    { color: "#0085dd", label: "Folium: x³ + y³ = 6xy" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះ y = -x + 6 ត្រង់ A(3, 3)" },
    { color: "#64748b", label: "អាស៊ីមតូត x + y = -2" },
  ],
  "sliding-ladder": [
    { color: "#db073d", label: "ជណ្តើរប្រវែងថេរ L = 5 m (x² + y² = 25)" },
    { color: "#0085dd", label: "ជើងជណ្តើររំកិលចេញ dx/dt > 0" },
    { color: "#009b5e", label: "ក្បាលជណ្តើររអិលចុះ dy/dt < 0" },
  ],
  "linear-approx": [
    { color: "#0085dd", label: "f(x) = √x" },
    { color: "#db073d", label: "ប៉ាន់ស្មានលីនេអ៊ែរ L(x) = 2 + ¼(x - 4)" },
    { color: "#009b5e", label: "ប្រៀបធៀប Δy (ខ្សែកោង) និង dy (បន្ទាត់ប៉ះ)" },
  ],
  "expanding-sphere": [
    { color: "#0085dd", label: "ស្វ៊ែរ V = (4/3)πr³" },
    { color: "#db073d", label: "កាំ r(t) កើនឡើង (dr/dt > 0)" },
  ],
  "conical-tank": [
    { color: "#334155", label: "កោណធំ R = 4 m, H = 12 m" },
    { color: "#0085dd", label: "មាឌទឹក r(t), h(t)" },
    { color: "#db073d", label: "ត្រីកោណដូចគ្នា r/h = R/H = 1/3" },
  ],
  "extrema-local-global": [
    { color: "#0085dd", label: "f(x) = 0.5(x³ - 3x) + 1" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x₀ (រំកិល slider)" },
    { color: "#009b5e", label: "ចំណុចគ្រឹះ f'(c) = 0 (x = -1, x = 1)" },
  ],
  "fermat-counterexample": [
    { color: "#0085dd", label: "ខ្សែកោង f(x)" },
    { color: "#db073d", label: "ចំណុចសិក្សា x = 0" },
  ],
  "closed-interval-method": [
    { color: "#0085dd", label: "f(x) = 2x³ - 9x² + 12x - 1 លើ [0, 3]" },
    { color: "#db073d", label: "ចំណុចកំពុងពិនិត្យ" },
    { color: "#009b5e", label: "បរមាដាច់ខាត៖ Min = -1 (x=0), Max = 8 (x=3)" },
  ],
  "rolle-theorem": [
    { color: "#0085dd", label: "f(x) = -0.5(x - 1)(x - 5) លើ [1, 5]" },
    { color: "#009b5e", label: "បន្ទាត់ដេក f'(c) = 0 ត្រង់ c = 3" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x₀ (រំកិល slider)" },
  ],
  "mvt-theorem": [
    { color: "#0085dd", label: "f(x) = 2√x លើ [0, 4]" },
    { color: "#009b5e", label: "បន្ទាត់កាត់ AB (m = 1)" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x₀ (ស្រប AB ត្រង់ c = 1)" },
  ],
  "monotonicity-concavity": [
    { color: "#0085dd", label: "ផតចុះក្រោម f''(x) < 0 (x < 1)" },
    { color: "#009b5e", label: "ផតឡើងលើ f''(x) > 0 (x > 1)" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x₀ & ចំណុចរបត់ I(1, 0)" },
  ],
  "curve-sketch-rational": [
    { color: "#64748b", label: "អាស៊ីមតូតឈរ x = 1 & ទ្រេត y = x - 1" },
    { color: "#009b5e", label: "បរមា៖ Max(0, -2) & Min(2, 2)" },
    { color: "#0085dd", label: "ខ្សែកោង f(x) = (x² - 2x + 2)/(x - 1)" },
  ],
  "lhopital-ratio": [
    { color: "#db073d", label: "f(x) = sin(2x) ≈ 2x" },
    { color: "#0085dd", label: "g(x) = ln(1 + x) ≈ x" },
    { color: "#009b5e", label: "ផលធៀប f(x)/g(x) → f'(0)/g'(0) = 2" },
  ],
  "optimization-box": [
    { color: "#0085dd", label: "របង 3 ជ្រុង៖ 2x + y = 40 m" },
    { color: "#009b5e", label: "ផ្ទៃអតិបរមា 200 m² ត្រង់ x = 10 m, y = 20 m" },
  ],
  "antiderivative-family": [
    { color: "#0085dd", label: "គ្រួសារព្រីមីទីវ F(x) = ⅓x³ - x + C" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះស្របគ្នា (មេគុណ f(1.5) = 1.25 ដូចគ្នា)" },
  ],
  "riemann-partition": [
    { color: "#0085dd", label: "ខ្សែកោងទូទៅ y = f(x) លើ [a, b]" },
    { color: "#db073d", label: "ចន្លោះរងទី k៖ [xₖ₋₁, xₖ] ទទឹង Δx និងកម្ពស់ f(xₖ*)" },
  ],
  "riemann-sum": [
    { color: "#0085dd", label: "f(x) = x² លើ [0, 2]" },
    { color: "#009b5e", label: "ចតុកោណកែង Riemann (ផ្ទៃពិត 8/3 ≈ 2.667)" },
  ],
  "signed-area": [
    { color: "#0085dd", label: "f(x) = sin(x) លើ [0, 2π]" },
    { color: "#009b5e", label: "ផ្ទៃវិជ្ជមាន A₊ (លើ Ox)" },
    { color: "#db073d", label: "ផ្ទៃអវិជ្ជមាន A₋ (ក្រោម Ox)" },
  ],
  "ftc-accumulation": [
    { color: "#0085dd", label: "ផ្ទៃសន្សំ g(x) = ∫₀ˣ f(t)dt" },
    { color: "#db073d", label: "បន្ទះកើន Δg ≈ f(x)·h ⇒ g'(x) = f(x)" },
  ],
  "u-substitution-map": [
    { color: "#db073d", label: "ប្លង់ដើម x៖ ∫₀ᵇ 2x√(x² + 1) dx" },
    { color: "#009b5e", label: "ប្លង់ថ្មី u = x² + 1៖ ∫₁^{b²+1} √u du (ផ្ទៃស្មើគ្នា!)" },
  ],
  "area-between-x": [
    { color: "#0085dd", label: "ខ្សែកោងលើ y = 2 - x²" },
    { color: "#009b5e", label: "ខ្សែកោងក្រោម y = x" },
    { color: "#db073d", label: "បន្ទះឈរ h = y_លើ - y_ក្រោម (dx)" },
  ],
  "area-between-y": [
    { color: "#009b5e", label: "ខ្សែកោងស្តាំ x = y + 1" },
    { color: "#0085dd", label: "ខ្សែកោងឆ្វេង x = y² - 1" },
    { color: "#db073d", label: "បន្ទះដេក w = x_ស្តាំ - x_ឆ្វេង (dy)" },
  ],
  "volume-disk-washer": [
    { color: "#0085dd", label: "កាំក្រៅ R(x) = √x" },
    { color: "#009b5e", label: "កាំក្នុង r(x) = x² (របៀបចិញ្ចៀន)" },
    { color: "#db073d", label: "មុខកាត់ A(x) = π(R² − r²)" },
  ],
  "volume-shell-method": [
    { color: "#0085dd", label: "ខ្សែកោង y = 2x² − x³ លើ [0, 2]" },
    { color: "#db073d", label: "សំបកស៊ីឡាំង 3D៖ កាំ r = x₀, កម្ពស់ h = f(x₀)" },
    { color: "#009b5e", label: "បន្ទះលា៖ dV = 2πr·h·dx" },
  ],
  "arc-length-polygonal": [
    { color: "#0085dd", label: "ខ្សែកោង y = (2/3)x^(3/2) លើ [0, 3]" },
    { color: "#db073d", label: "ខ្សែកាច់ប្រហែល n កំណាត់ (Lₙ → 14/3)" },
    { color: "#009b5e", label: "ត្រីកោណពីតាគ័រ Δs = √(Δx² + Δy²)" },
  ],
  "surface-area-frustum": [
    { color: "#0085dd", label: "ផ្ទៃបរិវត្ត y = 2√x លើ [0, 3] ជុំវិញ Ox" },
    { color: "#db073d", label: "កំណាត់កោណស្តើង (Frustum) ជ្រុងទ្រេត ds" },
  ],
  "ibp-area-rectangle": [
    { color: "#0085dd", label: "ផ្ទៃខៀវ៖ ∫ u dv (ឆ្ពោះទៅអ័ក្ស Ov)" },
    { color: "#db073d", label: "ផ្ទៃក្រហម៖ ∫ v du (ឆ្ពោះទៅអ័ក្ស Ou)" },
    { color: "#009b5e", label: "ផលបូក = [u·v]ₐᵇ = u(b)v(b) − u(a)v(a)" },
  ],
  "trig-sub-triangles": [
    { color: "#0085dd", label: "ត្រីកោណកែងប្តូរអថេរ θ ត្រឡប់ទៅ x" },
    { color: "#db073d", label: "ជ្រុងមានឫស √(a² − x²), √(a² + x²), √(x² − a²)" },
    { color: "#009b5e", label: "មុំ θ និងផលធៀបត្រីកោណមាត្រ sin, cos, tan, sec" },
  ],
  "partial-fractions-split": [
    { color: "#db073d", label: "អនុគមន៍ដើម f(x) = f₁(x) + f₂(x)" },
    { color: "#0085dd", label: "ប្រភាគងាយទី ១៖ f₁(x)" },
    { color: "#009b5e", label: "ប្រភាគងាយទី ២៖ f₂(x)" },
  ],
  "numerical-integration-rules": [
    { color: "#160002", label: "ខ្សែកោងពិត y = 1/x លើ [1, 2] (ផ្ទៃពិត ln 2)" },
    { color: "#0085dd", label: "ផ្ទៃប្រហែល (Mₙ / Tₙ / Sₙ)" },
    { color: "#db073d", label: "ចំណុចសំណាក / ធ្នូប៉ារ៉ាបូលប្រមាណ" },
  ],
  "improper-p-integral": [
    { color: "#db073d", label: "ខ្សែកោង y = 1/xᵖ (ប្រៀបធៀប p > 1, p = 1, p < 1)" },
    { color: "#009b5e", label: "ផ្ទៃរួម (Converges) មានតម្លៃកំណត់" },
    { color: "#0085dd", label: "ខ្សែកោងយោង y = 1/x (កម្រិតព្រំដែន p = 1)" },
  ],
  "parametric-curves-explorer": [
    { color: "#0085dd", label: "គន្លងខ្សែកោងប៉ារ៉ាម៉ែត្រ (x(t), y(t))" },
    { color: "#db073d", label: "ចំណុចកំពុងផ្លាស់ទី P(t) និងបន្ទាត់ប៉ះ" },
    { color: "#009b5e", label: "វ៉ិចទ័រប៉ះ (x'(t), y'(t)) / កង់វិលស៊ីក្លូអ៊ីត" },
  ],
  "polar-curves-explorer": [
    { color: "#0085dd", label: "ខ្សែកោងប៉ូលែ r = f(θ)" },
    { color: "#009b5e", label: "កាំប៉ូលែរ r ≥ 0 តាមទិសមុំ θ" },
    { color: "#db073d", label: "ចំណុច P(r, θ), បន្ទាត់ប៉ះ និងករណី r < 0 (ឆ្លុះតាមប៉ូល O)" },
  ],
  "polar-area-sectors": [
    { color: "#0085dd", label: "ខ្សែកោងប៉ូលែខាងក្រៅ r_ក្រៅ(θ)" },
    { color: "#009b5e", label: "ចម្រៀករង្វង់ប្រហែល dA = ½ r² Δθ (ឬ ½(R² − r²)Δθ)" },
    { color: "#db073d", label: "ខ្សែកោងប៉ូលែខាងក្នុង r_ក្នុង(θ) / កាំព្រំដែន θ" },
  ],
  "sequence-convergence-lab": [
    { color: "#009b5e", label: "តួ aₙ ស្ថិតក្នុងចន្លោះ (L − ε, L + ε) ពេល n > N" },
    { color: "#db073d", label: "តួ aₙ មុនដល់កម្រិត N ឬរីកចេញក្រៅចន្លោះ" },
    { color: "#0085dd", label: "បន្ទាត់លីមីត y = L និងព្រំដែន N(ε)" },
  ],
  "integral-test-series-lab": [
    { color: "#0085dd", label: "ខ្សែកោង f(x) = 1/xᵖ (ជាប់ វិជ្ជមាន ចុះ)" },
    { color: "#009b5e", label: "ចតុកោណកែងចារឹកក្នុង (ក្រោមខ្សែកោង)" },
    { color: "#db073d", label: "ចតុកោណកែងចារឹកក្រៅ (លើខ្សែកោង)" },
  ],
  "alternating-series-lab": [
    { color: "#db073d", label: "ផលបូកដោយផ្នែក S_n យោលជុំវិញលីមីត S" },
    { color: "#0085dd", label: "បន្ទាត់ផលបូកពិត S" },
    { color: "#009b5e", label: "ជួរលម្អៀង Leibniz: |S − S_N| ≤ b_{N+1}" },
  ],
  "exp-base-tangent": [
    { color: "#db073d", label: "f(x) = aˣ (អនុគមន៍អ៊ិចស្ប៉ូណង់ស្យែល)" },
    { color: "#009b5e", label: "បន្ទាត់ប៉ះត្រង់ (0, 1)៖ មេគុណប្រាប់ទិស ln(a)" },
    { color: "#0085dd", label: "យោង y = eˣ (មេគុណប្រាប់ទិសត្រង់ x = 0 ស្មើ 1)" },
  ],
  "exp-growth-decay": [
    { color: "#db073d", label: "y(t) = y₀·e^(kt) (គំរូកំណើន / ដំណយចុះ)" },
    { color: "#009b5e", label: "ពេលពាក់កណ្តាលជីវិត T₁/₂ ឬ ពេលទ្វេដង T₂" },
    { color: "#0085dd", label: "តម្លៃដើម y(0) = y₀" },
  ],
  "hyperbolic-functions": [
    { color: "#db073d", label: "y = cosh(x) = (eˣ + e⁻ˣ)/2 (ខ្សែកោងច្រវាក់)" },
    { color: "#0085dd", label: "y = sinh(x) = (eˣ − e⁻ˣ)/2" },
    { color: "#009b5e", label: "y = tanh(x) និងអាស៊ីមតូត y = ±1" },
  ],
  "newtons-method": [
    { color: "#0085dd", label: "f(x) = x² − 2 (ឫសពិត √2 ≈ 1.4142)" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះត្រង់ x₁ កាត់អ័ក្ស Ox ត្រង់ x₂" },
    { color: "#009b5e", label: "បន្ទាត់ប៉ះត្រង់ x₂ កាត់អ័ក្ស Ox ត្រង់ x₃" },
  ],
  "newton-failure-cases": [
    { color: "#0085dd", label: "ខ្សែកោង y = f(x)" },
    { color: "#db073d", label: "បន្ទាត់ប៉ះបង្ហាញករណីវិធីសាស្ត្រ Newton បរាជ័យ" },
    { color: "#009b5e", label: "ចំណុចចាប់ផ្តើម x₁ និងចំណុចបន្ទាប់" },
  ],
  "work-spring-pump": [
    { color: "#db073d", label: "កម្លាំងប្រែប្រួល F(x) = kx (ច្បាប់ហ៊ូក) ឬ ស្រទាប់ទឹកដក់ dy" },
    { color: "#0085dd", label: "កម្មន្ត W = ∫ F(x)dx (ក្រឡាផ្ទៃក្រោមក្រាបកម្លាំង)" },
    { color: "#009b5e", label: "ចម្ងាយបម្លាស់ទី ឬ កម្ពស់លើកទឹក" },
  ],
  "hydrostatic-centroid": [
    { color: "#0085dd", label: "បន្ទះស្តើងរាប (ឡាមីណា) ឬ ផ្ទៃជ្រមុជក្នុងសន្ទនីយ៍" },
    { color: "#db073d", label: "ទីប្រជុំទម្ងន់ (x̄, ȳ) ឬ បន្ទះដេកសម្ពាធជលស្តាទិច" },
    { color: "#009b5e", label: "អ័ក្សឆ្លុះ ឬ ជម្រៅសន្ទនីយ៍ h(x)" },
  ],
  "conic-sections-lab": [
    { color: "#db073d", label: "ខ្សែកោងកោនិក (ប៉ារ៉ាបូល / អេលីប / អ៊ីពែបូល)" },
    { color: "#0085dd", label: "កំណុំ F (Focus) និង កំពូល (Vertex)" },
    { color: "#009b5e", label: "បន្ទាត់ប្រាប់ទិស (Directrix) ឬ អាស៊ីមតូត (Asymptotes)" },
  ],
  "polar-conics-eccentricity": [
    { color: "#db073d", label: "កោនិកប៉ូលែ r = ed / (1 + e cos θ)" },
    { color: "#0085dd", label: "កំណុំត្រង់ប៉ូល F(0, 0) និងចំណុច P លើកោនិក" },
    { color: "#009b5e", label: "បន្ទាត់ប្រាប់ទិស x = d និងផលធៀប |PF| / |Pl| = e" },
  ],
  "power-series-convergence-lab": [
    { color: "#0085dd", label: "អនុគមន៍ពិត f(x) (1/(1−x) ឬ arctan x)" },
    { color: "#db073d", label: "ផលបូកដោយផ្នែក S_N(x) នៃស៊េរីស្វ័យគុណ" },
    { color: "#009b5e", label: "ដែនកំណត់កាំរួម |x| < 1 (x = ±1)" },
  ],
  "power-series-interval-diagram": [
    { color: "#009b5e", label: "ចន្លោះរួមដាច់ខាត (a − R, a + R)" },
    { color: "#db073d", label: "ចុងចន្លោះរួម (●) ឬ រីក (○) — ត្រូវផ្ទៀងផ្ទាត់ដាច់ដោយឡែក!" },
    { color: "#0085dd", label: "ផ្ចិត a និងកាំរួម R" },
  ],
  "taylor-poly-lab": [
    { color: "#0085dd", label: "អនុគមន៍ពិត f(x) (sin x, cos x, ឬ eˣ)" },
    { color: "#db073d", label: "ពហុធា Taylor T_n(x) ដឺក្រេ n ផ្ចិត a = 0" },
    { color: "#009b5e", label: "ចំណុចផ្ចិត (0, f(0))" },
  ],
  "taylor-remainder-bound": [
    { color: "#0085dd", label: "អនុគមន៍ពិត f(x) = sin(x)" },
    { color: "#db073d", label: "ពហុធា Taylor T₃(x) = x − x³/6" },
    { color: "#009b5e", label: "លម្អៀងពិត |R₃(x₀)| ≤ |x₀|⁴ / 24 (វិសមភាព Taylor)" },
  ],
  "vector-components-3d": [
    { color: "#db073d", label: "វ៉ិចទ័រទីតាំង u = OP" },
    { color: "#0085dd", label: "សមាសភាគ u₁, u₂, u₃ តាមអ័ក្ស Ox, Oy, Oz" },
    { color: "#009b5e", label: "ចំណោល P′(u₁, u₂, 0) លើប្លង់ Oxy" },
  ],
  "vector-dot-projection": [
    { color: "#0085dd", label: "វ៉ិចទ័រ u (||u|| = 4)" },
    { color: "#db073d", label: "វ៉ិចទ័រ v (||v|| = 3)" },
    { color: "#009b5e", label: "ចំណោលកែង proj_u v" },
    { color: "#7950ee", label: "សមាសភាគកែង v − proj_u v" },
  ],
  "vector-cross-product-3d": [
    { color: "#0085dd", label: "វ៉ិចទ័រ u (||u|| = 2)" },
    { color: "#db073d", label: "វ៉ិចទ័រ v (||v|| = 1.5)" },
    { color: "#009b5e", label: "ផលគុណវ៉ិចទ័រ u × v" },
    { color: "#7950ee", label: "វ៉ិចទ័រ w (របៀបមាឌ)" },
  ],
  "line-direction-3d": [
    { color: "#7950ee", label: "បន្ទាត់ L: r = r₀ + t v" },
    { color: "#0085dd", label: "វ៉ិចទ័រទីតាំង r₀ = OP₀" },
    { color: "#009b5e", label: "t v ពី P₀ ទៅ P" },
    { color: "#db073d", label: "វ៉ិចទ័រទីតាំង r = OP" },
  ],
  "line-pair-3d": [
    { color: "#0085dd", label: "បន្ទាត់ L₁ ក្នុងប្លង់ក្រោម" },
    { color: "#db073d", label: "បន្ទាត់ L₂ ក្នុងប្លង់លើ" },
    { color: "#009b5e", label: "ចម្ងាយកែង h រវាងប្លង់ទាំងពីរ" },
  ],
  "plane-normal-3d": [
    { color: "#009b5e", label: "វ៉ិចទ័រណរម៉ាល់ n (ឬ n₁)" },
    { color: "#db073d", label: "វ៉ិចទ័រ P₀M, P₀P₁ ឬ n₂" },
    { color: "#b95a00", label: "មុំ ឬចម្ងាយ" },
  ],
};

const VECTOR_PRESETS = new Set([
  "vector-components-3d",
  "vector-dot-projection",
  "vector-cross-product-3d",
  "line-direction-3d",
  "line-pair-3d",
  "plane-normal-3d",
]);

/** Orthographic projection of (x, y, z) to SVG coordinates (Oz up, right-handed axes). */
function makeProjector3D({ cx, cy, scale, yawDeg, pitchDeg = 22 }) {
  const yaw = (yawDeg * Math.PI) / 180;
  const pitch = (pitchDeg * Math.PI) / 180;
  return ([x, y, z]) => [
    cx + scale * (-x * Math.sin(yaw) + y * Math.cos(yaw)),
    cy -
      scale *
        (-(x * Math.cos(yaw) + y * Math.sin(yaw)) * Math.sin(pitch) +
          z * Math.cos(pitch)),
  ];
}

/** SVG arrow between two screen points; the head shrinks with short arrows. */
function SvgArrow({ from, to, color, width = 3 }) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  if (len < 1.5) return null;
  const head = Math.min(6 + width * 1.8, len * 0.6);
  const half = head * 0.42;
  const ux = dx / len;
  const uy = dy / len;
  const bx = to[0] - ux * head;
  const by = to[1] - uy * head;
  return (
    <g>
      <line x1={from[0]} y1={from[1]} x2={bx} y2={by} stroke={color} strokeWidth={width} strokeLinecap="round" />
      <path
        d={`M ${to[0]} ${to[1]} L ${bx - uy * half} ${by + ux * half} L ${bx + uy * half} ${by - ux * half} Z`}
        fill={color}
      />
    </g>
  );
}

/** SVG label with a white halo so it stays readable over lines. */
function SvgLabel({ at, dx = 0, dy = 0, color, size = 14, children }) {
  return (
    <text
      x={at[0] + dx}
      y={at[1] + dy}
      textAnchor="middle"
      dominantBaseline="middle"
      fill={color}
      stroke="#ffffff"
      strokeWidth="3.5"
      paintOrder="stroke"
      fontSize={size}
      fontWeight="800"
    >
      {children}
    </text>
  );
}

export default function SlideGraph({ visualGraph, height = 270, isInModal = false }) {
  const [epsilon, setEpsilon] = useState(visualGraph?.epsilon ?? 0.6);
  const [delta, setDelta] = useState(visualGraph?.delta ?? 0.35);
  const [lineX, setLineX] = useState(visualGraph?.lineX ?? 1);
  const [slope, setSlope] = useState(visualGraph?.slope ?? 1.5);
  const [shiftH, setShiftH] = useState(visualGraph?.shiftH ?? 1.5);
  const [shiftK, setShiftK] = useState(visualGraph?.shiftK ?? 1);
  const [scaleC, setScaleC] = useState(visualGraph?.scaleC ?? 2);
  const [absMode, setAbsMode] = useState(visualGraph?.absMode ?? "outer");
  const [parabolaStep, setParabolaStep] = useState(visualGraph?.step ?? 4);
  const [secantH, setSecantH] = useState(visualGraph?.h ?? 1.2);
  const [nonDiffMode, setNonDiffMode] = useState(visualGraph?.mode ?? "corner");
  const [extremaX, setExtremaX] = useState(visualGraph?.x0 ?? -1);
  const [fermatMode, setFermatMode] = useState(visualGraph?.mode ?? "cubic");
  const [intervalIdx, setIntervalIdx] = useState(visualGraph?.candidateIdx ?? 3);
  const [rolleX, setRolleX] = useState(visualGraph?.rolleX ?? 3);
  const [mvtX, setMvtX] = useState(visualGraph?.mvtX ?? 1);
  const [curveX, setCurveX] = useState(visualGraph?.curveX ?? 1);
  const [sketchStep, setSketchStep] = useState(visualGraph?.sketchStep ?? 3);
  const [lhopX, setLhopX] = useState(visualGraph?.lhopX ?? 0.4);
  const [optX, setOptX] = useState(visualGraph?.optX ?? 10);
  const [antiC, setAntiC] = useState(visualGraph?.antiC ?? 0);
  const [partSampleFrac, setPartSampleFrac] = useState(visualGraph?.sampleFrac ?? 0.35);
  const [riemannN, setRiemannN] = useState(visualGraph?.n ?? 6);
  const [riemannMode, setRiemannMode] = useState(visualGraph?.mode ?? "right");
  const [signedB, setSignedB] = useState(visualGraph?.b ?? Math.PI * 1.5);
  const [ftcX, setFtcX] = useState(visualGraph?.x ?? 2.0);
  const [subB, setSubB] = useState(visualGraph?.b ?? 1.5);
  const [areaStripX, setAreaStripX] = useState(visualGraph?.stripX ?? -0.5);
  const [areaStripY, setAreaStripY] = useState(visualGraph?.stripY ?? 0.5);
  const [washerX, setWasherX] = useState(visualGraph?.x0 ?? 0.55);
  const [washerMode, setWasherMode] = useState(visualGraph?.mode ?? "washer");
  const [shellX, setShellX] = useState(visualGraph?.x0 ?? 1.25);
  const [arcN, setArcN] = useState(visualGraph?.n ?? 3);
  const [frustumX, setFrustumX] = useState(visualGraph?.x0 ?? 1.3);
  const [ibpB, setIbpB] = useState(visualGraph?.b ?? 1.7);
  const [trigSubCase, setTrigSubCase] = useState(visualGraph?.caseType ?? "sin");
  const [trigSubDeg, setTrigSubDeg] = useState(visualGraph?.deg ?? 38);
  const [pfCase, setPfCase] = useState(visualGraph?.caseType ?? "distinct");
  const [pfX, setPfX] = useState(visualGraph?.probeX ?? 0.5);
  const [numIntRule, setNumIntRule] = useState(visualGraph?.rule ?? "trapezoid");
  const [numIntN, setNumIntN] = useState(visualGraph?.n ?? 4);
  const [impType, setImpType] = useState(visualGraph?.impType ?? "type1");
  const [impP, setImpP] = useState(visualGraph?.p ?? 2.0);
  const [paramCurve, setParamCurve] = useState(visualGraph?.curve ?? "cycloid");
  const [paramT, setParamT] = useState(visualGraph?.t ?? 2.1);
  const [polarCurve, setPolarCurve] = useState(visualGraph?.curve ?? "cardioid");
  const [polarTheta, setPolarTheta] = useState(visualGraph?.theta ?? 1.05);
  const [polarAreaMode, setPolarAreaMode] = useState(visualGraph?.mode ?? "cardioid");
  const [polarAreaN, setPolarAreaN] = useState(visualGraph?.n ?? 12);
  const [seqType, setSeqType] = useState(visualGraph?.seqType ?? "rational");
  const [seqEps, setSeqEps] = useState(visualGraph?.eps ?? 0.3);
  const [seriesP, setSeriesP] = useState(visualGraph?.p ?? 2);
  const [seriesN, setSeriesN] = useState(visualGraph?.n ?? 6);
  const [seriesBound, setSeriesBound] = useState(visualGraph?.bound ?? "upper");
  const [altType, setAltType] = useState(visualGraph?.altType ?? "harmonic");
  const [altN, setAltN] = useState(visualGraph?.n ?? 6);
  const [expBase, setExpBase] = useState(visualGraph?.base ?? Math.E);
  const [decayK, setDecayK] = useState(visualGraph?.k ?? -0.35);
  const [hypX, setHypX] = useState(visualGraph?.x0 ?? 0.8);
  const [newtonX1, setNewtonX1] = useState(visualGraph?.x1 ?? 2.4);
  const [newtonFailMode, setNewtonFailMode] = useState(visualGraph?.mode ?? "horizontal");
  const [workMode, setWorkMode] = useState(visualGraph?.mode ?? "spring");
  const [workParam, setWorkParam] = useState(visualGraph?.param ?? 1.2);
  const [physMode, setPhysMode] = useState(visualGraph?.mode ?? "centroid");
  const [physParam, setPhysParam] = useState(visualGraph?.param ?? 2.0);
  const [conicMode, setConicMode] = useState(visualGraph?.mode ?? "parabola");
  const [conicParam, setConicParam] = useState(visualGraph?.param ?? 1.5);
  const [polarConicE, setPolarConicE] = useState(visualGraph?.e ?? 0.6);
  const [psMode, setPsMode] = useState(visualGraph?.mode ?? "geom");
  const [psDegree, setPsDegree] = useState(visualGraph?.n ?? 4);
  const [psIntervalCase, setPsIntervalCase] = useState(visualGraph?.caseType ?? "left-closed");
  const [taylorFn, setTaylorFn] = useState(visualGraph?.fn ?? "sin");
  const [taylorDeg, setTaylorDeg] = useState(visualGraph?.n ?? 5);
  const [taylorRemX, setTaylorRemX] = useState(visualGraph?.x0 ?? 1.0);
  const [vecU, setVecU] = useState(visualGraph?.u ?? [2, 3, 2]);
  const [vecYaw, setVecYaw] = useState(visualGraph?.yaw ?? 35);
  const [dotDeg, setDotDeg] = useState(visualGraph?.deg ?? 50);
  const [crossMode, setCrossMode] = useState(visualGraph?.mode ?? "uv");
  const [crossDeg, setCrossDeg] = useState(visualGraph?.deg ?? 70);
  const [crossW3, setCrossW3] = useState(visualGraph?.w3 ?? 1.6);
  const [lineT, setLineT] = useState(visualGraph?.t ?? 1);
  const [pairDeg, setPairDeg] = useState(visualGraph?.deg ?? 60);
  const [pairH, setPairH] = useState(visualGraph?.h ?? 1.4);
  const [planeMode, setPlaneMode] = useState(visualGraph?.mode ?? "plane");
  const [planeDeg, setPlaneDeg] = useState(visualGraph?.deg ?? 40);
  const [planeD, setPlaneD] = useState(visualGraph?.d ?? 1.6);
  const [showLegend, setShowLegend] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  useEffect(() => {
    if (!isPopupOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsPopupOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPopupOpen]);

  if (!visualGraph) return null;

  const { preset, captionKh } = visualGraph;
  const legendItems = PRESET_LEGENDS[preset] || [];
  const showLegendItems = isInModal || showLegend;
  const isCompact = !isInModal && height < 175;
  // The 3D vector figures need more room than a slide leaves once their sliders
  // and caption are stacked below. Small slides drop the caption, and the smallest
  // (height at SlideViewer's 96px floor) show the figure only: tap to enlarge it.
  const isVector = VECTOR_PRESETS.has(preset);
  const isVectorTiny = isVector && isCompact && height <= 100;
  const vectorHeight = !isCompact ? height : isVectorTiny ? height : height + 46;
  const vectorPad = isCompact ? "p-0" : "p-2 sm:p-3";

  return (
    <>
    <div
      className={`relative ${
        isInModal
          ? "space-y-3"
          : isCompact
          ? "surface-card rounded-xl p-2 space-y-1.5 text-[10px]"
          : "surface-card rounded-2xl p-3 sm:p-4 space-y-2.5"
      }`}
    >
      {!isInModal && legendItems.length === 0 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsPopupOpen(true);
          }}
          aria-label="ពង្រីកមើលក្រាបធំ"
          className="ios-glass md-state-layer absolute top-4 right-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-xl text-[#47010d] dark:text-[#fbecee] hover:text-[#db073d] active:scale-95 transition cursor-pointer"
          title="ពង្រីកមើលក្រាបធំ (Pop-up)"
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </button>
      )}
      {legendItems.length > 0 && (
        <div className="space-y-1.5 px-0.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              {legendItems.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#47010d] dark:text-[#e6bfc5] truncate"
                  title={item.label}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  {idx < legendItems.length - 1 && (
                    <span className="text-[#160002]/25 dark:text-white/25 mx-0.5">•</span>
                  )}
                </span>
              ))}
              {legendItems.length > 0 && (
                <span className="text-[11px] font-medium text-[#620116] dark:text-[#d8a7b1] truncate">
                  {showLegendItems ? "ការពន្យល់ពណ៌លើក្រាប" : "ចុច ? ដើម្បីមើលពណ៌"}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {!isInModal && legendItems.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowLegend((v) => !v);
                  }}
                  aria-expanded={showLegend}
                  aria-label="បើក/បិទការពន្យល់ពណ៌លើក្រាប"
                  className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold transition cursor-pointer ${
                    showLegend
                      ? "border-[#db073d] bg-[#db073d] text-white"
                      : "border-[#160002]/15 dark:border-white/20 bg-white dark:bg-white/10 text-[#7e021f] dark:text-[#ffb3c1] hover:bg-[#ffe9e8]"
                  }`}
                  title="បង្ហាញ ឬលាក់ការពន្យល់ពណ៌"
                >
                  ?
                </button>
              )}
              {!isInModal && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPopupOpen(true);
                  }}
                  aria-label="ពង្រីកមើលក្រាបធំ"
                  className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#160002]/15 dark:border-white/20 bg-white dark:bg-white/10 text-[#47010d] dark:text-[#fbecee] hover:border-[#db073d] hover:bg-[#ffe9e8] hover:text-[#db073d] transition cursor-pointer"
                  title="ពង្រីកមើលក្រាបធំ (Pop-up)"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
          {showLegendItems && legendItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 animate-fade-fast">
              {legendItems.map((item, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#160002]/[0.08] dark:border-white/15 bg-[#faf6f7] dark:bg-white/5 px-2.5 py-0.5 text-[11px] font-bold text-[#160002] dark:text-[#fbecee]"
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span>{item.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}
      <div className={`overflow-hidden rounded-xl border border-[#160002]/[0.06] dark:border-white/10 bg-[#faf6f7]/50 dark:bg-white/[0.02] ${isInModal ? "[&_svg]:max-h-[60vh]!" : ""}`}>
        {preset === "hole-limit" && (
          <Mafs height={height} viewBox={{ x: [-2, 4], y: [-1, 5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => (Math.abs(x - 1) < 0.06 ? NaN : x + 1)} color="#0085dd" weight={3} />
            <Line.Segment point1={[1, 0]} point2={[1, 2]} style="dashed" color="#db073d" opacity={0.6} />
            <Line.Segment point1={[0, 2]} point2={[1, 2]} style="dashed" color="#009b5e" opacity={0.6} />
            {/* Open circle (hole) at (1, 2) */}
            <Circle center={[1, 2]} radius={0.14} color="#db073d" fillOpacity={0} strokeStyle="solid" weight={3} />
            <Point x={1} y={0} color="#db073d" />
            <Point x={0} y={2} color="#009b5e" />
          </Mafs>
        )}

        {preset === "one-sided-jump" && (
          <Mafs height={height} viewBox={{ x: [-4, 4], y: [-2.5, 2.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => (x < -0.05 ? -1 : NaN)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => (x > 0.05 ? 1 : NaN)} color="#0097a8" weight={3} />
            <Circle center={[0, -1]} radius={0.13} color="#db073d" fillOpacity={0} weight={3} />
            <Circle center={[0, 1]} radius={0.13} color="#0097a8" fillOpacity={0} weight={3} />
          </Mafs>
        )}

        {preset === "squeeze-theorem" && (
          <Mafs height={height} viewBox={{ x: [-1.8, 1.8], y: [-1.5, 1.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x} color="#009b5e" weight={2} style="dashed" />
            <Plot.OfX y={(x) => -x * x} color="#0097a8" weight={2} style="dashed" />
            <Plot.OfX
              y={(x) => (Math.abs(x) < 0.005 ? 0 : x * x * Math.sin(8 / x))}
              color="#db073d"
              weight={2.5}
            />
            <Point x={0} y={0} color="#009b5e" />
          </Mafs>
        )}

        {preset === "trig-limit" && (
          <Mafs height={height} viewBox={{ x: [-6, 6], y: [-0.6, 1.6] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX
              y={(x) => (Math.abs(x) < 0.05 ? NaN : Math.sin(x) / x)}
              color="#0085dd"
              weight={3}
            />
            <Circle center={[0, 1]} radius={0.16} color="#db073d" fillOpacity={0} weight={3} />
          </Mafs>
        )}

        {preset === "asymptotes" && (
          <Mafs height={height} viewBox={{ x: [-5, 7], y: [-4, 8] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {/* Horizontal Asymptote y = 2 */}
            <Line.Segment point1={[-10, 2]} point2={[10, 2]} style="dashed" color="#0097a8" weight={2} />
            {/* Vertical Asymptote x = 1 */}
            <Line.Segment point1={[1, -10]} point2={[1, 12]} style="dashed" color="#db073d" weight={2} />
            {/* Left branch x < 1 */}
            <Plot.OfX
              y={(x) => (x < 0.92 ? (2 * x + 1) / (x - 1) : NaN)}
              color="#0085dd"
              weight={3}
            />
            {/* Right branch x > 1 */}
            <Plot.OfX
              y={(x) => (x > 1.08 ? (2 * x + 1) / (x - 1) : NaN)}
              color="#0085dd"
              weight={3}
            />
          </Mafs>
        )}

        {preset === "epsilon-n" && (() => {
          const L = 2;
          const eps = Math.max(0.3, Math.min(1.2, epsilon));
          const N = 3 / eps;
          return (
            <Mafs height={height} viewBox={{ x: [-0.5, 11.5], y: [-0.5, 5.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {/* Green horizontal epsilon-band around L = 2 */}
              <Polygon
                points={[[-1, L - eps], [13, L - eps], [13, L + eps], [-1, L + eps]]}
                color="#009b5e"
                fillOpacity={0.14}
                strokeOpacity={0}
              />
              {/* Teal region x > N */}
              <Polygon
                points={[[N, L - eps], [13, L - eps], [13, L + eps], [N, L + eps]]}
                color="#0097a8"
                fillOpacity={0.18}
                strokeOpacity={0}
              />
              {/* Limit line y = 2 */}
              <Line.Segment point1={[-1, L]} point2={[13, L]} style="dashed" color="#009b5e" weight={2} />
              <Line.Segment point1={[-1, L + eps]} point2={[13, L + eps]} style="dashed" color="#009b5e" opacity={0.5} />
              <Line.Segment point1={[-1, L - eps]} point2={[13, L - eps]} style="dashed" color="#009b5e" opacity={0.5} />
              {/* Threshold line x = N */}
              <Line.Segment point1={[N, -0.5]} point2={[N, 5.5]} style="dashed" color="#db073d" weight={2.5} />
              {/* Curve f(x) = 2 + 3/x */}
              <Plot.OfX
                y={(x) => (x > 0.4 ? 2 + 3 / x : NaN)}
                color="#0085dd"
                weight={3}
              />
              <Point x={N} y={L + eps} color="#db073d" />
              <Point x={N} y={0} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "discontinuity-types" && (
          <Mafs height={height} viewBox={{ x: [-1.5, 4], y: [-0.5, 4.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => (Math.abs(x - 1) < 0.06 ? NaN : x + 1)} color="#0085dd" weight={3} />
            <Line.Segment point1={[1, 0]} point2={[1, 3.5]} style="dashed" color="#db073d" opacity={0.45} />
            {/* Hole at (1, 2) where limit = 2 */}
            <Circle center={[1, 2]} radius={0.14} color="#0097a8" fillOpacity={0} weight={3} />
            {/* Actual defined value f(1) = 3.5 */}
            <Point x={1} y={3.5} color="#db073d" />
          </Mafs>
        )}

        {preset === "ivt-theorem" && (
          <Mafs height={height} viewBox={{ x: [-1, 2.2], y: [-2, 2.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x * x - 3 * x + 1} color="#0085dd" weight={3} />
            {/* f(0) = 1 > 0 */}
            <Point x={0} y={1} color="#0097a8" />
            {/* f(1) = -1 < 0 */}
            <Point x={1} y={-1} color="#db073d" />
            {/* Root c ≈ 0.3473 where f(c) = 0 */}
            <Point x={0.3473} y={0} color="#009b5e" />
          </Mafs>
        )}

        {preset === "epsilon-delta" && (
          <Mafs height={height} viewBox={{ x: [-1, 4], y: [-0.5, 4] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {(() => {
              const x0 = 1.5;
              const L = 0.5 * x0 * x0 + 0.5;
              return (
                <>
                  <Polygon
                    points={[
                      [-10, L - epsilon],
                      [10, L - epsilon],
                      [10, L + epsilon],
                      [-10, L + epsilon],
                    ]}
                    color="#009b5e"
                    fillOpacity={0.15}
                    strokeOpacity={0.5}
                    strokeStyle="dashed"
                  />
                  <Polygon
                    points={[
                      [x0 - delta, -10],
                      [x0 + delta, -10],
                      [x0 + delta, 10],
                      [x0 - delta, 10],
                    ]}
                    color="#0097a8"
                    fillOpacity={0.15}
                    strokeOpacity={0.5}
                    strokeStyle="dashed"
                  />
                  <Plot.OfX y={(x) => 0.5 * x * x + 0.5} color="#0085dd" weight={3} />
                  <Line.Segment point1={[x0, 0]} point2={[x0, L]} style="dashed" color="#47010d" opacity={0.5} />
                  <Line.Segment point1={[0, L]} point2={[x0, L]} style="dashed" color="#47010d" opacity={0.5} />
                  <Point x={x0} y={L} color="#db073d" />
                </>
              );
            })()}
          </Mafs>
        )}

        {preset === "function-mapping" && (
          <div className="p-3 sm:p-4 bg-white">
            <svg
              viewBox="0 0 460 220"
              className="w-full h-auto max-h-[250px] mx-auto"
              role="img"
              aria-label="គំនូសតាងព្រួញបង្ហាញការផ្គូផ្គងពីដែនកំណត់ D ទៅសំណុំរូបភាព"
            >
              <defs>
                <marker
                  id="fn-arrow"
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#db073d" />
                </marker>
              </defs>

              {/* Domain Oval (D) */}
              <ellipse
                cx="105"
                cy="118"
                rx="68"
                ry="84"
                fill="#fff5f5"
                stroke="#db073d"
                strokeWidth="2.2"
              />
              <text
                x="105"
                y="22"
                textAnchor="middle"
                className="fill-[#9c0329] text-[13px] font-bold"
              >
                ដែនកំណត់ (Domain D)
              </text>

              {/* Codomain Oval (E) */}
              <ellipse
                cx="355"
                cy="118"
                rx="72"
                ry="84"
                fill="#f0f9ff"
                stroke="#0085dd"
                strokeWidth="2.2"
              />
              <text
                x="355"
                y="22"
                textAnchor="middle"
                className="fill-[#005c9e] text-[13px] font-bold"
              >
                សំណុំគោលដៅ (Codomain E)
              </text>

              {/* Range inner highlight */}
              <ellipse
                cx="355"
                cy="102"
                rx="50"
                ry="56"
                fill="#e7f7f0"
                stroke="#009b5e"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
              <text
                x="355"
                y="148"
                textAnchor="middle"
                className="fill-[#006e42] text-[10px] font-bold"
              >
                សំណុំរូបភាព (Range)
              </text>

              {/* Function label f */}
              <text
                x="230"
                y="46"
                textAnchor="middle"
                className="fill-[#db073d] text-[15px] font-bold italic"
              >
                f : D → E
              </text>

              {/* Arrows x -> f(x) */}
              <path
                d="M 122 68 Q 230 56 334 68"
                fill="none"
                stroke="#db073d"
                strokeWidth="2"
                markerEnd="url(#fn-arrow)"
              />
              <path
                d="M 122 102 Q 230 92 334 98"
                fill="none"
                stroke="#db073d"
                strokeWidth="2"
                markerEnd="url(#fn-arrow)"
              />
              <path
                d="M 122 136 Q 230 122 334 104"
                fill="none"
                stroke="#db073d"
                strokeWidth="2"
                markerEnd="url(#fn-arrow)"
              />
              <path
                d="M 122 170 Q 230 154 334 128"
                fill="none"
                stroke="#db073d"
                strokeWidth="2"
                markerEnd="url(#fn-arrow)"
              />

              {/* Domain Elements */}
              {[
                { label: "1", y: 68 },
                { label: "2", y: 102 },
                { label: "3", y: 136 },
                { label: "4", y: 170 },
              ].map((item) => (
                <g key={item.label}>
                  <circle cx="114" cy={item.y} r="4.5" fill="#db073d" />
                  <text
                    x="92"
                    y={item.y + 4}
                    textAnchor="end"
                    className="fill-[#160002] text-[13px] font-bold"
                  >
                    {item.label}
                  </text>
                </g>
              ))}

              {/* Codomain / Range Elements */}
              {[
                { label: "a = f(1)", y: 68, inRange: true },
                { label: "b = f(2) = f(3)", y: 100, inRange: true },
                { label: "c = f(4)", y: 128, inRange: true },
                { label: "d (គ្មានព្រួញចូល)", y: 180, inRange: false },
              ].map((item) => (
                <g key={item.label}>
                  <circle
                    cx="342"
                    cy={item.y}
                    r="4.5"
                    fill={item.inRange ? "#009b5e" : "#94a3b8"}
                  />
                  <text
                    x="352"
                    y={item.y + 4}
                    textAnchor="start"
                    className={`text-[11px] font-bold ${
                      item.inRange ? "fill-[#005936]" : "fill-[#64748b]"
                    }`}
                  >
                    {item.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        )}

        {preset === "vertical-line-pass" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 3.5], y: [-2, 4.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x - 1} color="#0085dd" weight={3} />
            <Line.Segment point1={[lineX, -3]} point2={[lineX, 5]} style="dashed" color="#009b5e" weight={2.5} />
            <Point x={lineX} y={lineX * lineX - 1} color="#009b5e" />
          </Mafs>
        )}

        {preset === "vertical-line-fail" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 3.5], y: [-3, 3] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Circle center={[0, 0]} radius={2} color="#0085dd" fillOpacity={0} weight={3} />
            <Line.Segment point1={[1, -3]} point2={[1, 3]} style="dashed" color="#db073d" weight={2.5} />
            <Point x={1} y={Math.sqrt(3)} color="#db073d" />
            <Point x={1} y={-Math.sqrt(3)} color="#db073d" />
          </Mafs>
        )}

        {preset === "piecewise-function" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 4.5], y: [-1.5, 5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {/* f(x) = x^2 for x < 1 */}
            <Plot.OfX y={(x) => (x < 0.96 ? x * x : NaN)} color="#0085dd" weight={3} />
            <Circle center={[1, 1]} radius={0.13} color="#0085dd" fillOpacity={0} weight={3} />
            {/* f(1) = 3 */}
            <Point x={1} y={3} color="#db073d" />
            {/* f(x) = x + 1 for x > 1 */}
            <Plot.OfX y={(x) => (x > 1.04 ? x + 1 : NaN)} color="#009b5e" weight={3} />
            <Circle center={[1, 2]} radius={0.13} color="#009b5e" fillOpacity={0} weight={3} />
          </Mafs>
        )}

        {preset === "linear-slope" && (
          <Mafs height={height} viewBox={{ x: [-4, 4], y: [-3, 5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => slope * x + 1} color="#0085dd" weight={3} />
            <Point x={0} y={1} color="#db073d" />
            <Line.Segment point1={[0, 1]} point2={[1, 1]} style="dashed" color="#009b5e" weight={2} />
            <Line.Segment point1={[1, 1]} point2={[1, slope + 1]} style="dashed" color="#009b5e" weight={2} />
            <Point x={1} y={slope + 1} color="#009b5e" />
          </Mafs>
        )}

        {preset === "trig-sine-cosine" && (
          <Mafs height={height} viewBox={{ x: [-6.5, 6.5], y: [-1.8, 1.8] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => Math.sin(x)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => Math.cos(x)} color="#0085dd" weight={2.5} style="dashed" />
            <Point x={0} y={0} color="#db073d" />
            <Point x={0} y={1} color="#0085dd" />
          </Mafs>
        )}

        {preset === "exp-log-inverse" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 5.5], y: [-3, 5.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x} color="#64748b" weight={1.5} style="dashed" />
            <Plot.OfX y={(x) => Math.exp(x)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => (x > 0.02 ? Math.log(x) : NaN)} color="#009b5e" weight={3} />
            <Point x={0} y={1} color="#db073d" />
            <Point x={1} y={0} color="#009b5e" />
          </Mafs>
        )}

        {preset === "graph-shift-scale" && (
          <Mafs height={height} viewBox={{ x: [-4.5, 4.5], y: [-3, 6] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x} color="#0085dd" weight={2} style="dashed" />
            <Plot.OfX y={(x) => (x - shiftH) * (x - shiftH) + shiftK} color="#db073d" weight={3} />
            <Point x={0} y={0} color="#0085dd" />
            <Point x={shiftH} y={shiftK} color="#db073d" />
          </Mafs>
        )}

        {preset === "inverse-reflection" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 5], y: [-3.5, 5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x} color="#64748b" weight={1.5} style="dashed" />
            <Plot.OfX y={(x) => (x >= 0 ? x * x : NaN)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => (x >= 0 ? Math.sqrt(x) : NaN)} color="#009b5e" weight={3} />
            <Point x={2} y={4} color="#db073d" />
            <Point x={4} y={2} color="#009b5e" />
            <Line.Segment point1={[2, 4]} point2={[4, 2]} style="dashed" color="#0097a8" weight={1.5} />
          </Mafs>
        )}

        {preset === "graph-scaling" && (
          <Mafs height={height} viewBox={{ x: [-6.3, 6.3], y: [-3.2, 3.2] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => Math.sin(x)} color="#0085dd" weight={2} style="dashed" />
            <Plot.OfX y={(x) => scaleC * Math.sin(x)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => Math.sin(scaleC * x)} color="#009b5e" weight={2.5} />
          </Mafs>
        )}

        {preset === "graph-reflection" && (
          <Mafs height={height} viewBox={{ x: [-4.5, 4.5], y: [-3, 3] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => (x >= 0 ? Math.sqrt(x) : NaN)} color="#0085dd" weight={2.5} style="dashed" />
            <Plot.OfX y={(x) => (x >= 0 ? -Math.sqrt(x) : NaN)} color="#db073d" weight={3} />
            <Plot.OfX y={(x) => (x <= 0 ? Math.sqrt(-x) : NaN)} color="#009b5e" weight={3} />
            <Point x={1} y={1} color="#0085dd" />
            <Point x={1} y={-1} color="#db073d" />
            <Point x={-1} y={1} color="#009b5e" />
          </Mafs>
        )}

        {preset === "graph-abs-transform" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 3.5], y: [-2, 4] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x - 2 * x} color="#0085dd" weight={2} style="dashed" />
            {absMode === "outer" ? (
              <Plot.OfX y={(x) => Math.abs(x * x - 2 * x)} color="#db073d" weight={3} />
            ) : (
              <Plot.OfX y={(x) => Math.abs(x) * Math.abs(x) - 2 * Math.abs(x)} color="#009b5e" weight={3} />
            )}
          </Mafs>
        )}

        {preset === "example-parabola-steps" && (
          <Mafs height={height} viewBox={{ x: [-3.5, 4.5], y: [-5, 5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {parabolaStep === 1 && (
              <>
                <Plot.OfX y={(x) => x * x} color="#db073d" weight={3} />
                <Point x={0} y={0} color="#db073d" />
              </>
            )}
            {parabolaStep === 2 && (
              <>
                <Plot.OfX y={(x) => x * x} color="#0085dd" weight={2} style="dashed" />
                <Plot.OfX y={(x) => (x - 1) * (x - 1)} color="#db073d" weight={3} />
                <Point x={0} y={0} color="#0085dd" />
                <Point x={1} y={0} color="#db073d" />
              </>
            )}
            {parabolaStep === 3 && (
              <>
                <Plot.OfX y={(x) => (x - 1) * (x - 1)} color="#0085dd" weight={2} style="dashed" />
                <Plot.OfX y={(x) => -2 * (x - 1) * (x - 1)} color="#db073d" weight={3} />
                <Point x={1} y={0} color="#db073d" />
              </>
            )}
            {parabolaStep === 4 && (
              <>
                <Plot.OfX y={(x) => -2 * (x - 1) * (x - 1)} color="#0085dd" weight={2} style="dashed" />
                <Plot.OfX y={(x) => -2 * (x - 1) * (x - 1) + 3} color="#db073d" weight={3} />
                <Point x={1} y={0} color="#0085dd" />
                <Point x={1} y={3} color="#db073d" />
              </>
            )}
          </Mafs>
        )}

        {preset === "secant-to-tangent" && (() => {
          const x0 = 1;
          const y0 = 1;
          const x1 = x0 + secantH;
          const y1 = x1 * x1;
          const secSlope = (y1 - y0) / secantH;
          return (
            <Mafs height={height} viewBox={{ x: [-1.5, 4], y: [-1, 6.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => x * x} color="#0085dd" weight={3} />
              {/* True Tangent at x = 1: y = 2x - 1 */}
              <Plot.OfX y={(x) => 2 * x - 1} color="#db073d" weight={2.5} />
              {/* Secant line through (1,1) and (1+h, (1+h)^2) */}
              <Plot.OfX y={(x) => y0 + secSlope * (x - x0)} color="#009b5e" weight={2} style="dashed" />
              <Point x={x0} y={y0} color="#db073d" />
              <Point x={x1} y={y1} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "non-diff-corner" && (
          <Mafs height={height} viewBox={{ x: [-3, 3], y: [-2.2, 3] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {nonDiffMode === "corner" ? (
              <>
                <Plot.OfX y={(x) => Math.abs(x)} color="#db073d" weight={3} />
                <Point x={0} y={0} color="#db073d" />
              </>
            ) : (
              <>
                <Plot.OfX y={(x) => Math.cbrt(x)} color="#db073d" weight={3} />
                <Line.Segment point1={[0, -2]} point2={[0, 2]} style="dashed" color="#0097a8" weight={2} />
                <Point x={0} y={0} color="#db073d" />
              </>
            )}
          </Mafs>
        )}

        {preset === "secant-rate" && (
          <Mafs height={height} viewBox={{ x: [-1, 3.5], y: [-0.8, 5.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x} color="#0085dd" weight={3} />
            {/* Secant line through P(1,1) and Q(2,4): y = 3x - 2 */}
            <Plot.OfX y={(x) => 3 * x - 2} color="#009b5e" weight={2.5} />
            {/* Δx and Δy triangle */}
            <Line.Segment point1={[1, 1]} point2={[2, 1]} style="dashed" color="#b95a00" weight={2} />
            <Line.Segment point1={[2, 1]} point2={[2, 4]} style="dashed" color="#b95a00" weight={2} />
            <Point x={1} y={1} color="#db073d" />
            <Point x={2} y={4} color="#009b5e" />
          </Mafs>
        )}

        {preset === "tangent-normal" && (
          <Mafs height={height} viewBox={{ x: [-1.5, 5], y: [-3.5, 3.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => x * x - 3 * x + 1} color="#0085dd" weight={3} />
            <Plot.OfX y={(x) => x - 3} color="#db073d" weight={2.5} />
            <Plot.OfX y={(x) => -x + 1} color="#009b5e" weight={2.5} style="dashed" />
            <Point x={2} y={-1} color="#db073d" />
          </Mafs>
        )}

        {preset === "chain-rule-flow" && (
          <div className="w-full overflow-x-auto bg-white px-3 py-5">
            <svg
              viewBox="0 0 640 190"
              className="mx-auto h-auto w-full max-w-[600px]"
              role="img"
              aria-label="ដ្យាក្រាមអនុគមន៍បណ្តាក់ g(f(x))"
            >
              <defs>
                <marker id="arrowBlue" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0085dd" />
                </marker>
                <marker id="arrowGreen" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#009b5e" />
                </marker>
                <marker id="arrowRed" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#db073d" />
                </marker>
              </defs>

              {/* Node 1: x */}
              <rect x="24" y="34" width="120" height="64" rx="14" fill="#fffafa" stroke="#fdbcbc" strokeWidth="2" />
              <text x="84" y="62" textAnchor="middle" fontSize="20" fontWeight="700" fill="#160002">x</text>
              <text x="84" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#7e021f">អថេរដើម</text>

              {/* Arrow 1: f (inner) */}
              <line x1="148" y1="66" x2="246" y2="66" stroke="#0085dd" strokeWidth="2.5" markerEnd="url(#arrowBlue)" />
              <text x="197" y="48" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0085dd">f (ខាងក្នុង)</text>
              <text x="197" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0085dd">× f'(x)</text>

              {/* Node 2: u = f(x) */}
              <rect x="254" y="34" width="132" height="64" rx="14" fill="#eff6ff" stroke="#0085dd" strokeWidth="2" />
              <text x="320" y="62" textAnchor="middle" fontSize="18" fontWeight="700" fill="#0f172a">u = f(x)</text>
              <text x="320" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#0085dd">អថេរកណ្តាល</text>

              {/* Arrow 2: g (outer) */}
              <line x1="390" y1="66" x2="486" y2="66" stroke="#009b5e" strokeWidth="2.5" markerEnd="url(#arrowGreen)" />
              <text x="438" y="48" textAnchor="middle" fontSize="13" fontWeight="700" fill="#009b5e">g (ខាងក្រៅ)</text>
              <text x="438" y="86" textAnchor="middle" fontSize="12" fontWeight="700" fill="#009b5e">× g'(u)</text>

              {/* Node 3: y = g(u) */}
              <rect x="494" y="34" width="126" height="64" rx="14" fill="#ecfdf5" stroke="#009b5e" strokeWidth="2" />
              <text x="557" y="62" textAnchor="middle" fontSize="17" fontWeight="700" fill="#064e3b">y = g(u)</text>
              <text x="557" y="84" textAnchor="middle" fontSize="11" fontWeight="600" fill="#009b5e">លទ្ធផល</text>

              {/* Bottom curved arc: composite derivative */}
              <path
                d="M 84 106 Q 320 176 550 108"
                fill="none"
                stroke="#db073d"
                strokeWidth="2.5"
                strokeDasharray="6 4"
                markerEnd="url(#arrowRed)"
              />
              <rect x="200" y="138" width="240" height="32" rx="10" fill="#ffe9e8" stroke="#fdbcbc" strokeWidth="1.5" />
              <text x="320" y="159" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9c0329">
                (g ∘ f)'(x) = g'(f(x)) · f'(x)
              </text>
            </svg>
          </div>
        )}

        {preset === "circle-tangent" && (
          <Mafs height={height} viewBox={{ x: [-7, 9], y: [-6.5, 7.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Circle center={[0, 0]} radius={5} color="#0085dd" fillOpacity={0.05} />
            {/* Radius OM from (0,0) to M(3,4) */}
            <Line.Segment point1={[0, 0]} point2={[3, 4]} style="dashed" color="#009b5e" weight={2.5} />
            {/* Tangent line 3x + 4y = 25 => y = -3/4 x + 25/4 */}
            <Plot.OfX y={(x) => (-3 / 4) * x + 25 / 4} color="#db073d" weight={2.5} />
            <Point x={0} y={0} color="#64748b" />
            <Point x={3} y={4} color="#db073d" />
          </Mafs>
        )}

        {preset === "folium-descartes" && (
          <Mafs height={height} viewBox={{ x: [-4.5, 6.5], y: [-4.5, 6.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {/* Asymptote x + y = -2 */}
            <Plot.OfX y={(x) => -x - 2} color="#64748b" weight={1.5} style="dashed" />
            {/* Folium of Descartes: x = 6t/(1+t³), y = 6t²/(1+t³) */}
            <Plot.Parametric
              t={[-0.74, 14]}
              xy={(t) => {
                const d = 1 + t * t * t;
                return [(6 * t) / d, (6 * t * t) / d];
              }}
              color="#0085dd"
              weight={3}
            />
            <Plot.Parametric
              t={[-14, -1.32]}
              xy={(t) => {
                const d = 1 + t * t * t;
                return [(6 * t) / d, (6 * t * t) / d];
              }}
              color="#0085dd"
              weight={3}
            />
            {/* Tangent line at A(3, 3): y = -x + 6 */}
            <Plot.OfX y={(x) => -x + 6} color="#db073d" weight={2.5} />
            <Point x={3} y={3} color="#db073d" />
          </Mafs>
        )}

        {preset === "sliding-ladder" && (
          <div className="w-full overflow-x-auto bg-white px-3 py-4">
            <svg
              viewBox="0 0 460 220"
              className="mx-auto h-auto w-full max-w-[440px]"
              role="img"
              aria-label="ដ្យាក្រាមជណ្តើររអិល x² + y² = L²"
            >
              <defs>
                <marker id="arrowBlueL" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0085dd" />
                </marker>
                <marker id="arrowGreenL" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#009b5e" />
                </marker>
              </defs>

              {/* Wall & Floor */}
              <line x1="90" y1="20" x2="90" y2="180" stroke="#334155" strokeWidth="4" />
              <line x1="90" y1="180" x2="410" y2="180" stroke="#334155" strokeWidth="4" />
              {/* Right angle mark */}
              <rect x="90" y="164" width="16" height="16" fill="none" stroke="#64748b" strokeWidth="1.5" />

              {/* Ladder */}
              <line x1="90" y1="45" x2="290" y2="180" stroke="#db073d" strokeWidth="5" strokeLinecap="round" />
              <circle cx="90" cy="45" r="5" fill="#009b5e" />
              <circle cx="290" cy="180" r="5" fill="#0085dd" />

              {/* Labels */}
              <text x="205" y="102" fontSize="14" fontWeight="700" fill="#db073d">L = 5 m</text>
              <text x="54" y="116" fontSize="14" fontWeight="700" fill="#009b5e">y(t)</text>
              <text x="180" y="202" fontSize="14" fontWeight="700" fill="#0085dd">x(t)</text>

              {/* dy/dt arrow (down) */}
              <line x1="72" y1="48" x2="72" y2="90" stroke="#009b5e" strokeWidth="2.5" markerEnd="url(#arrowGreenL)" />
              <text x="12" y="72" fontSize="12" fontWeight="700" fill="#009b5e">dy/dt &lt; 0</text>

              {/* dx/dt arrow (right) */}
              <line x1="302" y1="168" x2="368" y2="168" stroke="#0085dd" strokeWidth="2.5" markerEnd="url(#arrowBlueL)" />
              <text x="315" y="156" fontSize="12" fontWeight="700" fill="#0085dd">dx/dt &gt; 0</text>

              {/* Equation badge */}
              <rect x="275" y="26" width="165" height="46" rx="10" fill="#ffe9e8" stroke="#fdbcbc" strokeWidth="1.5" />
              <text x="357" y="46" textAnchor="middle" fontSize="12" fontWeight="700" fill="#9c0329">x² + y² = 25</text>
              <text x="357" y="63" textAnchor="middle" fontSize="11" fontWeight="700" fill="#47010d">x·(dx/dt) + y·(dy/dt) = 0</text>
            </svg>
          </div>
        )}

        {preset === "linear-approx" && (
          <Mafs height={height} viewBox={{ x: [0, 8.5], y: [0, 3.6] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            <Plot.OfX y={(x) => (x >= 0 ? Math.sqrt(x) : NaN)} color="#0085dd" weight={3} />
            <Plot.OfX y={(x) => 2 + 0.25 * (x - 4)} color="#db073d" weight={2.5} />
            {/* dx and dy/Δy comparison at x = 7 */}
            <Line.Segment point1={[4, 2]} point2={[7, 2]} style="dashed" color="#64748b" weight={1.8} />
            <Line.Segment point1={[7, 2]} point2={[7, 2.75]} style="dashed" color="#009b5e" weight={2.2} />
            <Point x={4} y={2} color="#db073d" />
            <Point x={7} y={Math.sqrt(7)} color="#0085dd" />
            <Point x={7} y={2.75} color="#009b5e" />
          </Mafs>
        )}

        {preset === "expanding-sphere" && (
          <div className="w-full overflow-x-auto bg-white px-3 py-4">
            <svg
              viewBox="0 0 460 210"
              className="mx-auto h-auto w-full max-w-[440px]"
              role="img"
              aria-label="ដ្យាក្រាមបាល់ប៉ោងរាងស្វ៊ែរពង្រីក"
            >
              <defs>
                <radialGradient id="sphereGrad" cx="38%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#eff6ff" />
                  <stop offset="70%" stopColor="#bfdbfe" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#0085dd" stopOpacity="0.28" />
                </radialGradient>
                <marker id="arrowRedSp" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#db073d" />
                </marker>
              </defs>

              {/* Outer expanding sphere */}
              <circle cx="155" cy="105" r="76" fill="url(#sphereGrad)" stroke="#0085dd" strokeWidth="2.5" />
              {/* Equatorial ellipse for 3D depth */}
              <ellipse cx="155" cy="105" rx="76" ry="22" fill="none" stroke="#0085dd" strokeWidth="1.5" strokeDasharray="5 4" />
              {/* Inner previous radius dashed circle */}
              <circle cx="155" cy="105" r="48" fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 4" />

              {/* Center & Radius arrow */}
              <circle cx="155" cy="105" r="3.5" fill="#160002" />
              <line x1="155" y1="105" x2="226" y2="85" stroke="#db073d" strokeWidth="2.5" markerEnd="url(#arrowRedSp)" />
              <text x="194" y="84" fontSize="13" fontWeight="700" fill="#db073d">r(t)</text>

              {/* Expansion outward arrows */}
              <line x1="155" y1="24" x2="155" y2="8" stroke="#db073d" strokeWidth="2" markerEnd="url(#arrowRedSp)" />
              <line x1="236" y1="105" x2="254" y2="105" stroke="#db073d" strokeWidth="2" markerEnd="url(#arrowRedSp)" />
              <line x1="74" y1="105" x2="56" y2="105" stroke="#db073d" strokeWidth="2" markerEnd="url(#arrowRedSp)" />

              {/* Info card */}
              <rect x="275" y="42" width="168" height="122" rx="12" fill="#fffafa" stroke="#fdbcbc" strokeWidth="1.5" />
              <text x="359" y="68" textAnchor="middle" fontSize="13" fontWeight="700" fill="#9c0329">V = (4/3)πr³</text>
              <text x="359" y="92" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0085dd">dV/dt = 100 cm³/s</text>
              <line x1="292" y1="106" x2="426" y2="106" stroke="#ffd3d2" strokeWidth="1" />
              <text x="359" y="128" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#160002">ត្រង់ r = 5 cm៖</text>
              <text x="359" y="148" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db073d">dr/dt = 1/π cm/s</text>
            </svg>
          </div>
        )}

        {preset === "conical-tank" && (
          <div className="w-full overflow-x-auto bg-white px-3 py-4">
            <svg
              viewBox="0 0 460 225"
              className="mx-auto h-auto w-full max-w-[440px]"
              role="img"
              aria-label="ដ្យាក្រាមអាងទឹករាងកោណ និងត្រីកោណដូចគ្នា"
            >
              <defs>
                <marker id="arrowBlueC" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
                  <path d="M0,0 L8,4 L0,8 Z" fill="#0085dd" />
                </marker>
              </defs>

              {/* Water fill (lower half of inverted cone) */}
              <polygon points="108,118 202,118 155,198" fill="#bfdbfe" fillOpacity="0.65" />
              <ellipse cx="155" cy="118" rx="47" ry="11" fill="#93c5fd" fillOpacity="0.7" stroke="#0085dd" strokeWidth="1.8" />

              {/* Outer inverted cone */}
              <ellipse cx="155" cy="36" rx="86" ry="16" fill="#f8fafc" fillOpacity="0.55" stroke="#334155" strokeWidth="2.2" />
              <line x1="69" y1="36" x2="155" y2="198" stroke="#334155" strokeWidth="2.2" />
              <line x1="241" y1="36" x2="155" y2="198" stroke="#334155" strokeWidth="2.2" />

              {/* Center axis & similar right triangles highlight */}
              <line x1="155" y1="36" x2="155" y2="198" stroke="#db073d" strokeWidth="2" strokeDasharray="4 3" />
              <line x1="155" y1="36" x2="241" y2="36" stroke="#db073d" strokeWidth="2.2" />
              <line x1="155" y1="118" x2="202" y2="118" stroke="#db073d" strokeWidth="2.2" />

              {/* Dimension labels */}
              <text x="196" y="30" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db073d">R = 4 m</text>
              <text x="178" y="112" textAnchor="middle" fontSize="12" fontWeight="700" fill="#db073d">r(t)</text>
              <text x="136" y="162" textAnchor="end" fontSize="12" fontWeight="700" fill="#0085dd">h(t)</text>
              <text x="52" y="122" textAnchor="end" fontSize="12" fontWeight="700" fill="#334155">H = 12 m</text>
              {/* Total height bracket */}
              <line x1="58" y1="36" x2="58" y2="198" stroke="#64748b" strokeWidth="1.5" strokeDasharray="3 3" />

              {/* Rising water arrow */}
              <line x1="120" y1="145" x2="120" y2="124" stroke="#0085dd" strokeWidth="2.2" markerEnd="url(#arrowBlueC)" />

              {/* Similar triangles info box */}
              <rect x="268" y="42" width="176" height="132" rx="12" fill="#fffafa" stroke="#fdbcbc" strokeWidth="1.5" />
              <text x="356" y="66" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#9c0329">ត្រីកោណដូចគ្នា</text>
              <text x="356" y="88" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#db073d">r / h = 4 / 12 = 1/3</text>
              <text x="356" y="108" textAnchor="middle" fontSize="12" fontWeight="700" fill="#160002">⇒ r = h / 3</text>
              <line x1="286" y1="120" x2="426" y2="120" stroke="#ffd3d2" strokeWidth="1" />
              <text x="356" y="140" textAnchor="middle" fontSize="12" fontWeight="700" fill="#0085dd">V = (π/27) h³</text>
              <text x="356" y="160" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#009b5e">dh/dt = 1/(2π) m/min</text>
            </svg>
          </div>
        )}

        {preset === "extrema-local-global" && (() => {
          const f = (x) => 0.5 * (x * x * x - 3 * x) + 1;
          const df = (x) => 1.5 * (x * x - 1);
          const y0 = f(extremaX);
          const m = df(extremaX);
          const isFlat = Math.abs(m) < 0.08;
          return (
            <Mafs height={height} viewBox={{ x: [-2.6, 2.8], y: [-1.8, 4.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => (x >= -2.1 && x <= 2.3 ? f(x) : NaN)} color="#0085dd" weight={3} />
              {/* Tangent line at extremaX */}
              <Plot.OfX
                y={(x) => y0 + m * (x - extremaX)}
                color={isFlat ? "#009b5e" : "#db073d"}
                weight={2.5}
                style={isFlat ? "solid" : "dashed"}
              />
              {/* Critical points (-1, 2) and (1, 0) */}
              <Point x={-1} y={2} color="#009b5e" />
              <Point x={1} y={0} color="#009b5e" />
              {/* Moving point */}
              <Point x={extremaX} y={y0} color={isFlat ? "#009b5e" : "#db073d"} />
            </Mafs>
          );
        })()}

        {preset === "fermat-counterexample" && (
          <Mafs height={height} viewBox={{ x: [-2.5, 2.5], y: [-2.5, 2.5] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {fermatMode === "cubic" ? (
              <>
                <Plot.OfX y={(x) => x * x * x} color="#0085dd" weight={3} />
                <Line.Segment point1={[-1.4, 0]} point2={[1.4, 0]} color="#009b5e" weight={2.5} style="dashed" />
                <Point x={0} y={0} color="#db073d" />
              </>
            ) : (
              <>
                <Plot.OfX y={(x) => Math.abs(x)} color="#0085dd" weight={3} />
                <Point x={0} y={0} color="#db073d" />
              </>
            )}
          </Mafs>
        )}

        {preset === "closed-interval-method" && (() => {
          const f = (x) => 2 * x * x * x - 9 * x * x + 12 * x - 1;
          const candidates = [
            { x: 0, y: -1 },
            { x: 1, y: 4 },
            { x: 2, y: 3 },
            { x: 3, y: 8 },
          ];
          const active = candidates[intervalIdx] || candidates[3];
          return (
            <Mafs height={height} viewBox={{ x: [-0.7, 3.7], y: [-2.4, 9.4] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {/* Interval boundaries x = 0 and x = 3 */}
              <Line.Segment point1={[0, -2.4]} point2={[0, 9.4]} color="#64748b" style="dashed" weight={1.5} />
              <Line.Segment point1={[3, -2.4]} point2={[3, 9.4]} color="#64748b" style="dashed" weight={1.5} />
              <Plot.OfX y={(x) => (x >= 0 && x <= 3 ? f(x) : NaN)} color="#0085dd" weight={3} />
              {/* Horizontal level line for selected candidate */}
              <Line.Segment point1={[0, active.y]} point2={[active.x, active.y]} color="#db073d" style="dashed" weight={2} />
              {candidates.map((pt, i) => (
                <Point
                  key={i}
                  x={pt.x}
                  y={pt.y}
                  color={i === intervalIdx ? "#db073d" : i === 0 || i === 3 ? "#009b5e" : "#b95a00"}
                />
              ))}
            </Mafs>
          );
        })()}

        {preset === "rolle-theorem" && (() => {
          const f = (x) => -0.5 * (x - 1) * (x - 5);
          const df = (x) => 3 - x;
          const y0 = f(rolleX);
          const m = df(rolleX);
          const isFlat = Math.abs(m) < 0.08;
          return (
            <Mafs height={height} viewBox={{ x: [0, 6], y: [-0.8, 3.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => (x >= 1 && x <= 5 ? f(x) : NaN)} color="#0085dd" weight={3} />
              {/* Horizontal chord f(1) = f(5) = 0 */}
              <Line.Segment point1={[1, 0]} point2={[5, 0]} color="#64748b" style="dashed" weight={2} />
              {/* Tangent line at rolleX */}
              <Plot.OfX
                y={(x) => y0 + m * (x - rolleX)}
                color={isFlat ? "#009b5e" : "#db073d"}
                weight={2.5}
              />
              <Point x={1} y={0} color="#64748b" />
              <Point x={5} y={0} color="#64748b" />
              <Point x={3} y={2} color="#009b5e" />
              <Point x={rolleX} y={y0} color={isFlat ? "#009b5e" : "#db073d"} />
            </Mafs>
          );
        })()}

        {preset === "mvt-theorem" && (() => {
          const f = (x) => 2 * Math.sqrt(x);
          const df = (x) => 1 / Math.sqrt(x);
          const y0 = f(mvtX);
          const m = df(mvtX);
          const isParallel = Math.abs(m - 1) < 0.06;
          return (
            <Mafs height={height} viewBox={{ x: [-0.5, 4.6], y: [-0.5, 4.8] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => (x >= 0 && x <= 4 ? f(x) : NaN)} color="#0085dd" weight={3} />
              {/* Secant line AB from (0, 0) to (4, 4): y = x */}
              <Line.Segment point1={[0, 0]} point2={[4, 4]} color="#009b5e" weight={2.5} style="dashed" />
              {/* Moving tangent at mvtX */}
              <Plot.OfX
                y={(x) => y0 + m * (x - mvtX)}
                color={isParallel ? "#009b5e" : "#db073d"}
                weight={2.5}
              />
              <Point x={0} y={0} color="#009b5e" />
              <Point x={4} y={4} color="#009b5e" />
              <Point x={1} y={2} color="#009b5e" />
              <Point x={mvtX} y={y0} color={isParallel ? "#009b5e" : "#db073d"} />
            </Mafs>
          );
        })()}

        {preset === "monotonicity-concavity" && (() => {
          const f = (x) => x * x * x - 3 * x * x + 2;
          const df = (x) => 3 * x * x - 6 * x;
          const y0 = f(curveX);
          const m = df(curveX);
          return (
            <Mafs height={height} viewBox={{ x: [-1.4, 3.4], y: [-3.2, 3.6] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {/* Concave down branch (x <= 1) */}
              <Plot.OfX y={(x) => (x <= 1 ? f(x) : NaN)} color="#0085dd" weight={3} />
              {/* Concave up branch (x >= 1) */}
              <Plot.OfX y={(x) => (x >= 1 ? f(x) : NaN)} color="#009b5e" weight={3} />
              {/* Moving tangent at curveX */}
              <Plot.OfX y={(x) => y0 + m * (x - curveX)} color="#db073d" weight={2.2} style="dashed" />
              {/* Local Max (0,2), Inflection (1,0), Local Min (2,-2) */}
              <Point x={0} y={2} color="#0085dd" />
              <Point x={1} y={0} color="#db073d" />
              <Point x={2} y={-2} color="#009b5e" />
              <Point x={curveX} y={y0} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "curve-sketch-rational" && (
          <Mafs height={height} viewBox={{ x: [-4, 6], y: [-6, 6] }} zoom={isInModal} pan={isInModal}>
            <Coordinates.Cartesian subdivisions={1} />
            {/* Step 1+: Vertical asymptote x = 1 and Oblique asymptote y = x - 1 */}
            <Line.Segment point1={[1, -7]} point2={[1, 7]} color="#64748b" style="dashed" weight={2} />
            <Plot.OfX y={(x) => x - 1} color="#64748b" style="dashed" weight={2} />
            {/* Step 2+: Extrema points & horizontal tangents */}
            {sketchStep >= 2 && (
              <>
                <Line.Segment point1={[-0.9, -2]} point2={[0.8, -2]} color="#009b5e" weight={2} />
                <Line.Segment point1={[1.2, 2]} point2={[2.9, 2]} color="#009b5e" weight={2} />
                <Point x={0} y={-2} color="#009b5e" />
                <Point x={2} y={2} color="#009b5e" />
                <Point x={1} y={0} color="#db073d" />
              </>
            )}
            {/* Step 3: Full curve branches */}
            {sketchStep >= 3 && (
              <>
                <Plot.OfX y={(x) => (x < 0.92 ? x - 1 + 1 / (x - 1) : NaN)} color="#0085dd" weight={3} />
                <Plot.OfX y={(x) => (x > 1.08 ? x - 1 + 1 / (x - 1) : NaN)} color="#0085dd" weight={3} />
              </>
            )}
          </Mafs>
        )}

        {preset === "lhopital-ratio" && (() => {
          const fx = Math.sin(2 * lhopX);
          const gx = Math.log(1 + lhopX);
          return (
            <Mafs height={height} viewBox={{ x: [-0.4, 1.3], y: [-0.3, 1.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {/* f(x) = sin(2x) and its tangent y = 2x */}
              <Plot.OfX y={(x) => Math.sin(2 * x)} color="#db073d" weight={3} />
              <Plot.OfX y={(x) => 2 * x} color="#db073d" weight={1.5} style="dashed" />
              {/* g(x) = ln(1 + x) and its tangent y = x */}
              <Plot.OfX y={(x) => (x > -0.95 ? Math.log(1 + x) : NaN)} color="#0085dd" weight={3} />
              <Plot.OfX y={(x) => x} color="#0085dd" weight={1.5} style="dashed" />
              {/* Vertical comparison line at lhopX */}
              <Line.Segment point1={[lhopX, 0]} point2={[lhopX, Math.max(fx, gx)]} color="#009b5e" style="dashed" weight={2} />
              <Point x={lhopX} y={fx} color="#db073d" />
              <Point x={lhopX} y={gx} color="#0085dd" />
              <Point x={0} y={0} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "optimization-box" && (() => {
          const yLen = 40 - 2 * optX;
          const area = optX * yLen;
          const isMax = Math.abs(optX - 10) < 0.2;
          const rectW = Math.max(24, yLen * 6.5);
          const rectH = Math.max(18, optX * 6.5);
          const rectX = 230 - rectW / 2;
          return (
            <div className="w-full overflow-x-auto bg-white px-3 py-4">
              <svg
                viewBox="0 0 460 215"
                className="mx-auto h-auto w-full max-w-[440px]"
                role="img"
                aria-label="ដ្យាក្រាមអន្តរកម្មបរមាកម្មផ្ទៃដីចតុកោណកែងជាប់ទន្លេ"
              >
                {/* River along top */}
                <rect x="20" y="12" width="420" height="32" rx="8" fill="#dbeafe" stroke="#93c5fd" strokeWidth="1.5" />
                <text x="230" y="33" textAnchor="middle" fontSize="13" fontWeight="700" fill="#0369a1">
                  មាត់ទន្លេ (មិនបាច់ធ្វើរបង)
                </text>

                {/* Dynamic Rectangular Garden */}
                <rect
                  x={rectX}
                  y="44"
                  width={rectW}
                  height={rectH}
                  fill={isMax ? "#dcfce7" : "#ffe9e8"}
                  stroke={isMax ? "#009b5e" : "#db073d"}
                  strokeWidth="3"
                />

                {/* Area Label inside */}
                <text
                  x="230"
                  y={44 + rectH / 2 + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={isMax ? "#065f46" : "#9c0329"}
                >
                  A = {area.toFixed(0)} m²
                </text>

                {/* Dimension Labels */}
                <text x={rectX - 8} y={44 + rectH / 2 + 4} textAnchor="end" fontSize="12" fontWeight="700" fill="#160002">
                  x = {optX} m
                </text>
                <text x={rectX + rectW + 8} y={44 + rectH / 2 + 4} textAnchor="start" fontSize="12" fontWeight="700" fill="#160002">
                  x = {optX} m
                </text>
                <text x="230" y={44 + rectH + 18} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#0085dd">
                  y = 40 - 2x = {yLen} m
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "antiderivative-family" && (() => {
          const base = (x) => (x * x * x) / 3 - x;
          const xRef = 1.5;
          const slopeRef = xRef * xRef - 1; // 1.25
          const yRef = base(xRef) + antiC;
          return (
            <Mafs height={height} viewBox={{ x: [-2.6, 2.8], y: [-3.2, 3.6] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {/* Faint reference family members C = -1.5, 0, 1.5 */}
              <Plot.OfX y={(x) => base(x) - 1.5} color="#94a3b8" weight={1.4} style="dashed" />
              <Plot.OfX y={(x) => base(x)} color="#94a3b8" weight={1.4} style="dashed" />
              <Plot.OfX y={(x) => base(x) + 1.5} color="#94a3b8" weight={1.4} style="dashed" />
              {/* Active antiderivative F(x) + C */}
              <Plot.OfX y={(x) => base(x) + antiC} color="#0085dd" weight={3} />
              {/* Parallel tangent at x = 1.5 */}
              <Plot.OfX
                y={(x) => (Math.abs(x - xRef) <= 1.1 ? yRef + slopeRef * (x - xRef) : NaN)}
                color="#db073d"
                weight={2.5}
              />
              <Point x={0} y={antiC} color="#009b5e" />
              <Point x={xRef} y={yRef} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "riemann-partition" && (() => {
          const xAxisY = 230;
          const yAxisX = 62;
          const xStart = 92;
          const xEnd = 480;
          const span = xEnd - xStart; // 388px

          const fVal = (xPx) => {
            const t = (xPx - xStart) / span;
            return 1.62 + 0.56 * Math.sin(2.15 * Math.PI * t - 0.1) + 0.52 * t;
          };
          const toPy = (val) => xAxisY - val * 68;

          // Build smooth SVG path for y = f(x) over [74, 514]
          const curvePoints = [];
          for (let x = 74; x <= 514; x += 4) {
            curvePoints.push(`${x === 74 ? "M" : "L"} ${x.toFixed(1)} ${toPy(fVal(x)).toFixed(1)}`);
          }
          const curvePath = curvePoints.join(" ");

          // Soft under-curve area path on [a, b] = [92, 480]
          const areaPts = [`M ${xStart} ${xAxisY}`];
          for (let x = xStart; x <= xEnd; x += 4) {
            areaPts.push(`L ${x.toFixed(1)} ${toPy(fVal(x)).toFixed(1)}`);
          }
          areaPts.push(`L ${xEnd} ${xAxisY} Z`);
          const areaPath = areaPts.join(" ");

          // 4 shown uniform subintervals of width 72px with two ellipsis gaps of 50px
          const slots = [
            { id: "r1", xL: 92, xR: 164, highlight: false },
            { id: "r2", xL: 164, xR: 236, highlight: false },
            { id: "rk", xL: 286, xR: 358, highlight: true },
            { id: "rn", xL: 408, xR: 480, highlight: false },
          ];

          const kSlot = slots[2];
          const xStar = kSlot.xL + partSampleFrac * (kSlot.xR - kSlot.xL);
          const yStar = toPy(fVal(xStar));
          const kMidX = (kSlot.xL + kSlot.xR) / 2;

          const ticks = [
            { x: 92, label: "a = x₀", bold: true },
            { x: 164, label: "x₁", bold: false },
            { x: 236, label: "x₂", bold: false },
            { x: 286, label: "xₖ₋₁", bold: true, accent: true },
            { x: 358, label: "xₖ", bold: true, accent: true },
            { x: 408, label: "xₙ₋₁", bold: false },
            { x: 480, label: "xₙ = b", bold: true },
          ];

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 300"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ក្រាបទូទៅពន្យល់ការបែងចែកចន្លោះ [a, b] និងផលបូក Riemann"
              >
                <defs>
                  <marker
                    id="rp-axis-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                  <marker
                    id="rp-red-arrow"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#db073d" />
                  </marker>
                </defs>

                {/* Subtle shaded true area under y = f(x) on [a, b] */}
                <path d={areaPath} fill="#0085dd" fillOpacity="0.06" />

                {/* Boundary vertical guide lines at x = a and x = b */}
                <line
                  x1={xStart}
                  y1={toPy(fVal(xStart))}
                  x2={xStart}
                  y2={xAxisY}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <line
                  x1={xEnd}
                  y1={toPy(fVal(xEnd))}
                  x2={xEnd}
                  y2={xAxisY}
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Riemann Rectangles */}
                {slots.map((s) => {
                  const sx = s.xL + partSampleFrac * (s.xR - s.xL);
                  const sy = toPy(fVal(sx));
                  const rectH = xAxisY - sy;
                  return (
                    <g key={s.id}>
                      <rect
                        x={s.xL}
                        y={sy}
                        width={s.xR - s.xL}
                        height={rectH}
                        fill={s.highlight ? "#db073d" : "#0085dd"}
                        fillOpacity={s.highlight ? "0.2" : "0.14"}
                        stroke={s.highlight ? "#db073d" : "#0085dd"}
                        strokeWidth={s.highlight ? "2.2" : "1.4"}
                      />
                      {!s.highlight && (
                        <>
                          <line
                            x1={sx}
                            y1={sy}
                            x2={sx}
                            y2={xAxisY}
                            stroke="#0085dd"
                            strokeWidth="1"
                            strokeDasharray="2 3"
                            opacity="0.55"
                          />
                          <circle cx={sx} cy={sy} r="3" fill="#0085dd" />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Ellipsis dots inside omitted subinterval gaps */}
                <text
                  x="261"
                  y="182"
                  textAnchor="middle"
                  className="fill-[#64748b] text-[18px] font-bold"
                >
                  ⋯
                </text>
                <text
                  x="383"
                  y="182"
                  textAnchor="middle"
                  className="fill-[#64748b] text-[18px] font-bold"
                >
                  ⋯
                </text>

                {/* Coordinate Axes */}
                <line
                  x1="42"
                  y1={xAxisY}
                  x2="566"
                  y2={xAxisY}
                  stroke="#334155"
                  strokeWidth="1.8"
                  markerEnd="url(#rp-axis-arrow)"
                />
                <line
                  x1={yAxisX}
                  y1="248"
                  x2={yAxisX}
                  y2="20"
                  stroke="#334155"
                  strokeWidth="1.8"
                  markerEnd="url(#rp-axis-arrow)"
                />
                <text x="576" y={xAxisY + 4} className="fill-[#1e293b] text-[13px] font-bold italic">
                  x
                </text>
                <text x={yAxisX - 14} y="24" className="fill-[#1e293b] text-[13px] font-bold italic">
                  y
                </text>
                <text x={yAxisX - 11} y={xAxisY + 15} className="fill-[#64748b] text-[11px] font-bold">
                  O
                </text>

                {/* General Smooth Curve y = f(x) */}
                <path
                  d={curvePath}
                  fill="none"
                  stroke="#0085dd"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <text
                  x="518"
                  y={toPy(fVal(510)) + 4}
                  className="fill-[#0085dd] text-[13.5px] font-extrabold italic"
                >
                  y = f(x)
                </text>

                {/* Highlighted k-th Sample Point Projections */}
                <line
                  x1={yAxisX}
                  y1={yStar}
                  x2={xStar}
                  y2={yStar}
                  stroke="#db073d"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <line
                  x1={xStar}
                  y1={yStar}
                  x2={xStar}
                  y2={xAxisY}
                  stroke="#db073d"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                {/* Tick & label f(xₖ*) on y-axis */}
                <line
                  x1={yAxisX - 4}
                  y1={yStar}
                  x2={yAxisX + 4}
                  y2={yStar}
                  stroke="#db073d"
                  strokeWidth="2"
                />
                <text
                  x={yAxisX - 8}
                  y={yStar + 4}
                  textAnchor="end"
                  className="fill-[#db073d] text-[11.5px] font-extrabold"
                >
                  f(xₖ*)
                </text>

                {/* Sample point dots on curve and x-axis */}
                <circle cx={xStar} cy={yStar} r="4.5" fill="#db073d" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx={xStar} cy={xAxisY} r="3.8" fill="#db073d" />

                {/* Clean pill label xₖ* above x-axis inside k-th rectangle */}
                <g transform={`translate(${xStar}, ${xAxisY - 17})`}>
                  <rect
                    x="-15"
                    y="-10"
                    width="30"
                    height="16"
                    rx="5"
                    fill="#ffffff"
                    fillOpacity="0.92"
                    stroke="#db073d"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="2"
                    textAnchor="middle"
                    className="fill-[#db073d] text-[11px] font-extrabold"
                  >
                    xₖ*
                  </text>
                </g>

                {/* Callout Badge for k-th Rectangle Area Aₖ = f(xₖ*)·Δx */}
                <line
                  x1={kMidX}
                  y1="56"
                  x2={kMidX}
                  y2={yStar - 3}
                  stroke="#db073d"
                  strokeWidth="1.2"
                  strokeDasharray="3 2"
                />
                <rect
                  x={kMidX - 66}
                  y="32"
                  width="132"
                  height="24"
                  rx="7"
                  fill="#fff0f3"
                  stroke="#db073d"
                  strokeWidth="1.3"
                />
                <text
                  x={kMidX}
                  y="48"
                  textAnchor="middle"
                  className="fill-[#9c0329] text-[11.5px] font-extrabold"
                >
                  Aₖ = f(xₖ*) · Δx
                </text>

                {/* Partition Ticks & Labels on x-axis */}
                {ticks.map((tk) => (
                  <g key={tk.label}>
                    <line
                      x1={tk.x}
                      y1={xAxisY - 4}
                      x2={tk.x}
                      y2={xAxisY + 4}
                      stroke={tk.accent ? "#db073d" : "#334155"}
                      strokeWidth={tk.accent ? "2" : "1.5"}
                    />
                    <text
                      x={tk.x}
                      y={xAxisY + 19}
                      textAnchor="middle"
                      className={`text-[11px] ${
                        tk.accent
                          ? "fill-[#db073d] font-extrabold"
                          : tk.bold
                          ? "fill-[#160002] font-extrabold"
                          : "fill-[#475569] font-bold"
                      }`}
                    >
                      {tk.label}
                    </text>
                  </g>
                ))}
                {/* Ellipsis on x-axis labels */}
                <text x="261" y={xAxisY + 19} textAnchor="middle" className="fill-[#64748b] text-[13px] font-bold">
                  ⋯
                </text>
                <text x="383" y={xAxisY + 19} textAnchor="middle" className="fill-[#64748b] text-[13px] font-bold">
                  ⋯
                </text>

                {/* Width Dimension Bracket for Δx = (b - a)/n under [xₖ₋₁, xₖ] */}
                <line
                  x1={kSlot.xL}
                  y1={xAxisY + 26}
                  x2={kSlot.xL}
                  y2={xAxisY + 42}
                  stroke="#db073d"
                  strokeWidth="1.2"
                />
                <line
                  x1={kSlot.xR}
                  y1={xAxisY + 26}
                  x2={kSlot.xR}
                  y2={xAxisY + 42}
                  stroke="#db073d"
                  strokeWidth="1.2"
                />
                <line
                  x1={kSlot.xL + 3}
                  y1={xAxisY + 35}
                  x2={kSlot.xR - 3}
                  y2={xAxisY + 35}
                  stroke="#db073d"
                  strokeWidth="1.5"
                  markerStart="url(#rp-red-arrow)"
                  markerEnd="url(#rp-red-arrow)"
                />
                <text
                  x={kMidX}
                  y={xAxisY + 56}
                  textAnchor="middle"
                  className="fill-[#db073d] text-[11.5px] font-extrabold"
                >
                  Δx = (b − a) / n
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "riemann-sum" && (() => {
          const a = 0;
          const b = 2;
          const dx = (b - a) / riemannN;
          const rects = [];
          for (let k = 0; k < riemannN; k++) {
            const xL = a + k * dx;
            const xR = xL + dx;
            const sampleX =
              riemannMode === "left"
                ? xL
                : riemannMode === "mid"
                ? (xL + xR) / 2
                : xR;
            const h = sampleX * sampleX;
            rects.push({ xL, xR, h });
          }
          return (
            <Mafs height={height} viewBox={{ x: [-0.3, 2.4], y: [-0.4, 4.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              {rects.map((r, i) => (
                <Polygon
                  key={i}
                  points={[
                    [r.xL, 0],
                    [r.xR, 0],
                    [r.xR, r.h],
                    [r.xL, r.h],
                  ]}
                  color="#009b5e"
                  fillOpacity={0.22}
                  weight={1.5}
                />
              ))}
              <Plot.OfX y={(x) => (x >= 0 && x <= 2.2 ? x * x : NaN)} color="#0085dd" weight={3} />
            </Mafs>
          );
        })()}

        {preset === "signed-area" && (() => {
          const bClamped = Math.max(0.15, Math.min(2 * Math.PI, signedB));
          const posEnd = Math.min(bClamped, Math.PI);
          const posPts = [[0, 0]];
          const steps = 36;
          for (let i = 0; i <= steps; i++) {
            const x = (posEnd * i) / steps;
            posPts.push([x, Math.sin(x)]);
          }
          posPts.push([posEnd, 0]);

          const negPts = [];
          if (bClamped > Math.PI + 0.01) {
            negPts.push([Math.PI, 0]);
            for (let i = 0; i <= steps; i++) {
              const x = Math.PI + ((bClamped - Math.PI) * i) / steps;
              negPts.push([x, Math.sin(x)]);
            }
            negPts.push([bClamped, 0]);
          }

          return (
            <Mafs height={height} viewBox={{ x: [-0.4, 6.7], y: [-1.45, 1.45] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Polygon points={posPts} color="#009b5e" fillOpacity={0.26} strokeOpacity={0} />
              {negPts.length > 0 && (
                <Polygon points={negPts} color="#db073d" fillOpacity={0.26} strokeOpacity={0} />
              )}
              <Line.Segment
                point1={[bClamped, -1.35]}
                point2={[bClamped, 1.35]}
                style="dashed"
                color="#334155"
                weight={1.8}
              />
              <Plot.OfX
                y={(x) => (x >= 0 && x <= 2 * Math.PI ? Math.sin(x) : NaN)}
                color="#0085dd"
                weight={3}
              />
              <Point x={bClamped} y={Math.sin(bClamped)} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "ftc-accumulation" && (() => {
          const xVal = Math.max(0.25, Math.min(3.7, ftcX));
          const h = 0.22;
          const fn = (t) => 1.5 - 0.25 * (t - 2) * (t - 2);
          const accPts = [[0, 0]];
          const steps = 32;
          for (let i = 0; i <= steps; i++) {
            const t = (xVal * i) / steps;
            accPts.push([t, fn(t)]);
          }
          accPts.push([xVal, 0]);

          const stripPts = [[xVal, 0]];
          for (let i = 0; i <= 8; i++) {
            const t = xVal + (h * i) / 8;
            stripPts.push([t, fn(t)]);
          }
          stripPts.push([xVal + h, 0]);

          return (
            <Mafs height={height} viewBox={{ x: [-0.35, 4.35], y: [-0.3, 2.05] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Polygon points={accPts} color="#0085dd" fillOpacity={0.2} strokeOpacity={0} />
              <Polygon points={stripPts} color="#db073d" fillOpacity={0.34} weight={1.5} />
              <Line.Segment point1={[xVal, 0]} point2={[xVal, fn(xVal)]} color="#db073d" weight={2.8} />
              <Plot.OfX
                y={(t) => (t >= 0 && t <= 4 ? fn(t) : NaN)}
                color="#0085dd"
                weight={3}
              />
              <Point x={xVal} y={fn(xVal)} color="#db073d" />
              <Point x={xVal} y={0} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "u-substitution-map" && (() => {
          const bVal = Math.max(0.5, Math.min(2.0, subB));
          const uTop = bVal * bVal + 1;
          const area = (2 / 3) * (Math.pow(uTop, 1.5) - 1);

          // Left panel (x-plane): x in [0, 2.15] -> px in [38, 222], y in [0, 9.6] -> py in [205, 50]
          const lx = (x) => 38 + (x / 2.15) * 184;
          const ly = (y) => 205 - (y / 9.6) * 155;
          const fx = (x) => 2 * x * Math.sqrt(x * x + 1);

          const leftCurvePts = [];
          for (let i = 0; i <= 40; i++) {
            const x = (2.05 * i) / 40;
            leftCurvePts.push(`${i === 0 ? "M" : "L"} ${lx(x).toFixed(1)} ${ly(fx(x)).toFixed(1)}`);
          }
          const leftAreaPts = [`M ${lx(0).toFixed(1)} ${ly(0).toFixed(1)}`];
          for (let i = 0; i <= 32; i++) {
            const x = (bVal * i) / 32;
            leftAreaPts.push(`L ${lx(x).toFixed(1)} ${ly(fx(x)).toFixed(1)}`);
          }
          leftAreaPts.push(`L ${lx(bVal).toFixed(1)} ${ly(0).toFixed(1)} Z`);

          // Right panel (u-plane): u in [0, 5.4] -> px in [382, 566], y in [0, 2.7] -> py in [205, 50]
          const rx = (u) => 382 + (u / 5.4) * 184;
          const ry = (y) => 205 - (y / 2.7) * 155;
          const hu = (u) => Math.sqrt(u);

          const rightCurvePts = [];
          for (let i = 0; i <= 40; i++) {
            const u = (5.25 * i) / 40;
            rightCurvePts.push(`${i === 0 ? "M" : "L"} ${rx(u).toFixed(1)} ${ry(hu(u)).toFixed(1)}`);
          }
          const rightAreaPts = [`M ${rx(1).toFixed(1)} ${ry(0).toFixed(1)}`];
          for (let i = 0; i <= 32; i++) {
            const u = 1 + ((uTop - 1) * i) / 32;
            rightAreaPts.push(`L ${rx(u).toFixed(1)} ${ry(hu(u)).toFixed(1)}`);
          }
          rightAreaPts.push(`L ${rx(uTop).toFixed(1)} ${ry(0).toFixed(1)} Z`);

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 265"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ដ្យាក្រាមវិធីប្តូរអថេរ u = x² + 1 រក្សាក្រឡាផ្ទៃដូចគ្នា"
              >
                <defs>
                  <marker
                    id="usub-axis-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                  <marker
                    id="usub-map-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6.5"
                    markerHeight="6.5"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#0085dd" />
                  </marker>
                </defs>

                {/* Left Panel Title */}
                <text x="130" y="24" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  ប្លង់ដើម x៖ y = 2x√(x² + 1)
                </text>

                {/* Left Panel Shaded Area & Curve */}
                <path d={leftAreaPts.join(" ")} fill="#db073d" fillOpacity="0.24" />
                <line
                  x1={lx(bVal)}
                  y1={ly(fx(bVal))}
                  x2={lx(bVal)}
                  y2={ly(0)}
                  stroke="#db073d"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <path d={leftCurvePts.join(" ")} fill="none" stroke="#db073d" strokeWidth="2.6" />

                {/* Left Panel Axes */}
                <line x1="28" y1="205" x2="228" y2="205" stroke="#334155" strokeWidth="1.6" markerEnd="url(#usub-axis-arr)" />
                <line x1="38" y1="216" x2="38" y2="42" stroke="#334155" strokeWidth="1.6" markerEnd="url(#usub-axis-arr)" />
                <text x="233" y="209" className="fill-[#1e293b] text-[12px] font-bold italic">x</text>
                <text x="27" y="45" className="fill-[#1e293b] text-[12px] font-bold italic">y</text>

                {/* Left Panel Ticks */}
                <text x={lx(0)} y="220" textAnchor="middle" className="fill-[#475569] text-[11px] font-bold">0</text>
                <circle cx={lx(bVal)} cy={ly(0)} r="3.5" fill="#db073d" />
                <text x={lx(bVal)} y="220" textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                  b = {bVal.toFixed(1)}
                </text>

                {/* Center Transformation Arrow */}
                <rect x="242" y="72" width="120" height="44" rx="10" fill="#eef7ff" stroke="#0085dd" strokeWidth="1.4" />
                <text x="302" y="90" textAnchor="middle" className="fill-[#005c9e] text-[12px] font-extrabold">
                  u = x² + 1
                </text>
                <text x="302" y="107" textAnchor="middle" className="fill-[#0085dd] text-[11px] font-bold">
                  du = 2x dx
                </text>
                <line
                  x1="248"
                  y1="132"
                  x2="352"
                  y2="132"
                  stroke="#0085dd"
                  strokeWidth="2.5"
                  markerEnd="url(#usub-map-arr)"
                />
                <text x="302" y="152" textAnchor="middle" className="fill-[#334155] text-[10.5px] font-bold">
                  ប្តូរគោល៖
                </text>
                <text x="302" y="168" textAnchor="middle" className="fill-[#005c9e] text-[11px] font-extrabold">
                  [0, {bVal.toFixed(1)}] ↦ [1, {uTop.toFixed(2)}]
                </text>

                {/* Right Panel Title */}
                <text x="474" y="24" textAnchor="middle" className="fill-[#006e42] text-[12px] font-extrabold">
                  ប្លង់ថ្មី u៖ y = √u (ងាយគណនា!)
                </text>

                {/* Right Panel Shaded Area & Curve */}
                <path d={rightAreaPts.join(" ")} fill="#009b5e" fillOpacity="0.24" />
                <line
                  x1={rx(1)}
                  y1={ry(hu(1))}
                  x2={rx(1)}
                  y2={ry(0)}
                  stroke="#009b5e"
                  strokeWidth="1.6"
                  strokeDasharray="3 3"
                />
                <line
                  x1={rx(uTop)}
                  y1={ry(hu(uTop))}
                  x2={rx(uTop)}
                  y2={ry(0)}
                  stroke="#009b5e"
                  strokeWidth="1.8"
                  strokeDasharray="3 3"
                />
                <path d={rightCurvePts.join(" ")} fill="none" stroke="#009b5e" strokeWidth="2.6" />

                {/* Right Panel Axes */}
                <line x1="372" y1="205" x2="572" y2="205" stroke="#334155" strokeWidth="1.6" markerEnd="url(#usub-axis-arr)" />
                <line x1="382" y1="216" x2="382" y2="42" stroke="#334155" strokeWidth="1.6" markerEnd="url(#usub-axis-arr)" />
                <text x="578" y="209" className="fill-[#1e293b] text-[12px] font-bold italic">u</text>
                <text x="371" y="45" className="fill-[#1e293b] text-[12px] font-bold italic">y</text>

                {/* Right Panel Ticks */}
                <circle cx={rx(1)} cy={ry(0)} r="3.2" fill="#009b5e" />
                <text x={rx(1)} y="220" textAnchor="middle" className="fill-[#006e42] text-[11px] font-extrabold">
                  1
                </text>
                <circle cx={rx(uTop)} cy={ry(0)} r="3.5" fill="#009b5e" />
                <text x={rx(uTop)} y="220" textAnchor="middle" className="fill-[#006e42] text-[11px] font-extrabold">
                  {uTop.toFixed(2)}
                </text>

                {/* Bottom Area Equality Pills */}
                <rect x="64" y="234" width="132" height="24" rx="7" fill="#fff0f3" stroke="#db073d" strokeWidth="1.2" />
                <text x="130" y="250" textAnchor="middle" className="fill-[#9c0329] text-[11.5px] font-extrabold">
                  Aₓ = {area.toFixed(3)}
                </text>

                <text x="302" y="251" textAnchor="middle" className="fill-[#0085dd] text-[16px] font-extrabold">
                  = (ផ្ទៃស្មើគ្នា!) =
                </text>

                <rect x="408" y="234" width="132" height="24" rx="7" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.2" />
                <text x="474" y="250" textAnchor="middle" className="fill-[#006e42] text-[11.5px] font-extrabold">
                  Aᵤ = {area.toFixed(3)}
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "area-between-x" && (() => {
          const x0 = Math.max(-1.85, Math.min(0.85, areaStripX));
          const yTop = 2 - x0 * x0;
          const yBot = x0;
          const hw = 0.08;
          const regionPts = [];
          const steps = 40;
          for (let i = 0; i <= steps; i++) {
            const x = -2 + (3 * i) / steps;
            regionPts.push([x, 2 - x * x]);
          }
          for (let i = steps; i >= 0; i--) {
            const x = -2 + (3 * i) / steps;
            regionPts.push([x, x]);
          }
          return (
            <Mafs height={height} viewBox={{ x: [-2.8, 2.2], y: [-2.6, 2.8] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Polygon points={regionPts} color="#0085dd" fillOpacity={0.14} strokeOpacity={0} />
              <Polygon
                points={[
                  [x0 - hw, yBot],
                  [x0 + hw, yBot],
                  [x0 + hw, yTop],
                  [x0 - hw, yTop],
                ]}
                color="#db073d"
                fillOpacity={0.38}
                weight={2}
              />
              <Plot.OfX y={(x) => 2 - x * x} color="#0085dd" weight={3} />
              <Plot.OfX y={(x) => x} color="#009b5e" weight={2.6} />
              <Point x={-2} y={-2} color="#160002" />
              <Point x={1} y={1} color="#160002" />
              <Point x={x0} y={yTop} color="#db073d" />
              <Point x={x0} y={yBot} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "area-between-y" && (() => {
          const y0 = Math.max(-0.85, Math.min(1.85, areaStripY));
          const xLeft = y0 * y0 - 1;
          const xRight = y0 + 1;
          const hw = 0.08;
          const regionPts = [];
          const steps = 40;
          for (let i = 0; i <= steps; i++) {
            const y = -1 + (3 * i) / steps;
            regionPts.push([y + 1, y]);
          }
          for (let i = steps; i >= 0; i--) {
            const y = -1 + (3 * i) / steps;
            regionPts.push([y * y - 1, y]);
          }
          return (
            <Mafs height={height} viewBox={{ x: [-1.8, 4.2], y: [-1.8, 2.7] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Polygon points={regionPts} color="#009b5e" fillOpacity={0.14} strokeOpacity={0} />
              <Polygon
                points={[
                  [xLeft, y0 - hw],
                  [xRight, y0 - hw],
                  [xRight, y0 + hw],
                  [xLeft, y0 + hw],
                ]}
                color="#db073d"
                fillOpacity={0.38}
                weight={2}
              />
              <Plot.Parametric xy={(t) => [t * t - 1, t]} t={[-2.1, 2.5]} color="#0085dd" weight={3} />
              <Plot.Parametric xy={(t) => [t + 1, t]} t={[-2.1, 2.6]} color="#009b5e" weight={2.6} />
              <Point x={0} y={-1} color="#160002" />
              <Point x={3} y={2} color="#160002" />
              <Point x={xLeft} y={y0} color="#db073d" />
              <Point x={xRight} y={y0} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "volume-disk-washer" && (() => {
          const x0 = Math.max(0.12, Math.min(0.92, washerX));
          const R = Math.sqrt(x0);
          const r = washerMode === "washer" ? x0 * x0 : 0;
          const axisY = 148;
          const px = (x) => 66 + x * 250;
          const py = (y) => axisY - y * 88;

          // Build outer silhouette y = ±sqrt(x) on [0, 1]
          const outerTop = [];
          const outerBot = [];
          for (let i = 0; i <= 36; i++) {
            const x = i / 36;
            outerTop.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(Math.sqrt(x)).toFixed(1)}`);
            outerBot.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(-Math.sqrt(x)).toFixed(1)}`);
          }
          const outerFillPts = [
            ...Array.from({ length: 37 }, (_, i) => {
              const x = i / 36;
              return `${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(Math.sqrt(x)).toFixed(1)}`;
            }),
            ...Array.from({ length: 37 }, (_, i) => {
              const x = (36 - i) / 36;
              return `L ${px(x).toFixed(1)} ${py(-Math.sqrt(x)).toFixed(1)}`;
            }),
            "Z",
          ].join(" ");

          // Inner hollow silhouette y = ±x^2
          const innerTop = [];
          const innerBot = [];
          const innerFillPts = [];
          if (washerMode === "washer") {
            for (let i = 0; i <= 32; i++) {
              const x = i / 32;
              innerTop.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(x * x).toFixed(1)}`);
              innerBot.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(-x * x).toFixed(1)}`);
              innerFillPts.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(x * x).toFixed(1)}`);
            }
            for (let i = 32; i >= 0; i--) {
              const x = i / 32;
              innerFillPts.push(`L ${px(x).toFixed(1)} ${py(-x * x).toFixed(1)}`);
            }
            innerFillPts.push("Z");
          }

          const sliceCx = px(x0);
          const sliceRyOut = 88 * R;
          const sliceRxOut = Math.max(8, 18 * R);
          const sliceRyIn = 88 * r;
          const sliceRxIn = Math.max(3, 18 * r);

          const csCx = 486;
          const csCy = 148;
          const csROut = 74 * R;
          const csRIn = 74 * r;

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 280"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ដ្យាក្រាម 3D មាឌសូលីតបរិវត្តដោយវិធីបន្ទះថាស និងវិធីចិញ្ចៀន"
              >
                <defs>
                  <marker
                    id="vw-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                </defs>

                {/* Panel Headers */}
                <text x="195" y="24" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  សូលីតបរិវត្តជុំវិញអ័ក្ស Ox ({washerMode === "washer" ? "វិធីចិញ្ចៀន Washer" : "វិធីថាស Disk"})
                </text>
                <text x="486" y="24" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  មុខកាត់ត្រង់ x₀ = {x0.toFixed(2)}
                </text>

                {/* Subtle divider */}
                <line x1="378" y1="36" x2="378" y2="262" stroke="#f1d4d8" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* 3D Solid Silhouette Fill */}
                <path d={outerFillPts} fill="#0085dd" fillOpacity="0.11" />
                {washerMode === "washer" && (
                  <path d={innerFillPts.join(" ")} fill="#ffffff" fillOpacity="0.72" />
                )}

                {/* Back rim at x = 1 */}
                <ellipse
                  cx={px(1)}
                  cy={axisY}
                  rx="18"
                  ry="88"
                  fill="none"
                  stroke="#0085dd"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                  opacity="0.65"
                />

                {/* Revolution Axis Ox */}
                <line x1="36" y1={axisY} x2="356" y2={axisY} stroke="#334155" strokeWidth="1.6" markerEnd="url(#vw-arr)" />
                <line x1="66" y1="252" x2="66" y2="38" stroke="#334155" strokeWidth="1.4" markerEnd="url(#vw-arr)" />
                <text x="362" y={axisY + 4} className="fill-[#1e293b] text-[12px] font-bold italic">x</text>
                <text x="55" y="42" className="fill-[#1e293b] text-[12px] font-bold italic">y</text>

                {/* Upper & Reflected Curves */}
                <path d={outerTop.join(" ")} fill="none" stroke="#0085dd" strokeWidth="2.6" />
                <path d={outerBot.join(" ")} fill="none" stroke="#0085dd" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.6" />
                {washerMode === "washer" && (
                  <>
                    <path d={innerTop.join(" ")} fill="none" stroke="#009b5e" strokeWidth="2.4" />
                    <path d={innerBot.join(" ")} fill="none" stroke="#009b5e" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.55" />
                  </>
                )}

                {/* Movable 3D Washer / Disk Slice at x0 */}
                <ellipse
                  cx={sliceCx}
                  cy={axisY}
                  rx={sliceRxOut}
                  ry={sliceRyOut}
                  fill="#db073d"
                  fillOpacity="0.28"
                  stroke="#db073d"
                  strokeWidth="2.2"
                />
                {washerMode === "washer" && r > 0.02 && (
                  <ellipse
                    cx={sliceCx}
                    cy={axisY}
                    rx={sliceRxIn}
                    ry={sliceRyIn}
                    fill="#ffffff"
                    fillOpacity="0.94"
                    stroke="#009b5e"
                    strokeWidth="1.8"
                  />
                )}
                {/* Radius indicator inside 3D slice */}
                <line
                  x1={sliceCx}
                  y1={axisY}
                  x2={sliceCx}
                  y2={axisY - sliceRyOut}
                  stroke="#db073d"
                  strokeWidth="2"
                />
                <circle cx={sliceCx} cy={axisY} r="3.2" fill="#160002" />
                <circle cx={sliceCx} cy={axisY - sliceRyOut} r="3.5" fill="#0085dd" />
                {washerMode === "washer" && (
                  <circle cx={sliceCx} cy={axisY - sliceRyIn} r="3.2" fill="#009b5e" />
                )}

                {/* x0 & x=1 ticks */}
                <text x={sliceCx} y={axisY + sliceRyOut + 16} textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                  x₀ = {x0.toFixed(2)}
                </text>
                <text x={px(1) + 8} y={axisY + 15} className="fill-[#475569] text-[11px] font-bold">
                  1
                </text>

                {/* Right Panel: Front-Facing Cross-Section Circle / Washer */}
                <circle
                  cx={csCx}
                  cy={csCy}
                  r={csROut}
                  fill="#db073d"
                  fillOpacity="0.24"
                  stroke="#0085dd"
                  strokeWidth="2.4"
                />
                {washerMode === "washer" && r > 0.02 && (
                  <circle
                    cx={csCx}
                    cy={csCy}
                    r={csRIn}
                    fill="#ffffff"
                    stroke="#009b5e"
                    strokeWidth="2.2"
                  />
                )}
                {/* Outer radius line */}
                <line
                  x1={csCx}
                  y1={csCy}
                  x2={csCx + csROut * 0.85}
                  y2={csCy - csROut * 0.52}
                  stroke="#0085dd"
                  strokeWidth="2"
                />
                <text
                  x={csCx + csROut * 0.45 + 6}
                  y={csCy - csROut * 0.28 - 6}
                  className="fill-[#005c9e] text-[11px] font-extrabold"
                >
                  R = {R.toFixed(2)}
                </text>
                {/* Inner radius line */}
                {washerMode === "washer" && r > 0.14 && (
                  <>
                    <line
                      x1={csCx}
                      y1={csCy}
                      x2={csCx - csRIn}
                      y2={csCy}
                      stroke="#009b5e"
                      strokeWidth="2"
                    />
                    <text
                      x={csCx - csRIn * 0.5}
                      y={csCy + 14}
                      textAnchor="middle"
                      className="fill-[#006e42] text-[10.5px] font-extrabold"
                    >
                      r = {r.toFixed(2)}
                    </text>
                  </>
                )}
                <circle cx={csCx} cy={csCy} r="3" fill="#160002" />

                {/* Cross-Section Area Pill */}
                <rect x="404" y="238" width="166" height="26" rx="8" fill="#fff0f3" stroke="#db073d" strokeWidth="1.2" />
                <text x="487" y="255" textAnchor="middle" className="fill-[#9c0329] text-[11.5px] font-extrabold">
                  {washerMode === "washer"
                    ? `A = π(R² − r²) = ${(Math.PI * (R * R - r * r)).toFixed(2)}`
                    : `A = πR² = ${(Math.PI * R * R).toFixed(2)}`}
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "volume-shell-method" && (() => {
          const x0 = Math.max(0.25, Math.min(1.85, shellX));
          const f = (x) => 2 * x * x - x * x * x;
          const hVal = f(x0);
          const axisX = 165;
          const baseY = 222;
          const scaleX = 62;
          const scaleY = 112;

          // Right & Left mirrored profile curves y = 2x^2 - x^3 on [0, 2]
          const rightProfile = [];
          const leftProfile = [];
          for (let i = 0; i <= 36; i++) {
            const x = (2 * i) / 36;
            const py = baseY - f(x) * scaleY;
            rightProfile.push(`${i === 0 ? "M" : "L"} ${(axisX + x * scaleX).toFixed(1)} ${py.toFixed(1)}`);
            leftProfile.push(`${i === 0 ? "M" : "L"} ${(axisX - x * scaleX).toFixed(1)} ${py.toFixed(1)}`);
          }

          const radPx = x0 * scaleX;
          const hPx = hVal * scaleY;
          const topY = baseY - hPx;
          const ellRy = Math.max(5, radPx * 0.22);

          // Unrolled slab dimensions on right panel
          const slabW = 48 + (x0 / 1.85) * 144;
          const slabH = Math.max(16, hPx);
          const slabX = 468 - slabW / 2;
          const slabY = 210 - slabH;

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 280"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ដ្យាក្រាម 3D វិធីសំបកស៊ីឡាំង (Cylindrical Shells) និងការលាជាបន្ទះចតុកោណកែង"
              >
                <defs>
                  <marker
                    id="sh-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                  <marker
                    id="sh-green-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#009b5e" />
                  </marker>
                </defs>

                {/* Panel Headers */}
                <text x="165" y="24" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  សំបកស៊ីឡាំងជុំវិញអ័ក្ស Oy (y = 2x² − x³)
                </text>
                <text x="468" y="24" textAnchor="middle" className="fill-[#006e42] text-[12px] font-extrabold">
                  លាសំបកជាបន្ទះ (ប្រវែង 2πr, កម្ពស់ h)
                </text>

                {/* Axes on Left Panel */}
                <line x1="28" y1={baseY} x2="306" y2={baseY} stroke="#334155" strokeWidth="1.5" markerEnd="url(#sh-arr)" />
                <line x1={axisX} y1="252" x2={axisX} y2="38" stroke="#334155" strokeWidth="1.6" markerEnd="url(#sh-arr)" />
                <text x="311" y={baseY + 4} className="fill-[#1e293b] text-[12px] font-bold italic">x</text>
                <text x={axisX - 13} y="42" className="fill-[#1e293b] text-[12px] font-bold italic">y</text>

                {/* Solid Profile Curves */}
                <path d={rightProfile.join(" ")} fill="none" stroke="#0085dd" strokeWidth="2.5" />
                <path d={leftProfile.join(" ")} fill="none" stroke="#0085dd" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.55" />

                {/* 3D Cylindrical Shell Body */}
                <rect
                  x={axisX - radPx}
                  y={topY}
                  width={radPx * 2}
                  height={hPx}
                  fill="#db073d"
                  fillOpacity="0.18"
                />
                <line x1={axisX - radPx} y1={topY} x2={axisX - radPx} y2={baseY} stroke="#db073d" strokeWidth="2.2" />
                <line x1={axisX + radPx} y1={topY} x2={axisX + radPx} y2={baseY} stroke="#db073d" strokeWidth="2.2" />
                {/* Bottom & Top Ellipses */}
                <ellipse
                  cx={axisX}
                  cy={baseY}
                  rx={radPx}
                  ry={ellRy}
                  fill="none"
                  stroke="#db073d"
                  strokeWidth="1.6"
                  strokeDasharray="4 3"
                />
                <ellipse
                  cx={axisX}
                  cy={topY}
                  rx={radPx}
                  ry={ellRy}
                  fill="#db073d"
                  fillOpacity="0.12"
                  stroke="#db073d"
                  strokeWidth="2"
                />

                {/* Radius & Height Callouts on Cylinder */}
                <line x1={axisX} y1={topY} x2={axisX + radPx} y2={topY} stroke="#160002" strokeWidth="1.8" />
                <circle cx={axisX + radPx} cy={topY} r="3.4" fill="#db073d" />
                <text
                  x={axisX + radPx * 0.5}
                  y={topY - 7}
                  textAnchor="middle"
                  className="fill-[#160002] text-[10.5px] font-extrabold"
                >
                  r = {x0.toFixed(2)}
                </text>
                <text
                  x={axisX + radPx + 8}
                  y={topY + hPx * 0.5 + 4}
                  className="fill-[#db073d] text-[10.5px] font-extrabold"
                >
                  h
                </text>

                {/* Unroll Arrow in Middle */}
                <line x1="312" y1="145" x2="352" y2="145" stroke="#009b5e" strokeWidth="2.4" markerEnd="url(#sh-green-arr)" />
                <text x="332" y="136" textAnchor="middle" className="fill-[#006e42] text-[10.5px] font-extrabold">
                  លា →
                </text>

                {/* Right Panel: Unrolled Rectangular Slab (2πr × h × dx) */}
                <polygon
                  points={`${slabX},${slabY} ${slabX + 8},${slabY - 6} ${slabX + slabW + 8},${slabY - 6} ${slabX + slabW},${slabY}`}
                  fill="#009b5e"
                  fillOpacity="0.18"
                  stroke="#009b5e"
                  strokeWidth="1.3"
                />
                <polygon
                  points={`${slabX + slabW},${slabY} ${slabX + slabW + 8},${slabY - 6} ${slabX + slabW + 8},${slabY + slabH - 6} ${slabX + slabW},${slabY + slabH}`}
                  fill="#009b5e"
                  fillOpacity="0.34"
                  stroke="#009b5e"
                  strokeWidth="1.3"
                />
                <rect
                  x={slabX}
                  y={slabY}
                  width={slabW}
                  height={slabH}
                  fill="#009b5e"
                  fillOpacity="0.24"
                  stroke="#009b5e"
                  strokeWidth="2"
                />
                <text
                  x={slabX + slabW / 2}
                  y={slabY + slabH / 2 + 4}
                  textAnchor="middle"
                  className="fill-[#005936] text-[11px] font-extrabold"
                >
                  h = {hVal.toFixed(2)}
                </text>
                <text
                  x={slabX + slabW + 14}
                  y={slabY - 3}
                  className="fill-[#006e42] text-[10px] font-extrabold"
                >
                  dx
                </text>
                {/* Width label 2πr */}
                <text
                  x={468}
                  y={228}
                  textAnchor="middle"
                  className="fill-[#006e42] text-[11.5px] font-extrabold"
                >
                  ប្រវែងជុំវិញ = 2πr ≈ {(2 * Math.PI * x0).toFixed(2)}
                </text>

                {/* Bottom Formula Pill */}
                <rect x="366" y="242" width="206" height="26" rx="8" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.2" />
                <text x="469" y="259" textAnchor="middle" className="fill-[#005936] text-[11px] font-extrabold">
                  dV = 2π·x₀·f(x₀)·dx ≈ {(2 * Math.PI * x0 * hVal).toFixed(2)}·dx
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "arc-length-polygonal" && (() => {
          const nSeg = Math.max(1, Math.min(12, arcN));
          const fn = (x) => (2 / 3) * Math.pow(x, 1.5);
          const dx = 3 / nSeg;
          const pts = [];
          for (let k = 0; k <= nSeg; k++) {
            const x = k * dx;
            pts.push([x, fn(x)]);
          }
          const hiIdx = Math.min(nSeg - 1, Math.floor(nSeg / 2));
          const pA = pts[hiIdx];
          const pB = pts[hiIdx + 1];
          return (
            <Mafs height={height} viewBox={{ x: [-0.35, 3.4], y: [-0.35, 3.95] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => (x >= 0 && x <= 3 ? fn(x) : NaN)} color="#0085dd" weight={3} />
              {/* Highlight right triangle (Δx, Δy) for one segment */}
              <Line.Segment point1={pA} point2={[pB[0], pA[1]]} style="dashed" color="#009b5e" weight={2.2} />
              <Line.Segment point1={[pB[0], pA[1]]} point2={pB} style="dashed" color="#009b5e" weight={2.2} />
              {/* Polygonal chain segments */}
              {pts.slice(0, -1).map((p, k) => (
                <Line.Segment
                  key={k}
                  point1={p}
                  point2={pts[k + 1]}
                  color="#db073d"
                  weight={2.4}
                />
              ))}
              {pts.map((p, k) => (
                <Point key={k} x={p[0]} y={p[1]} color="#db073d" />
              ))}
            </Mafs>
          );
        })()}

        {preset === "surface-area-frustum" && (() => {
          const x0 = Math.max(0.25, Math.min(2.45, frustumX));
          const dx = 0.38;
          const x1 = x0 + dx;
          const fn = (x) => 2 * Math.sqrt(x);
          const r0 = fn(x0);
          const r1 = fn(x1);
          const rMid = (r0 + r1) / 2;
          const ds = Math.sqrt(dx * dx + (r1 - r0) * (r1 - r0));

          const axisY = 142;
          const px = (x) => 56 + (x / 3.1) * 290;
          const py = (y) => axisY - (y / 3.6) * 96;

          const topCurve = [];
          const botCurve = [];
          const fillPts = [];
          for (let i = 0; i <= 36; i++) {
            const x = (3 * i) / 36;
            topCurve.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(fn(x)).toFixed(1)}`);
            botCurve.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(-fn(x)).toFixed(1)}`);
            fillPts.push(`${i === 0 ? "M" : "L"} ${px(x).toFixed(1)} ${py(fn(x)).toFixed(1)}`);
          }
          for (let i = 36; i >= 0; i--) {
            const x = (3 * i) / 36;
            fillPts.push(`L ${px(x).toFixed(1)} ${py(-fn(x)).toFixed(1)}`);
          }
          fillPts.push("Z");

          const p0x = px(x0);
          const p1x = px(x1);
          const ry0 = (r0 / 3.6) * 96;
          const ry1 = (r1 / 3.6) * 96;
          const rx0 = Math.max(6, ry0 * 0.22);
          const rx1 = Math.max(7, ry1 * 0.22);

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 270"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ដ្យាក្រាម 3D ក្រឡាផ្ទៃបរិវត្តដោយកំណាត់កោណស្តើង (Frustum Band)"
              >
                <defs>
                  <marker
                    id="sf-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                </defs>

                {/* Headers */}
                <text x="195" y="22" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  ផ្ទៃបរិវត្ត y = 2√x លើ [0, 3] ជុំវិញអ័ក្ស Ox
                </text>
                <text x="488" y="22" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  ពង្រីកកំណាត់កោណ (Frustum)
                </text>
                <line x1="382" y1="34" x2="382" y2="256" stroke="#f1d4d8" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* Paraboloid Surface Fill */}
                <path d={fillPts.join(" ")} fill="#0085dd" fillOpacity="0.10" />
                <ellipse
                  cx={px(3)}
                  cy={axisY}
                  rx="20"
                  ry={(fn(3) / 3.6) * 96}
                  fill="none"
                  stroke="#0085dd"
                  strokeWidth="1.3"
                  strokeDasharray="4 3"
                  opacity="0.65"
                />

                {/* Axes */}
                <line x1="32" y1={axisY} x2="364" y2={axisY} stroke="#334155" strokeWidth="1.5" markerEnd="url(#sf-arr)" />
                <line x1="56" y1="246" x2="56" y2="36" stroke="#334155" strokeWidth="1.4" markerEnd="url(#sf-arr)" />
                <text x="370" y={axisY + 4} className="fill-[#1e293b] text-[12px] font-bold italic">x</text>
                <text x="45" y="40" className="fill-[#1e293b] text-[12px] font-bold italic">y</text>

                {/* Outer curves */}
                <path d={topCurve.join(" ")} fill="none" stroke="#0085dd" strokeWidth="2.5" />
                <path d={botCurve.join(" ")} fill="none" stroke="#0085dd" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.6" />

                {/* 3D Slanted Frustum Band between x0 and x1 */}
                <polygon
                  points={`${p0x},${axisY - ry0} ${p1x},${axisY - ry1} ${p1x},${axisY + ry1} ${p0x},${axisY + ry0}`}
                  fill="#db073d"
                  fillOpacity="0.28"
                />
                <line x1={p0x} y1={axisY - ry0} x2={p1x} y2={axisY - ry1} stroke="#db073d" strokeWidth="2.8" />
                <line x1={p0x} y1={axisY + ry0} x2={p1x} y2={axisY + ry1} stroke="#db073d" strokeWidth="2.4" />
                <ellipse cx={p0x} cy={axisY} rx={rx0} ry={ry0} fill="#db073d" fillOpacity="0.14" stroke="#db073d" strokeWidth="1.8" />
                <ellipse cx={p1x} cy={axisY} rx={rx1} ry={ry1} fill="none" stroke="#db073d" strokeWidth="2" />
                <text x={(p0x + p1x) / 2} y={axisY - ry1 - 10} textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                  ds
                </text>
                <text x={p0x} y={axisY + ry0 + 16} textAnchor="middle" className="fill-[#db073d] text-[10.5px] font-extrabold">
                  x₀ = {x0.toFixed(2)}
                </text>

                {/* Right Panel: Zoomed Slanted Frustum Diagram */}
                <polygon
                  points="446,96 530,72 530,192 446,168"
                  fill="#db073d"
                  fillOpacity="0.20"
                  stroke="#db073d"
                  strokeWidth="2.2"
                />
                <ellipse cx="446" cy="132" rx="14" ry="36" fill="#fff0f3" stroke="#db073d" strokeWidth="1.8" />
                <ellipse cx="530" cy="132" rx="18" ry="60" fill="none" stroke="#db073d" strokeWidth="2" />
                {/* Slanted ds highlight */}
                <line x1="446" y1="96" x2="530" y2="72" stroke="#009b5e" strokeWidth="3.2" />
                <text x="486" y="74" textAnchor="middle" className="fill-[#006e42] text-[11.5px] font-extrabold">
                  ជ្រុងទ្រេត ds ≈ {ds.toFixed(2)}
                </text>
                {/* Radius r */}
                <line x1="530" y1="132" x2="530" y2="72" stroke="#0085dd" strokeWidth="2" />
                <circle cx="530" cy="132" r="3" fill="#160002" />
                <text x="556" y="106" textAnchor="middle" className="fill-[#005c9e] text-[11px] font-extrabold">
                  r ≈ {rMid.toFixed(2)}
                </text>
                <text x="488" y="214" textAnchor="middle" className="fill-[#475569] text-[10.5px] font-bold">
                  (ប្រើជ្រុងទ្រេត ds មិនមែន dx ទេ!)
                </text>

                {/* Formula Pill */}
                <rect x="398" y="228" width="182" height="28" rx="8" fill="#fff0f3" stroke="#db073d" strokeWidth="1.2" />
                <text x="489" y="246" textAnchor="middle" className="fill-[#9c0329] text-[11.5px] font-extrabold">
                  dS = 2πr · ds = 2πy√(1+(y')²)dx
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "ibp-area-rectangle" && (() => {
          const a = 0.5;
          const b = Math.max(1.0, Math.min(2.0, ibpB));
          const vf = (u) => 0.5 * u * u + 0.45;
          const va = vf(a);
          const vb = vf(b);

          const intVdu = (b * b * b - a * a * a) / 6 + 0.45 * (b - a);
          const intUdv = (b * b * b - a * a * a) / 3;
          const rectDiff = b * vb - a * va;

          // Coordinate mapping inside left diagram x in [62, 340], y in [224, 38]
          const originX = 66;
          const originY = 224;
          const px = (u) => originX + (u / 2.2) * 264;
          const py = (v) => originY - (v / 2.7) * 182;

          // Curve points from u = a to u = b
          const curveSeg = [];
          const redPts = [`M ${px(a).toFixed(1)} ${originY}`];
          const bluePts = [`M ${originX} ${py(va).toFixed(1)}`];
          for (let i = 0; i <= 30; i++) {
            const u = a + ((b - a) * i) / 30;
            const v = vf(u);
            curveSeg.push(`${i === 0 ? "M" : "L"} ${px(u).toFixed(1)} ${py(v).toFixed(1)}`);
            redPts.push(`L ${px(u).toFixed(1)} ${py(v).toFixed(1)}`);
            bluePts.push(`L ${px(u).toFixed(1)} ${py(v).toFixed(1)}`);
          }
          redPts.push(`L ${px(b).toFixed(1)} ${originY} Z`);
          bluePts.push(`L ${originX} ${py(vb).toFixed(1)} Z`);

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 268"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="សម្រាយបញ្ជាក់ធរណីមាត្រនៃរូបមន្តអាំងតេក្រាលដោយផ្នែក ∫u dv + ∫v du = [uv]"
              >
                <defs>
                  <marker
                    id="ibp-arr"
                    viewBox="0 0 10 10"
                    refX="8"
                    refY="5"
                    markerWidth="5.5"
                    markerHeight="5.5"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                </defs>

                {/* Subtle divider */}
                <line x1="364" y1="24" x2="364" y2="250" stroke="#f1d4d8" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* Inner Corner Rectangle u(a)v(a) */}
                <rect
                  x={originX}
                  y={py(va)}
                  width={px(a) - originX}
                  height={originY - py(va)}
                  fill="#94a3b8"
                  fillOpacity="0.16"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />
                <text
                  x={(originX + px(a)) / 2}
                  y={(originY + py(va)) / 2 + 4}
                  textAnchor="middle"
                  className="fill-[#64748b] text-[10px] font-bold"
                >
                  u(a)v(a)
                </text>

                {/* Blue Region: ∫ u dv */}
                <path d={bluePts.join(" ")} fill="#0085dd" fillOpacity="0.24" stroke="#0085dd" strokeWidth="1.4" />
                {/* Red Region: ∫ v du */}
                <path d={redPts.join(" ")} fill="#db073d" fillOpacity="0.22" stroke="#db073d" strokeWidth="1.4" />

                {/* Outer Rectangle Border [0, u(b)] x [0, v(b)] */}
                <rect
                  x={originX}
                  y={py(vb)}
                  width={px(b) - originX}
                  height={originY - py(vb)}
                  fill="none"
                  stroke="#009b5e"
                  strokeWidth="1.6"
                  strokeDasharray="5 3"
                />

                {/* Smooth Curve */}
                <path d={curveSeg.join(" ")} fill="none" stroke="#160002" strokeWidth="2.8" />
                <circle cx={px(a)} cy={py(va)} r="4" fill="#160002" />
                <circle cx={px(b)} cy={py(vb)} r="4.5" fill="#009b5e" />

                {/* Axes */}
                <line x1="48" y1={originY} x2="348" y2={originY} stroke="#334155" strokeWidth="1.6" markerEnd="url(#ibp-arr)" />
                <line x1={originX} y1="240" x2={originX} y2="24" stroke="#334155" strokeWidth="1.6" markerEnd="url(#ibp-arr)" />
                <text x="353" y={originY + 4} className="fill-[#1e293b] text-[12px] font-extrabold italic">u</text>
                <text x={originX - 13} y="28" className="fill-[#1e293b] text-[12px] font-extrabold italic">v</text>

                {/* Region labels inside blue & red areas */}
                <text
                  x={originX + (px(b) - originX) * 0.34}
                  y={py(vb) + (py(va) - py(vb)) * 0.42}
                  textAnchor="middle"
                  className="fill-[#005c9e] text-[12px] font-extrabold"
                >
                  ∫ u dv
                </text>
                <text
                  x={px(a) + (px(b) - px(a)) * 0.56}
                  y={originY - (originY - py(va)) * 0.55}
                  textAnchor="middle"
                  className="fill-[#9c0329] text-[12px] font-extrabold"
                >
                  ∫ v du
                </text>

                {/* Axis Ticks */}
                <text x={px(a)} y={originY + 16} textAnchor="middle" className="fill-[#475569] text-[10.5px] font-bold">u(a)</text>
                <text x={px(b)} y={originY + 16} textAnchor="middle" className="fill-[#006e42] text-[11px] font-extrabold">u(b)</text>
                <text x={originX - 7} y={py(va) + 4} textAnchor="end" className="fill-[#475569] text-[10.5px] font-bold">v(a)</text>
                <text x={originX - 7} y={py(vb) + 4} textAnchor="end" className="fill-[#006e42] text-[11px] font-extrabold">v(b)</text>

                {/* Right Panel: Live Geometric Proof Ledger */}
                <text x="482" y="38" textAnchor="middle" className="fill-[#160002] text-[12.5px] font-extrabold">
                  សម្រាយបញ្ជាក់ធរណីមាត្រ
                </text>

                <rect x="384" y="54" width="196" height="40" rx="10" fill="#e8f4fd" stroke="#0085dd" strokeWidth="1.2" />
                <text x="482" y="71" textAnchor="middle" className="fill-[#005c9e] text-[11px] font-bold">
                  ផ្ទៃខៀវ (∫ u dv)
                </text>
                <text x="482" y="87" textAnchor="middle" className="fill-[#005c9e] text-[12.5px] font-extrabold">
                  = {intUdv.toFixed(3)}
                </text>

                <text x="482" y="109" textAnchor="middle" className="fill-[#64748b] text-[14px] font-extrabold">+</text>

                <rect x="384" y="117" width="196" height="40" rx="10" fill="#fff0f3" stroke="#db073d" strokeWidth="1.2" />
                <text x="482" y="134" textAnchor="middle" className="fill-[#9c0329] text-[11px] font-bold">
                  ផ្ទៃក្រហម (∫ v du)
                </text>
                <text x="482" y="150" textAnchor="middle" className="fill-[#9c0329] text-[12.5px] font-extrabold">
                  = {intVdu.toFixed(3)}
                </text>

                <text x="482" y="172" textAnchor="middle" className="fill-[#009b5e] text-[14px] font-extrabold">=</text>

                <rect x="384" y="180" width="196" height="58" rx="10" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.4" />
                <text x="482" y="199" textAnchor="middle" className="fill-[#005936] text-[11px] font-bold">
                  ផលដកចតុកោណ [u·v]ₐᵇ
                </text>
                <text x="482" y="216" textAnchor="middle" className="fill-[#005936] text-[12.5px] font-extrabold">
                  {rectDiff.toFixed(3)} = {(intUdv + intVdu).toFixed(3)}
                </text>
                <text x="482" y="232" textAnchor="middle" className="fill-[#006e42] text-[10px] font-bold">
                  ⇒ ∫ u dv = [u·v]ₐᵇ − ∫ v du
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "trig-sub-triangles" && (() => {
          const deg = Math.max(24, Math.min(60, trigSubDeg));
          const rad = (deg * Math.PI) / 180;
          const hyp = 200;
          const baseLen = hyp * Math.cos(rad);
          const heightLen = hyp * Math.sin(rad);

          const ax = 54;
          const ay = 222;
          const cx = ax + baseLen;
          const cy = ay;
          const bx = cx;
          const by = ay - heightLen;

          const configs = {
            sin: {
              title: "ករណីទី ១៖ √(a² − x²)",
              subLine: "x = a·sin θ",
              dxLine: "dx = a·cos θ dθ",
              radLine: "√(a² − x²) = a·cos θ",
              domain: "θ ∈ [−π/2, π/2]",
              hypLabel: "a",
              oppLabel: "x",
              adjLabel: "√(a² − x²)",
              radSide: "adj",
              ratios: [
                "sin θ = x / a",
                "cos θ = √(a² − x²) / a",
                "tan θ = x / √(a² − x²)",
                "θ = arcsin(x / a)",
              ],
            },
            tan: {
              title: "ករណីទី ២៖ √(a² + x²)",
              subLine: "x = a·tan θ",
              dxLine: "dx = a·sec²θ dθ",
              radLine: "√(a² + x²) = a·sec θ",
              domain: "θ ∈ (−π/2, π/2)",
              hypLabel: "√(a² + x²)",
              oppLabel: "x",
              adjLabel: "a",
              radSide: "hyp",
              ratios: [
                "tan θ = x / a",
                "sec θ = √(a² + x²) / a",
                "sin θ = x / √(a² + x²)",
                "cos θ = a / √(a² + x²)",
              ],
            },
            sec: {
              title: "ករណីទី ៣៖ √(x² − a²)",
              subLine: "x = a·sec θ",
              dxLine: "dx = a·sec θ·tan θ dθ",
              radLine: "√(x² − a²) = a·tan θ",
              domain: "θ ∈ [0, π/2) (x ≥ a)",
              hypLabel: "x",
              oppLabel: "√(x² − a²)",
              adjLabel: "a",
              radSide: "opp",
              ratios: [
                "sec θ = x / a",
                "tan θ = √(x² − a²) / a",
                "sin θ = √(x² − a²) / x",
                "cos θ = a / x",
              ],
            },
          };

          const cfg = configs[trigSubCase] || configs.sin;
          const arcR = 30;
          const arcEndX = ax + arcR * Math.cos(rad);
          const arcEndY = ay - arcR * Math.sin(rad);

          // Hypotenuse label offset perpendicular outward
          const midHx = (ax + bx) / 2 - 14 * Math.sin(rad) - 6;
          const midHy = (ay + by) / 2 - 14 * Math.cos(rad);

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 272"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ត្រីកោណកែងសម្រាប់វិធីជំនួសត្រីកោណមាត្រទាំង ៣ ករណី"
              >
                {/* Divider */}
                <line x1="348" y1="22" x2="348" y2="254" stroke="#f1d4d8" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* Left Header */}
                <text x="174" y="26" textAnchor="middle" className="fill-[#160002] text-[12.5px] font-extrabold">
                  ត្រីកោណកែងប្តូរត្រឡប់ ({cfg.title})
                </text>

                {/* Filled Right Triangle */}
                <polygon
                  points={`${ax},${ay} ${cx},${cy} ${bx},${by}`}
                  fill="#0085dd"
                  fillOpacity="0.09"
                />

                {/* Right-angle marker at C */}
                <polyline
                  points={`${cx - 12},${cy} ${cx - 12},${cy - 12} ${cx},${cy - 12}`}
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.5"
                />

                {/* Angle θ arc at A */}
                <path
                  d={`M ${ax + arcR} ${ay} A ${arcR} ${arcR} 0 0 0 ${arcEndX.toFixed(1)} ${arcEndY.toFixed(1)}`}
                  fill="#009b5e"
                  fillOpacity="0.18"
                  stroke="#009b5e"
                  strokeWidth="1.8"
                />
                <text
                  x={ax + 38}
                  y={ay - 8}
                  className="fill-[#006e42] text-[13px] font-extrabold italic"
                >
                  θ
                </text>

                {/* Triangle Sides (highlight radical side in crimson) */}
                {/* Adjacent (bottom) */}
                <line
                  x1={ax}
                  y1={ay}
                  x2={cx}
                  y2={cy}
                  stroke={cfg.radSide === "adj" ? "#db073d" : "#0085dd"}
                  strokeWidth={cfg.radSide === "adj" ? "3.2" : "2.4"}
                />
                {/* Opposite (right) */}
                <line
                  x1={cx}
                  y1={cy}
                  x2={bx}
                  y2={by}
                  stroke={cfg.radSide === "opp" ? "#db073d" : "#0085dd"}
                  strokeWidth={cfg.radSide === "opp" ? "3.2" : "2.4"}
                />
                {/* Hypotenuse */}
                <line
                  x1={ax}
                  y1={ay}
                  x2={bx}
                  y2={by}
                  stroke={cfg.radSide === "hyp" ? "#db073d" : "#0085dd"}
                  strokeWidth={cfg.radSide === "hyp" ? "3.2" : "2.4"}
                />

                {/* Vertices */}
                <circle cx={ax} cy={ay} r="3.5" fill="#160002" />
                <circle cx={cx} cy={cy} r="3.2" fill="#334155" />
                <circle cx={bx} cy={by} r="3.5" fill="#160002" />

                {/* Side Labels */}
                <text
                  x={(ax + cx) / 2}
                  y={ay + 20}
                  textAnchor="middle"
                  className={`text-[12.5px] font-extrabold ${
                    cfg.radSide === "adj" ? "fill-[#db073d]" : "fill-[#005c9e]"
                  }`}
                >
                  {cfg.adjLabel}
                </text>
                <text
                  x={cx + 10}
                  y={(cy + by) / 2 + 4}
                  textAnchor="start"
                  className={`text-[12.5px] font-extrabold ${
                    cfg.radSide === "opp" ? "fill-[#db073d]" : "fill-[#005c9e]"
                  }`}
                >
                  {cfg.oppLabel}
                </text>
                <text
                  x={midHx}
                  y={midHy}
                  textAnchor="end"
                  className={`text-[12.5px] font-extrabold ${
                    cfg.radSide === "hyp" ? "fill-[#db073d]" : "fill-[#005c9e]"
                  }`}
                >
                  {cfg.hypLabel}
                </text>

                {/* Domain pill bottom-left */}
                <text x="174" y="256" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  ដែនមុំកំណត់៖ {cfg.domain} (ធានាគ្មានតម្លៃដាច់ខាត)
                </text>

                {/* Right Panel: Substitution & Back-Substitution Reference */}
                <text x="474" y="26" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  រូបមន្តជំនួស និងប្តូរត្រឡប់
                </text>

                <rect x="366" y="38" width="216" height="84" rx="11" fill="#fff0f3" stroke="#db073d" strokeWidth="1.3" />
                <text x="474" y="58" textAnchor="middle" className="fill-[#9c0329] text-[12.5px] font-extrabold">
                  {cfg.subLine}
                </text>
                <text x="474" y="77" textAnchor="middle" className="fill-[#47010d] text-[11.5px] font-bold">
                  {cfg.dxLine}
                </text>
                <text x="474" y="96" textAnchor="middle" className="fill-[#db073d] text-[12px] font-extrabold">
                  {cfg.radLine}
                </text>
                <text x="474" y="113" textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">
                  {cfg.domain}
                </text>

                {/* Back-sub ratios box */}
                <rect x="366" y="134" width="216" height="122" rx="11" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.2" />
                <text x="474" y="153" textAnchor="middle" className="fill-[#005936] text-[11px] font-extrabold">
                  អានផលធៀបពីត្រីកោណកែង៖
                </text>
                {cfg.ratios.map((line, i) => (
                  <text
                    key={line}
                    x="474"
                    y={174 + i * 21}
                    textAnchor="middle"
                    className="fill-[#005936] text-[11.5px] font-bold"
                  >
                    {line}
                  </text>
                ))}
              </svg>
            </div>
          );
        })()}

        {preset === "partial-fractions-split" && (() => {
          const cases = {
            distinct: {
              title: "ករណី ១៖ កត្តាលីនេអ៊ែរផ្សេងគ្នា",
              origLabel: "f(x) = (5x − 1) / [(x − 2)(x + 1)]",
              f1Label: "f₁(x) = 3 / (x − 2)",
              f2Label: "f₂(x) = 2 / (x + 1)",
              intLabel: "∫ f(x)dx = 3·ln|x − 2| + 2·ln|x + 1| + C",
              poles: [-1, 2],
              f1: (x) => 3 / (x - 2),
              f2: (x) => 2 / (x + 1),
            },
            repeated: {
              title: "ករណី ២៖ កត្តាលីនេអ៊ែរស្ទួន",
              origLabel: "f(x) = (3x + 2) / (x − 1)²",
              f1Label: "f₁(x) = 3 / (x − 1)",
              f2Label: "f₂(x) = 5 / (x − 1)²",
              intLabel: "∫ f(x)dx = 3·ln|x − 1| − 5/(x − 1) + C",
              poles: [1],
              f1: (x) => 3 / (x - 1),
              f2: (x) => 5 / ((x - 1) * (x - 1)),
            },
            quadratic: {
              title: "ករណី ៣៖ កត្តាដឺក្រេទី ២ (Δ < 0)",
              origLabel: "f(x) = (2x + 3) / (x² + 1)",
              f1Label: "f₁(x) = 2x / (x² + 1)",
              f2Label: "f₂(x) = 3 / (x² + 1)",
              intLabel: "∫ f(x)dx = ln(x² + 1) + 3·arctan(x) + C",
              poles: [],
              f1: (x) => (2 * x) / (x * x + 1),
              f2: (x) => 3 / (x * x + 1),
            },
          };

          const cfg = cases[pfCase] || cases.distinct;
          const xMin = -3.5;
          const xMax = 4.0;
          const yMin = -6.0;
          const yMax = 6.0;

          const pLeft = 34;
          const pRight = 342;
          const pTop = 34;
          const pBottom = 248;
          const toSx = (x) => pLeft + ((x - xMin) / (xMax - xMin)) * (pRight - pLeft);
          const toSy = (y) => pBottom - ((y - yMin) / (yMax - yMin)) * (pBottom - pTop);

          const buildSegments = (fn) => {
            const segs = [];
            let cur = [];
            const step = 0.04;
            for (let x = xMin; x <= xMax + 0.001; x += step) {
              const nearPole = cfg.poles.some((p) => Math.abs(x - p) < 0.14);
              if (nearPole) {
                if (cur.length > 1) segs.push(cur.join(" "));
                cur = [];
                continue;
              }
              const y = fn(x);
              if (!Number.isFinite(y) || y < yMin - 0.2 || y > yMax + 0.2) {
                if (cur.length > 1) segs.push(cur.join(" "));
                cur = [];
                continue;
              }
              cur.push(`${cur.length === 0 ? "M" : "L"} ${toSx(x).toFixed(1)} ${toSy(y).toFixed(1)}`);
            }
            if (cur.length > 1) segs.push(cur.join(" "));
            return segs;
          };

          const sumFn = (x) => cfg.f1(x) + cfg.f2(x);
          const f1Segs = buildSegments(cfg.f1);
          const f2Segs = buildSegments(cfg.f2);
          const sumSegs = buildSegments(sumFn);

          const nearProbePole = cfg.poles.some((p) => Math.abs(pfX - p) < 0.22);
          const v1 = nearProbePole ? NaN : cfg.f1(pfX);
          const v2 = nearProbePole ? NaN : cfg.f2(pfX);
          const vSum = nearProbePole ? NaN : v1 + v2;
          const clampSy = (v) => toSy(Math.max(yMin, Math.min(yMax, v)));

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 276"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ក្រាបអន្តរកម្មបំបែកប្រភាគងាយ Partial Fractions"
              >
                <defs>
                  <clipPath id="pf-plot-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                {/* Plot frame */}
                <rect
                  x={pLeft}
                  y={pTop}
                  width={pRight - pLeft}
                  height={pBottom - pTop}
                  rx="8"
                  fill="#fffafa"
                  stroke="#ffd3d2"
                  strokeWidth="1.2"
                />

                {/* Grid & Axes */}
                <g clipPath="url(#pf-plot-clip)">
                  {[-3, -2, -1, 0, 1, 2, 3].map((gx) => (
                    <line
                      key={`gx-${gx}`}
                      x1={toSx(gx)}
                      y1={pTop}
                      x2={toSx(gx)}
                      y2={pBottom}
                      stroke={gx === 0 ? "#64748b" : "#f1e4e6"}
                      strokeWidth={gx === 0 ? "1.3" : "0.9"}
                    />
                  ))}
                  {[-4, -2, 0, 2, 4].map((gy) => (
                    <line
                      key={`gy-${gy}`}
                      x1={pLeft}
                      y1={toSy(gy)}
                      x2={pRight}
                      y2={toSy(gy)}
                      stroke={gy === 0 ? "#64748b" : "#f1e4e6"}
                      strokeWidth={gy === 0 ? "1.3" : "0.9"}
                    />
                  ))}

                  {/* Vertical asymptotes */}
                  {cfg.poles.map((pole) => (
                    <line
                      key={`pole-${pole}`}
                      x1={toSx(pole)}
                      y1={pTop}
                      x2={toSx(pole)}
                      y2={pBottom}
                      stroke="#94a3b8"
                      strokeWidth="1.4"
                      strokeDasharray="4 4"
                    />
                  ))}

                  {/* Component curve f1 (blue dashed) */}
                  {f1Segs.map((d, idx) => (
                    <path
                      key={`f1-${idx}`}
                      d={d}
                      fill="none"
                      stroke="#0085dd"
                      strokeWidth="1.8"
                      strokeDasharray="5 3"
                      opacity="0.85"
                    />
                  ))}

                  {/* Component curve f2 (green dashed) */}
                  {f2Segs.map((d, idx) => (
                    <path
                      key={`f2-${idx}`}
                      d={d}
                      fill="none"
                      stroke="#009b5e"
                      strokeWidth="1.8"
                      strokeDasharray="5 3"
                      opacity="0.85"
                    />
                  ))}

                  {/* Original rational curve f(x) = f1 + f2 (crimson solid) */}
                  {sumSegs.map((d, idx) => (
                    <path
                      key={`sum-${idx}`}
                      d={d}
                      fill="none"
                      stroke="#db073d"
                      strokeWidth="2.6"
                    />
                  ))}

                  {/* Vertical probe at x = pfX */}
                  <line
                    x1={toSx(pfX)}
                    y1={pTop}
                    x2={toSx(pfX)}
                    y2={pBottom}
                    stroke="#db073d"
                    strokeWidth="1.1"
                    strokeDasharray="2 3"
                    opacity="0.65"
                  />
                  {!nearProbePole && Number.isFinite(v1) && Math.abs(v1) <= yMax && (
                    <circle cx={toSx(pfX)} cy={clampSy(v1)} r="3.6" fill="#0085dd" stroke="#fff" strokeWidth="1.2" />
                  )}
                  {!nearProbePole && Number.isFinite(v2) && Math.abs(v2) <= yMax && (
                    <circle cx={toSx(pfX)} cy={clampSy(v2)} r="3.6" fill="#009b5e" stroke="#fff" strokeWidth="1.2" />
                  )}
                  {!nearProbePole && Number.isFinite(vSum) && Math.abs(vSum) <= yMax && (
                    <circle cx={toSx(pfX)} cy={clampSy(vSum)} r="4.6" fill="#db073d" stroke="#fff" strokeWidth="1.4" />
                  )}
                </g>

                {/* Plot title & axis tick numbers */}
                <text x="188" y="22" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  {cfg.title}
                </text>
                {[-3, -2, -1, 0, 1, 2, 3].map((gx) => (
                  <text
                    key={`lbl-${gx}`}
                    x={toSx(gx)}
                    y={pBottom + 14}
                    textAnchor="middle"
                    className="fill-[#64748b] text-[10px] font-bold"
                  >
                    {gx}
                  </text>
                ))}

                {/* Right panel: Decomposition & live numeric verification */}
                <text x="474" y="22" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  ការបំបែកជាប្រភាគងាយ
                </text>

                <rect x="358" y="34" width="230" height="88" rx="10" fill="#fff0f3" stroke="#db073d" strokeWidth="1.2" />
                <text x="473" y="53" textAnchor="middle" className="fill-[#9c0329] text-[11px] font-extrabold">
                  {cfg.origLabel}
                </text>
                <text x="473" y="74" textAnchor="middle" className="fill-[#005c9e] text-[11px] font-bold">
                  = {cfg.f1Label}
                </text>
                <text x="473" y="93" textAnchor="middle" className="fill-[#006e42] text-[11px] font-bold">
                  + {cfg.f2Label}
                </text>
                <text x="473" y="112" textAnchor="middle" className="fill-[#64748b] text-[9.5px] font-bold">
                  {cfg.poles.length > 0
                    ? `អាស៊ីមតូតឈរ៖ x = ${cfg.poles.join(", ")}`
                    : "ជាប់គ្រប់ចំណុចលើ ℝ (Δ < 0)"}
                </text>

                {/* Live value check at x = pfX */}
                <rect x="358" y="132" width="230" height="68" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.1" />
                <text x="473" y="149" textAnchor="middle" className="fill-[#1e293b] text-[10.5px] font-extrabold">
                  ផ្ទៀងផ្ទាត់ត្រង់ x = {pfX.toFixed(2)}៖
                </text>
                {nearProbePole ? (
                  <text x="473" y="176" textAnchor="middle" className="fill-[#db073d] text-[11px] font-bold">
                    ជិតអាស៊ីមតូតឈរ (រត់ទៅ ±∞)
                  </text>
                ) : (
                  <>
                    <text x="473" y="169" textAnchor="middle" className="fill-[#334155] text-[10.5px] font-bold">
                      f₁ = {v1.toFixed(2)} ,  f₂ = {v2.toFixed(2)}
                    </text>
                    <text x="473" y="188" textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                      f₁ + f₂ = {(v1 + v2).toFixed(2)} = f({pfX.toFixed(2)}) ✓
                    </text>
                  </>
                )}

                {/* Antiderivative result box */}
                <rect x="358" y="209" width="230" height="44" rx="10" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.2" />
                <text x="473" y="226" textAnchor="middle" className="fill-[#005936] text-[9.5px] font-extrabold">
                  អាំងតេក្រាលភ្លាមៗ៖
                </text>
                <text x="473" y="243" textAnchor="middle" className="fill-[#005936] text-[10px] font-bold">
                  {cfg.intLabel}
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "numerical-integration-rules" && (() => {
          // Exact integral of f(x) = 1/x on [1, 2] is ln(2) ≈ 0.69314718
          const a = 1;
          const b = 2;
          const n = Math.max(2, Math.min(10, numIntN % 2 === 0 ? numIntN : numIntN + 1));
          const dx = (b - a) / n;
          const f = (x) => 1 / x;
          const exactVal = Math.LN2;

          // Compute M_n, T_n, S_n live
          let mSum = 0;
          let tSum = 0.5 * (f(a) + f(b));
          let sSum = f(a) + f(b);
          for (let i = 1; i <= n; i++) {
            const xPrev = a + (i - 1) * dx;
            const xCur = a + i * dx;
            mSum += f((xPrev + xCur) / 2);
            if (i < n) {
              tSum += f(xCur);
              sSum += (i % 2 === 1 ? 4 : 2) * f(xCur);
            }
          }
          const Mn = dx * mSum;
          const Tn = dx * tSum;
          const Sn = (dx / 3) * sSum;

          const errM = Math.abs(exactVal - Mn);
          const errT = Math.abs(exactVal - Tn);
          const errS = Math.abs(exactVal - Sn);

          // SVG coordinate map for [0.9, 2.1] x [0, 1.18]
          const pLeft = 40;
          const pRight = 342;
          const pTop = 32;
          const pBottom = 242;
          const toSx = (x) => pLeft + ((x - 0.9) / 1.2) * (pRight - pLeft);
          const toSy = (y) => pBottom - (y / 1.18) * (pBottom - pTop);

          // Smooth true curve path y = 1/x on [0.95, 2.06]
          const curvePts = [];
          for (let i = 0; i <= 60; i++) {
            const x = 0.95 + (1.11 * i) / 60;
            curvePts.push(`${i === 0 ? "M" : "L"} ${toSx(x).toFixed(1)} ${toSy(f(x)).toFixed(1)}`);
          }
          const trueCurvePath = curvePts.join(" ");

          // Build Simpson parabolic arcs on each pair [x_{2k}, x_{2k+1}, x_{2k+2}]
          const simpsonArcs = [];
          if (numIntRule === "simpson") {
            for (let k = 0; k < n; k += 2) {
              const x0 = a + k * dx;
              const x1 = a + (k + 1) * dx;
              const x2 = a + (k + 2) * dx;
              const y0 = f(x0);
              const y1 = f(x1);
              const y2 = f(x2);
              const lagrangeP = (x) =>
                (y0 * (x - x1) * (x - x2)) / ((x0 - x1) * (x0 - x2)) +
                (y1 * (x - x0) * (x - x2)) / ((x1 - x0) * (x1 - x2)) +
                (y2 * (x - x0) * (x - x1)) / ((x2 - x0) * (x2 - x1));
              const fillPts = [`M ${toSx(x0).toFixed(1)} ${toSy(0).toFixed(1)}`];
              const strokePts = [];
              for (let s = 0; s <= 18; s++) {
                const x = x0 + ((x2 - x0) * s) / 18;
                const px = toSx(x).toFixed(1);
                const py = toSy(lagrangeP(x)).toFixed(1);
                fillPts.push(`L ${px} ${py}`);
                strokePts.push(`${s === 0 ? "M" : "L"} ${px} ${py}`);
              }
              fillPts.push(`L ${toSx(x2).toFixed(1)} ${toSy(0).toFixed(1)} Z`);
              simpsonArcs.push({
                id: k,
                fillPath: fillPts.join(" "),
                strokePath: strokePts.join(" "),
                fillColor: (k / 2) % 2 === 0 ? "#009b5e" : "#0085dd",
              });
            }
          }

          const ruleTitle =
            numIntRule === "midpoint"
              ? `វិធានចំណុចកណ្តាល M_${n}`
              : numIntRule === "trapezoid"
              ? `វិធានចតុកោណព្នាយ T_${n}`
              : `វិធាន Simpson S_${n}`;

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 276"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ក្រាបអន្តរកម្មប្រៀបធៀបវិធានចំណុចកណ្តាល វិធានចតុកោណព្នាយ និងវិធាន Simpson"
              >
                {/* Plot Frame */}
                <rect
                  x={pLeft}
                  y={pTop}
                  width={pRight - pLeft}
                  height={pBottom - pTop}
                  rx="8"
                  fill="#fffafa"
                  stroke="#ffd3d2"
                  strokeWidth="1.2"
                />

                {/* Horizontal Grid Lines */}
                {[0.25, 0.5, 0.75, 1.0].map((gy) => (
                  <g key={`gy-${gy}`}>
                    <line
                      x1={pLeft}
                      y1={toSy(gy)}
                      x2={pRight}
                      y2={toSy(gy)}
                      stroke="#f1e4e6"
                      strokeWidth="0.9"
                    />
                    <text
                      x={pLeft - 5}
                      y={toSy(gy) + 3}
                      textAnchor="end"
                      className="fill-[#64748b] text-[9.5px] font-bold"
                    >
                      {gy.toFixed(2)}
                    </text>
                  </g>
                ))}

                {/* Method Shapes */}
                {numIntRule === "midpoint" &&
                  Array.from({ length: n }).map((_, i) => {
                    const xL = a + i * dx;
                    const xR = a + (i + 1) * dx;
                    const xm = (xL + xR) / 2;
                    const ym = f(xm);
                    return (
                      <g key={`m-${i}`}>
                        <rect
                          x={toSx(xL)}
                          y={toSy(ym)}
                          width={toSx(xR) - toSx(xL)}
                          height={toSy(0) - toSy(ym)}
                          fill="#0085dd"
                          fillOpacity="0.18"
                          stroke="#0085dd"
                          strokeWidth="1.5"
                        />
                        <circle
                          cx={toSx(xm)}
                          cy={toSy(ym)}
                          r="3.2"
                          fill="#db073d"
                          stroke="#fff"
                          strokeWidth="1"
                        />
                      </g>
                    );
                  })}

                {numIntRule === "trapezoid" &&
                  Array.from({ length: n }).map((_, i) => {
                    const xL = a + i * dx;
                    const xR = a + (i + 1) * dx;
                    const pts = `${toSx(xL)},${toSy(0)} ${toSx(xL)},${toSy(f(xL))} ${toSx(xR)},${toSy(f(xR))} ${toSx(xR)},${toSy(0)}`;
                    return (
                      <g key={`t-${i}`}>
                        <polygon
                          points={pts}
                          fill="#0097a8"
                          fillOpacity="0.18"
                          stroke="#0097a8"
                          strokeWidth="1.5"
                        />
                        <line
                          x1={toSx(xL)}
                          y1={toSy(f(xL))}
                          x2={toSx(xR)}
                          y2={toSy(f(xR))}
                          stroke="#db073d"
                          strokeWidth="2"
                        />
                      </g>
                    );
                  })}

                {numIntRule === "simpson" &&
                  simpsonArcs.map((arc) => (
                    <g key={`s-${arc.id}`}>
                      <path
                        d={arc.fillPath}
                        fill={arc.fillColor}
                        fillOpacity="0.17"
                        stroke={arc.fillColor}
                        strokeWidth="1.1"
                      />
                      <path
                        d={arc.strokePath}
                        fill="none"
                        stroke="#db073d"
                        strokeWidth="2.2"
                        strokeDasharray="4 2"
                      />
                    </g>
                  ))}

                {/* True Curve y = 1/x */}
                <path d={trueCurvePath} fill="none" stroke="#160002" strokeWidth="2.2" />

                {/* Partition Endpoints Dots */}
                {numIntRule !== "midpoint" &&
                  Array.from({ length: n + 1 }).map((_, i) => {
                    const xi = a + i * dx;
                    return (
                      <circle
                        key={`pt-${i}`}
                        cx={toSx(xi)}
                        cy={toSy(f(xi))}
                        r="3"
                        fill="#db073d"
                        stroke="#fff"
                        strokeWidth="1"
                      />
                    );
                  })}

                {/* X-axis ticks */}
                <text x={toSx(1)} y={pBottom + 15} textAnchor="middle" className="fill-[#160002] text-[10.5px] font-bold">
                  1.0
                </text>
                <text x={toSx(1.5)} y={pBottom + 15} textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">
                  1.5
                </text>
                <text x={toSx(2)} y={pBottom + 15} textAnchor="middle" className="fill-[#160002] text-[10.5px] font-bold">
                  2.0
                </text>

                {/* Plot Title */}
                <text x="191" y="21" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  {ruleTitle} លើ ∫₁² (1/x) dx (Δx = {dx.toFixed(3)})
                </text>

                {/* Right Panel: Live Precision Comparison */}
                <text x="474" y="21" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  ប្រៀបធៀបភាពជាក់លាក់ (n = {n})
                </text>

                <rect x="358" y="32" width="230" height="36" rx="9" fill="#160002" />
                <text x="473" y="54" textAnchor="middle" className="fill-white text-[11px] font-extrabold">
                  តម្លៃពិត ln(2) = {exactVal.toFixed(6)}
                </text>

                {/* M_n card */}
                <rect
                  x="358"
                  y="76"
                  width="230"
                  height="44"
                  rx="9"
                  fill={numIntRule === "midpoint" ? "#e8f4fd" : "#f8fafc"}
                  stroke={numIntRule === "midpoint" ? "#0085dd" : "#e2e8f0"}
                  strokeWidth={numIntRule === "midpoint" ? "1.6" : "1"}
                />
                <text x="368" y="94" className="fill-[#005c9e] text-[10.5px] font-extrabold">
                  Mₙ (ចំណុចកណ្តាល) = {Mn.toFixed(6)}
                </text>
                <text x="368" y="111" className="fill-[#475569] text-[9.5px] font-bold">
                  |E_M| = {errM.toFixed(6)} (តូចជាង ln 2 ព្រោះផតឡើងលើ)
                </text>

                {/* T_n card */}
                <rect
                  x="358"
                  y="128"
                  width="230"
                  height="44"
                  rx="9"
                  fill={numIntRule === "trapezoid" ? "#e6f7f9" : "#f8fafc"}
                  stroke={numIntRule === "trapezoid" ? "#0097a8" : "#e2e8f0"}
                  strokeWidth={numIntRule === "trapezoid" ? "1.6" : "1"}
                />
                <text x="368" y="146" className="fill-[#006b78] text-[10.5px] font-extrabold">
                  Tₙ (ចតុកោណព្នាយ) = {Tn.toFixed(6)}
                </text>
                <text x="368" y="163" className="fill-[#475569] text-[9.5px] font-bold">
                  |E_T| = {errT.toFixed(6)} (≈ 2 × |E_M| ធំជាង ln 2)
                </text>

                {/* S_n card */}
                <rect
                  x="358"
                  y="180"
                  width="230"
                  height="52"
                  rx="9"
                  fill={numIntRule === "simpson" ? "#e7f7f0" : "#f8fafc"}
                  stroke={numIntRule === "simpson" ? "#009b5e" : "#e2e8f0"}
                  strokeWidth={numIntRule === "simpson" ? "1.6" : "1"}
                />
                <text x="368" y="199" className="fill-[#005936] text-[10.5px] font-extrabold">
                  Sₙ (Simpson) = {Sn.toFixed(6)} ★
                </text>
                <text x="368" y="216" className="fill-[#006e42] text-[9.5px] font-bold">
                  |E_S| = {errS.toFixed(6)} (លម្អៀងតូចបំផុត O(1/n⁴)!)
                </text>
                <text x="473" y="254" textAnchor="middle" className="fill-[#7e021f] text-[9.5px] font-bold">
                  ចំណាំ៖ S₂ₙ = (2Mₙ + Tₙ)/3 (ផ្សំលម្អៀងផ្ទុយគ្នា!)
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "improper-p-integral" && (() => {
          const p = Math.max(0.4, Math.min(2.6, impP));
          const isType1 = impType === "type1";
          const converges = isType1 ? p > 1.001 : p < 0.999;
          const exactLimit = converges
            ? isType1
              ? 1 / (p - 1)
              : 1 / (1 - p)
            : Infinity;

          // Plot region
          const pLeft = 42;
          const pRight = 342;
          const pTop = 32;
          const pBottom = 242;

          const xMin = isType1 ? 0.5 : 0;
          const xMax = isType1 ? 6.0 : 1.15;
          const yMax = isType1 ? 1.25 : 4.5;
          const toSx = (x) => pLeft + ((x - xMin) / (xMax - xMin)) * (pRight - pLeft);
          const toSy = (y) => pBottom - (Math.min(yMax, y) / yMax) * (pBottom - pTop);

          const f = (x) => Math.pow(x, -p);
          const ref1 = (x) => 1 / x;

          // Build curve & shaded area paths
          const startX = isType1 ? 1.0 : 0.04;
          const endX = isType1 ? 5.8 : 1.0;
          const steps = 80;
          const curvePts = [];
          const areaPts = [`M ${toSx(startX).toFixed(1)} ${toSy(0).toFixed(1)}`];
          const refPts = [];

          for (let i = 0; i <= steps; i++) {
            const x = startX + ((endX - startX) * i) / steps;
            const y = f(x);
            const r = ref1(x);
            const px = toSx(x).toFixed(1);
            const py = toSy(y).toFixed(1);
            curvePts.push(`${i === 0 ? "M" : "L"} ${px} ${py}`);
            areaPts.push(`L ${px} ${py}`);
            if (r <= yMax) {
              refPts.push(`${refPts.length === 0 ? "M" : "L"} ${px} ${toSy(r).toFixed(1)}`);
            }
          }
          areaPts.push(`L ${toSx(endX).toFixed(1)} ${toSy(0).toFixed(1)} Z`);

          // Sample partial integral values as t -> ∞ or t -> 0+
          const partialAt = (t) => {
            if (Math.abs(p - 1) < 0.005) {
              return isType1 ? Math.log(t) : -Math.log(t);
            }
            return isType1
              ? (Math.pow(t, 1 - p) - 1) / (1 - p)
              : (1 - Math.pow(t, 1 - p)) / (1 - p);
          };

          const sampleTs = isType1 ? [10, 100, 1000] : [0.1, 0.01, 0.001];

          return (
            <div className="flex items-center justify-center bg-white p-2 sm:p-3">
              <svg
                viewBox="0 0 600 276"
                className="w-full max-w-[600px] h-auto"
                role="img"
                aria-label="ក្រាបអន្តរកម្មអាំងតេក្រាលមិនស្អាត p-integral ប្រភេទទី ១ និងប្រភេទទី ២"
              >
                <defs>
                  <clipPath id="imp-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                {/* Plot Frame */}
                <rect
                  x={pLeft}
                  y={pTop}
                  width={pRight - pLeft}
                  height={pBottom - pTop}
                  rx="8"
                  fill="#fffafa"
                  stroke="#ffd3d2"
                  strokeWidth="1.2"
                />

                <g clipPath="url(#imp-clip)">
                  {/* Shaded Improper Region */}
                  <path
                    d={areaPts.join(" ")}
                    fill={converges ? "#009b5e" : "#db073d"}
                    fillOpacity="0.18"
                  />

                  {/* Vertical asymptote x = 0 for Type II */}
                  {!isType1 && (
                    <line
                      x1={toSx(0)}
                      y1={pTop}
                      x2={toSx(0)}
                      y2={pBottom}
                      stroke="#db073d"
                      strokeWidth="1.6"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Reference threshold curve y = 1/x (p = 1) */}
                  {refPts.length > 1 && (
                    <path
                      d={refPts.join(" ")}
                      fill="none"
                      stroke="#0085dd"
                      strokeWidth="1.6"
                      strokeDasharray="5 3"
                      opacity="0.8"
                    />
                  )}

                  {/* Main curve y = 1/x^p */}
                  <path
                    d={curvePts.join(" ")}
                    fill="none"
                    stroke={converges ? "#009b5e" : "#db073d"}
                    strokeWidth="2.6"
                  />
                </g>

                {/* Axes labels */}
                <text x="192" y="21" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  {isType1
                    ? `ប្រភេទទី ១៖ ∫₁⁺∞ (1 / xᵖ) dx  (p = ${p.toFixed(2)})`
                    : `ប្រភេទទី ២៖ ∫₀¹ (1 / xᵖ) dx  (p = ${p.toFixed(2)})`}
                </text>
                {isType1 ? (
                  <>
                    <text x={toSx(1)} y={pBottom + 15} textAnchor="middle" className="fill-[#160002] text-[10px] font-bold">1</text>
                    <text x={toSx(3)} y={pBottom + 15} textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">3</text>
                    <text x={toSx(5.6)} y={pBottom + 15} textAnchor="middle" className="fill-[#9c0329] text-[10px] font-extrabold">→ +∞</text>
                  </>
                ) : (
                  <>
                    <text x={toSx(0.03)} y={pBottom + 15} textAnchor="middle" className="fill-[#9c0329] text-[10px] font-extrabold">0⁺</text>
                    <text x={toSx(0.5)} y={pBottom + 15} textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">0.5</text>
                    <text x={toSx(1)} y={pBottom + 15} textAnchor="middle" className="fill-[#160002] text-[10px] font-bold">1</text>
                  </>
                )}

                {/* Right Panel: Convergence Status & Limit Table */}
                <text x="474" y="21" textAnchor="middle" className="fill-[#9c0329] text-[12px] font-extrabold">
                  ភាពរួម ឬ ភាពរីកនៃ p-Integral
                </text>

                <rect
                  x="358"
                  y="32"
                  width="230"
                  height="64"
                  rx="10"
                  fill={converges ? "#e7f7f0" : "#ffe9e8"}
                  stroke={converges ? "#009b5e" : "#db073d"}
                  strokeWidth="1.5"
                />
                <text
                  x="473"
                  y="54"
                  textAnchor="middle"
                  className={`text-[12.5px] font-extrabold ${
                    converges ? "fill-[#005936]" : "fill-[#9c0329]"
                  }`}
                >
                  {converges ? "✓ អាំងតេក្រាលរួម (Converges)" : "✕ អាំងតេក្រាលរីក (Diverges)"}
                </text>
                <text
                  x="473"
                  y="78"
                  textAnchor="middle"
                  className={`text-[11px] font-bold ${
                    converges ? "fill-[#006e42]" : "fill-[#db073d]"
                  }`}
                >
                  {converges
                    ? `តម្លៃកំណត់ = ${exactLimit.toFixed(3)} (${isType1 ? "p > 1" : "p < 1"})`
                    : `លីមីត = +∞ (${isType1 ? "p ≤ 1" : "p ≥ 1"})`}
                </text>

                {/* Live partial integral table */}
                <rect x="358" y="106" width="230" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.1" />
                <text x="473" y="124" textAnchor="middle" className="fill-[#1e293b] text-[10.5px] font-extrabold">
                  {isType1 ? "តម្លៃ I(t) = ∫₁ᵗ dx/xᵖ ពេល t → +∞៖" : "តម្លៃ I(t) = ∫ₜ¹ dx/xᵖ ពេល t → 0⁺៖"}
                </text>
                {sampleTs.map((t, idx) => (
                  <text
                    key={t}
                    x="473"
                    y={145 + idx * 19}
                    textAnchor="middle"
                    className="fill-[#334155] text-[10.5px] font-bold"
                  >
                    t = {t}  →  I(t) = {partialAt(t).toFixed(3)}
                  </text>
                ))}

                {/* Key Duality Rule Card */}
                <rect x="358" y="210" width="230" height="44" rx="10" fill="#e8f4fd" stroke="#0085dd" strokeWidth="1.1" />
                <text x="473" y="227" textAnchor="middle" className="fill-[#005c9e] text-[10px] font-extrabold">
                  ច្បាប់មាស p-Integral (ព្រំដែន p = 1)៖
                </text>
                <text x="473" y="244" textAnchor="middle" className="fill-[#004c82] text-[10px] font-bold">
                  ∫₁⁺∞ រួម ⇔ p &gt; 1   |   ∫₀¹ រួម ⇔ p &lt; 1
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 43: Parametric Curves Explorer (Cycloid, Ellipse, Astroid) */}
        {preset === "parametric-curves-explorer" && (() => {
          const pLeft = 36;
          const pRight = 336;
          const pTop = 44;
          const pBottom = 224;
          const scale = 40; // 40 px/unit in both X and Y (true 1:1 geometry)

          const curves = {
            cycloid: {
              title: "ស៊ីក្លូអ៊ីត៖ x = t − sin t,  y = 1 − cos t",
              cart: "ផ្ទៃ = 3π ≈ 9.42 | ប្រវែងធ្នូ L = 8",
              xMin: -0.6,
              yMin: -0.6,
              x: (t) => t - Math.sin(t),
              y: (t) => 1 - Math.cos(t),
              dx: (t) => 1 - Math.cos(t),
              dy: (t) => Math.sin(t),
              ddx: (t) => Math.sin(t),
              ddy: (t) => Math.cos(t),
            },
            ellipse: {
              title: "អេលីប៖ x = 2.5 cos t,  y = 1.5 sin t",
              cart: "ដេកាត៖ x²/6.25 + y²/2.25 = 1 (ទិសច្រាសនាឡិកា)",
              xMin: -3.75,
              yMin: -2.25,
              x: (t) => 2.5 * Math.cos(t),
              y: (t) => 1.5 * Math.sin(t),
              dx: (t) => -2.5 * Math.sin(t),
              dy: (t) => 1.5 * Math.cos(t),
              ddx: (t) => -2.5 * Math.cos(t),
              ddy: (t) => -1.5 * Math.sin(t),
            },
            astroid: {
              title: "ខ្សែកោងផ្កាយ Astroid៖ x = 2 cos³t,  y = 2 sin³t",
              cart: "ដេកាត៖ x²/³ + y²/³ = 2²/³ | L = 12",
              xMin: -3.75,
              yMin: -2.25,
              x: (t) => 2 * Math.cos(t) ** 3,
              y: (t) => 2 * Math.sin(t) ** 3,
              dx: (t) => -6 * Math.cos(t) ** 2 * Math.sin(t),
              dy: (t) => 6 * Math.sin(t) ** 2 * Math.cos(t),
              ddx: (t) => 12 * Math.cos(t) * Math.sin(t) ** 2 - 6 * Math.cos(t) ** 3,
              ddy: (t) => 12 * Math.sin(t) * Math.cos(t) ** 2 - 6 * Math.sin(t) ** 3,
            },
          };

          const cfg = curves[paramCurve] || curves.cycloid;
          const toSx = (xv) => pLeft + (xv - cfg.xMin) * scale;
          const toSy = (yv) => pBottom - (yv - cfg.yMin) * scale;

          const fullPts = [];
          const tracedPts = [];
          const steps = 160;
          for (let i = 0; i <= steps; i++) {
            const tv = (i / steps) * Math.PI * 2;
            const sx = toSx(cfg.x(tv));
            const sy = toSy(cfg.y(tv));
            fullPts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
            if (tv <= paramT + 0.001) {
              tracedPts.push(`${tracedPts.length === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
            }
          }

          const px = cfg.x(paramT);
          const py = cfg.y(paramT);
          const vx = cfg.dx(paramT);
          const vy = cfg.dy(paramT);
          const ax = cfg.ddx(paramT);
          const ay = cfg.ddy(paramT);
          const spx = toSx(px);
          const spy = toSy(py);

          const speed = Math.hypot(vx, vy);
          const isCusp = speed < 0.06;
          const isVert = !isCusp && Math.abs(vx) < 0.06;
          const isHoriz = !isCusp && Math.abs(vy) < 0.06;
          const dydx = !isCusp && !isVert ? vy / vx : null;
          const d2ydx2 = !isCusp && Math.abs(vx) > 0.08 ? (vx * ay - vy * ax) / (vx ** 3) : null;

          // Tangent line segment (unit direction)
          let tanLine = null;
          if (!isCusp) {
            const ux = vx / speed;
            const uy = vy / speed;
            const segLen = 52;
            tanLine = {
              x1: spx - ux * segLen,
              y1: spy + uy * segLen,
              x2: spx + ux * segLen,
              y2: spy - uy * segLen,
              vx2: spx + ux * 36,
              vy2: spy - uy * 36,
            };
          }

          const ox = toSx(0);
          const oy = toSy(0);

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 264" className="w-full h-auto max-h-[264px]" aria-label="Parametric Curves Explorer">
                <defs>
                  <clipPath id="param-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                  <marker id="param-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#009b5e" />
                  </marker>
                </defs>

                {/* Plot frame */}
                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                {/* Axes inside plot */}
                <g clipPath="url(#param-clip)">
                  <line x1={pLeft} y1={oy} x2={pRight} y2={oy} stroke="#94a3b8" strokeWidth="1.2" />
                  <line x1={ox} y1={pTop} x2={ox} y2={pBottom} stroke="#94a3b8" strokeWidth="1.2" />

                  {/* Faint full curve */}
                  <path d={fullPts.join(" ")} fill="none" stroke="#93c5fd" strokeWidth="2" strokeDasharray="4 3" />

                  {/* Rolling wheel for Cycloid */}
                  {paramCurve === "cycloid" && (
                    <g>
                      <circle
                        cx={toSx(paramT)}
                        cy={toSy(1)}
                        r={scale}
                        fill="#009b5e"
                        fillOpacity="0.07"
                        stroke="#009b5e"
                        strokeWidth="1.5"
                        strokeDasharray="4 2"
                      />
                      <line
                        x1={toSx(paramT)}
                        y1={toSy(1)}
                        x2={spx}
                        y2={spy}
                        stroke="#009b5e"
                        strokeWidth="1.8"
                      />
                      <circle cx={toSx(paramT)} cy={toSy(1)} r="3" fill="#009b5e" />
                    </g>
                  )}

                  {/* Traced curve from 0 to t */}
                  {tracedPts.length > 1 && (
                    <path d={tracedPts.join(" ")} fill="none" stroke="#0085dd" strokeWidth="2.8" />
                  )}

                  {/* Tangent line & velocity arrow */}
                  {tanLine && (
                    <>
                      <line
                        x1={tanLine.x1}
                        y1={tanLine.y1}
                        x2={tanLine.x2}
                        y2={tanLine.y2}
                        stroke="#db073d"
                        strokeWidth="1.7"
                        strokeDasharray="5 3"
                      />
                      <line
                        x1={spx}
                        y1={spy}
                        x2={tanLine.vx2}
                        y2={tanLine.vy2}
                        stroke="#009b5e"
                        strokeWidth="2.4"
                        markerEnd="url(#param-arrow)"
                      />
                    </>
                  )}

                  {/* Moving point P(t) */}
                  <circle cx={spx} cy={spy} r="5.5" fill="#db073d" stroke="#ffffff" strokeWidth="1.8" />
                </g>

                {/* Title & footer caption on plot */}
                <text x="186" y="21" textAnchor="middle" className="fill-[#160002] text-[11.5px] font-extrabold">
                  {cfg.title}
                </text>
                <text x="186" y="37" textAnchor="middle" className="fill-[#475569] text-[10px] font-bold">
                  {cfg.cart}
                </text>
                <text x="186" y="244" textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">
                  ប៉ារ៉ាម៉ែត្រ t = {paramT.toFixed(2)} rad ({((paramT / Math.PI) * 180).toFixed(0)}°) — ទិសដៅតម្រង់តាមព្រួញពណ៌បៃតង
                </text>

                {/* Right-side Live Calculus Readout Panel */}
                <rect x="352" y="28" width="236" height="58" rx="10" fill="#fff5f5" stroke="#fdbcbc" strokeWidth="1.2" />
                <text x="470" y="47" textAnchor="middle" className="fill-[#9c0329] text-[11px] font-extrabold">
                  ចំណុចកំពុងផ្លាស់ទី P(t)
                </text>
                <text x="470" y="68" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  x({paramT.toFixed(2)}) = {px.toFixed(2)}  |  y = {py.toFixed(2)}
                </text>

                <rect x="352" y="95" width="236" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="470" y="114" textAnchor="middle" className="fill-[#1e293b] text-[10.5px] font-extrabold">
                  វិភាគដេរីវេទី ១ និងទី ២ (ប៉ារ៉ាម៉ែត្រ)៖
                </text>
                <text x="470" y="133" textAnchor="middle" className="fill-[#006e42] text-[10.5px] font-bold">
                  dx/dt = {vx.toFixed(2)}   |   dy/dt = {vy.toFixed(2)}
                </text>
                <text x="470" y="153" textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                  {isCusp
                    ? "dy/dx៖ ចំណុចស្រួច (Cusp: x'=0, y'=0)"
                    : isVert
                    ? "dy/dx = ∞ (បន្ទាត់ប៉ះឈរ x'=0)"
                    : isHoriz
                    ? "dy/dx = 0.00 (បន្ទាត់ប៉ះដេក y'=0)"
                    : `dy/dx = ${dydx.toFixed(2)}`}
                </text>
                <text x="470" y="175" textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-bold">
                  {d2ydx2 === null
                    ? "d²y/dx²៖ មិនកំណត់ត្រង់ចំណុចនេះ"
                    : `d²y/dx² = ${d2ydx2.toFixed(2)} (${d2ydx2 > 0 ? "ផតឡើងលើ ⌣" : "ផតចុះក្រោម ⌢"})`}
                </text>

                {/* Formula box */}
                <rect x="352" y="200" width="236" height="52" rx="10" fill="#e8f4fd" stroke="#0085dd" strokeWidth="1.2" />
                <text x="470" y="219" textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-extrabold">
                  dy/dx = (dy/dt) / (dx/dt)
                </text>
                <text x="470" y="239" textAnchor="middle" className="fill-[#004c82] text-[10px] font-bold">
                  d²y/dx² = [d/dt (dy/dx)] / (dx/dt)
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 44: Polar Curves Explorer (Cardioid, Limaçon, 4-Rose, 3-Rose) */}
        {preset === "polar-curves-explorer" && (() => {
          const cx = 186;
          const cy = 136;
          const pLeft = 36;
          const pRight = 336;
          const pTop = 44;
          const pBottom = 228;

          const curves = {
            cardioid: {
              title: "កាឌីអូអ៊ីត៖ r = 1 + cos θ",
              sub: "ឆ្លុះតាមអ័ក្សប៉ូលែ (Ox) | ប៉ូលត្រង់ θ = π",
              scale: 40,
              rings: [1, 2],
              r: (th) => 1 + Math.cos(th),
              dr: (th) => -Math.sin(th),
            },
            limacon: {
              title: "លីម៉ាសុងមានរង្វង់ក្នុង៖ r = 1 + 2 cos θ",
              sub: "r < 0 លើ (2π/3, 4π/3) → បង្កើតរង្វង់តូចខាងក្នុង!",
              scale: 27,
              rings: [1, 2, 3],
              r: (th) => 1 + 2 * Math.cos(th),
              dr: (th) => -2 * Math.sin(th),
            },
            rose4: {
              title: "ខ្សែកោងផ្កា ៤ ស្រទាប់៖ r = 2 cos(2θ)",
              sub: "n = 2 (គូ) → 2n = 4 ស្រទាប់ | ពេញលើ [0, 2π]",
              scale: 40,
              rings: [1, 2],
              r: (th) => 2 * Math.cos(2 * th),
              dr: (th) => -4 * Math.sin(2 * th),
            },
            rose3: {
              title: "ខ្សែកោងផ្កា ៣ ស្រទាប់៖ r = 2 sin(3θ)",
              sub: "n = 3 (សេស) → n = 3 ស្រទាប់ | គូស ១ ជុំលើ [0, π]",
              scale: 40,
              rings: [1, 2],
              r: (th) => 2 * Math.sin(3 * th),
              dr: (th) => 6 * Math.cos(3 * th),
            },
          };

          const cfg = curves[polarCurve] || curves.cardioid;
          const toSx = (xv) => cx + xv * cfg.scale;
          const toSy = (yv) => cy - yv * cfg.scale;

          const fullPts = [];
          const tracedPts = [];
          const steps = 200;
          for (let i = 0; i <= steps; i++) {
            const tv = (i / steps) * Math.PI * 2;
            const rv = cfg.r(tv);
            const sx = toSx(rv * Math.cos(tv));
            const sy = toSy(rv * Math.sin(tv));
            fullPts.push(`${i === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
            if (tv <= polarTheta + 0.001) {
              tracedPts.push(`${tracedPts.length === 0 ? "M" : "L"}${sx.toFixed(1)},${sy.toFixed(1)}`);
            }
          }

          const rv = cfg.r(polarTheta);
          const drv = cfg.dr(polarTheta);
          const px = rv * Math.cos(polarTheta);
          const py = rv * Math.sin(polarTheta);
          const spx = toSx(px);
          const spy = toSy(py);

          const dx = drv * Math.cos(polarTheta) - rv * Math.sin(polarTheta);
          const dy = drv * Math.sin(polarTheta) + rv * Math.cos(polarTheta);
          const speed = Math.hypot(dx, dy);
          const isVert = speed > 0.05 && Math.abs(dx) < 0.05;
          const isHoriz = speed > 0.05 && Math.abs(dy) < 0.05;
          const dydx = speed > 0.05 && !isVert ? dy / dx : null;

          let tanLine = null;
          if (speed > 0.05) {
            const ux = dx / speed;
            const uy = dy / speed;
            tanLine = {
              x1: spx - ux * 42,
              y1: spy + uy * 42,
              x2: spx + ux * 42,
              y2: spy - uy * 42,
            };
          }

          // Faint reference ray in direction θ
          const refRayX = cx + 86 * Math.cos(polarTheta);
          const refRayY = cy - 86 * Math.sin(polarTheta);

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 264" className="w-full h-auto max-h-[264px]" aria-label="Polar Curves Explorer">
                <defs>
                  <clipPath id="polar-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                {/* Plot frame */}
                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                <g clipPath="url(#polar-clip)">
                  {/* Polar grid rings */}
                  {cfg.rings.map((ringR) => (
                    <circle
                      key={ringR}
                      cx={cx}
                      cy={cy}
                      r={ringR * cfg.scale}
                      fill="none"
                      stroke="#e2e8f0"
                      strokeWidth="1"
                    />
                  ))}
                  {/* Polar axes & diagonal rays */}
                  {[0, 30, 60, 90, 120, 150].map((deg) => {
                    const rad = (deg * Math.PI) / 180;
                    const len = 135;
                    const isAxis = deg === 0 || deg === 90;
                    return (
                      <line
                        key={deg}
                        x1={cx - len * Math.cos(rad)}
                        y1={cy + len * Math.sin(rad)}
                        x2={cx + len * Math.cos(rad)}
                        y2={cy - len * Math.sin(rad)}
                        stroke={isAxis ? "#94a3b8" : "#f1f5f9"}
                        strokeWidth={isAxis ? "1.2" : "1"}
                      />
                    );
                  })}

                  {/* Reference ray along angle θ */}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={refRayX}
                    y2={refRayY}
                    stroke="#009b5e"
                    strokeWidth="1.2"
                    strokeDasharray="3 3"
                    opacity="0.55"
                  />

                  {/* Faint full polar curve */}
                  <path d={fullPts.join(" ")} fill="none" stroke="#93c5fd" strokeWidth="1.9" strokeDasharray="4 3" />

                  {/* Traced curve from 0 to θ */}
                  {tracedPts.length > 1 && (
                    <path d={tracedPts.join(" ")} fill="none" stroke="#0085dd" strokeWidth="2.6" />
                  )}

                  {/* Radius segment from pole O to P(r, θ) */}
                  <line
                    x1={cx}
                    y1={cy}
                    x2={spx}
                    y2={spy}
                    stroke={rv >= 0 ? "#009b5e" : "#db073d"}
                    strokeWidth="2.2"
                    strokeDasharray={rv >= 0 ? undefined : "4 2"}
                  />

                  {/* Tangent line */}
                  {tanLine && (
                    <line
                      x1={tanLine.x1}
                      y1={tanLine.y1}
                      x2={tanLine.x2}
                      y2={tanLine.y2}
                      stroke="#db073d"
                      strokeWidth="1.6"
                      strokeDasharray="5 3"
                    />
                  )}

                  {/* Pole O and Point P(r, θ) */}
                  <circle cx={cx} cy={cy} r="3" fill="#475569" />
                  <circle cx={spx} cy={spy} r="5.5" fill="#db073d" stroke="#ffffff" strokeWidth="1.8" />
                </g>

                {/* Plot Titles */}
                <text x="186" y="21" textAnchor="middle" className="fill-[#160002] text-[11.5px] font-extrabold">
                  {cfg.title}
                </text>
                <text x="186" y="37" textAnchor="middle" className="fill-[#475569] text-[10px] font-bold">
                  {cfg.sub}
                </text>
                <text x="186" y="246" textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">
                  មុំប៉ូលែរ θ = {polarTheta.toFixed(2)} rad ({((polarTheta / Math.PI) * 180).toFixed(0)}°)
                </text>

                {/* Right-side Live Polar Readout */}
                <rect x="352" y="28" width="236" height="62" rx="10" fill={rv >= 0 ? "#e7f7f0" : "#fff5f5"} stroke={rv >= 0 ? "#009b5e" : "#db073d"} strokeWidth="1.2" />
                <text x="470" y="46" textAnchor="middle" className={`text-[11px] font-extrabold ${rv >= 0 ? "fill-[#006e42]" : "fill-[#9c0329]"}`}>
                  {rv >= 0 ? "r ≥ 0 (លើកាំទិសមុំ θ)" : "r < 0 (ឆ្លុះតាមប៉ូល O ទៅ θ + π!)"}
                </text>
                <text x="470" y="66" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  r = {rv.toFixed(2)}  |  (x, y) = ({px.toFixed(2)}, {py.toFixed(2)})
                </text>
                <text x="470" y="82" textAnchor="middle" className="fill-[#475569] text-[9.5px] font-bold">
                  x = r cos θ,   y = r sin θ
                </text>

                <rect x="352" y="99" width="236" height="86" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="470" y="118" textAnchor="middle" className="fill-[#1e293b] text-[10.5px] font-extrabold">
                  ដេរីវេ និងបន្ទាត់ប៉ះប៉ូលែ៖
                </text>
                <text x="470" y="138" textAnchor="middle" className="fill-[#006e42] text-[10.5px] font-bold">
                  dr/dθ = {drv.toFixed(2)}  |  dx/dθ = {dx.toFixed(2)}
                </text>
                <text x="470" y="158" textAnchor="middle" className="fill-[#db073d] text-[11px] font-extrabold">
                  {speed <= 0.05
                    ? "ប៉ូល / ចំណុចស្រួច (r=0, r'=0)"
                    : isVert
                    ? "dy/dx = ∞ (បន្ទាត់ប៉ះឈរ)"
                    : isHoriz
                    ? "dy/dx = 0.00 (បន្ទាត់ប៉ះដេក)"
                    : `dy/dx = ${dydx.toFixed(2)}`}
                </text>
                <text x="470" y="176" textAnchor="middle" className="fill-[#475569] text-[9.5px] font-bold">
                  r(θ₀) = 0, r'(θ₀) ≠ 0 ⇒ បន្ទាត់ប៉ះត្រង់ប៉ូល θ = θ₀
                </text>

                <rect x="352" y="194" width="236" height="58" rx="10" fill="#e8f4fd" stroke="#0085dd" strokeWidth="1.2" />
                <text x="470" y="212" textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-extrabold">
                  ការបម្លែងដេកាត ⇔ ប៉ូលែ៖
                </text>
                <text x="470" y="229" textAnchor="middle" className="fill-[#004c82] text-[10px] font-bold">
                  x = r cos θ,  y = r sin θ
                </text>
                <text x="470" y="244" textAnchor="middle" className="fill-[#004c82] text-[10px] font-bold">
                  r² = x² + y²,  tan θ = y / x
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 45: Polar Area Sectors & Area Between Two Polar Curves */}
        {preset === "polar-area-sectors" && (() => {
          const isBetween = polarAreaMode === "between";
          const cx = isBetween ? 156 : 166;
          const cy = 136;
          const scale = isBetween ? 44 : 52;
          const pLeft = 36;
          const pRight = 336;
          const pTop = 44;
          const pBottom = 228;
          const toSx = (xv) => cx + xv * scale;
          const toSy = (yv) => cy - yv * scale;

          const rCard = (t) => 1 + Math.cos(t);
          const rCirc = (t) => 3 * Math.cos(t);

          const buildPolarPath = (rFn, tStart, tEnd, steps = 160) => {
            const pts = [];
            for (let i = 0; i <= steps; i++) {
              const t = tStart + (i / steps) * (tEnd - tStart);
              const rv = rFn(t);
              pts.push(`${i === 0 ? "M" : "L"}${toSx(rv * Math.cos(t)).toFixed(1)},${toSy(rv * Math.sin(t)).toFixed(1)}`);
            }
            return pts.join(" ");
          };

          const cardPath = buildPolarPath(rCard, 0, Math.PI * 2);
          const circPath = isBetween ? buildPolarPath(rCirc, -Math.PI / 2, Math.PI / 2) : "";

          const aStart = isBetween ? -Math.PI / 3 : 0;
          const aEnd = isBetween ? Math.PI / 3 : Math.PI * 2;
          const n = Math.max(4, Math.min(36, Math.round(polarAreaN)));
          const dTh = (aEnd - aStart) / n;

          const wedges = [];
          let approxArea = 0;

          for (let i = 0; i < n; i++) {
            const t1 = aStart + i * dTh;
            const t2 = t1 + dTh;
            const tm = (t1 + t2) / 2;

            if (!isBetween) {
              const rm = rCard(tm);
              approxArea += 0.5 * rm * rm * dTh;
              const rp = rm * scale;
              if (rp > 1) {
                const x1 = cx + rp * Math.cos(t1);
                const y1 = cy - rp * Math.sin(t1);
                const x2 = cx + rp * Math.cos(t2);
                const y2 = cy - rp * Math.sin(t2);
                const largeArc = dTh > Math.PI ? 1 : 0;
                wedges.push(
                  `M${cx.toFixed(1)},${cy.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} A${rp.toFixed(1)},${rp.toFixed(1)} 0 ${largeArc},0 ${x2.toFixed(1)},${y2.toFixed(1)} Z`
                );
              }
            } else {
              const R = rCirc(tm);
              const r = rCard(tm);
              approxArea += 0.5 * (R * R - r * r) * dTh;
              const Rp = R * scale;
              const rp = r * scale;
              const ox1 = cx + Rp * Math.cos(t1);
              const oy1 = cy - Rp * Math.sin(t1);
              const ox2 = cx + Rp * Math.cos(t2);
              const oy2 = cy - Rp * Math.sin(t2);
              const ix2 = cx + rp * Math.cos(t2);
              const iy2 = cy - rp * Math.sin(t2);
              const ix1 = cx + rp * Math.cos(t1);
              const iy1 = cy - rp * Math.sin(t1);
              wedges.push(
                `M${ox1.toFixed(1)},${oy1.toFixed(1)} A${Rp.toFixed(1)},${Rp.toFixed(1)} 0 0,0 ${ox2.toFixed(1)},${oy2.toFixed(1)} L${ix2.toFixed(1)},${iy2.toFixed(1)} A${rp.toFixed(1)},${rp.toFixed(1)} 0 0,1 ${ix1.toFixed(1)},${iy1.toFixed(1)} Z`
              );
            }
          }

          const exactArea = isBetween ? Math.PI : 1.5 * Math.PI;
          const errVal = Math.abs(approxArea - exactArea);

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 264" className="w-full h-auto max-h-[264px]" aria-label="Polar Area Sectors Explorer">
                <defs>
                  <clipPath id="parea-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                <g clipPath="url(#parea-clip)">
                  {/* Axes */}
                  <line x1={pLeft} y1={cy} x2={pRight} y2={cy} stroke="#cbd5e1" strokeWidth="1.2" />
                  <line x1={cx} y1={pTop} x2={cx} y2={pBottom} stroke="#cbd5e1" strokeWidth="1.2" />

                  {/* Circular / Annular Sector Wedges */}
                  {wedges.map((dPath, idx) => (
                    <path
                      key={idx}
                      d={dPath}
                      fill="#009b5e"
                      fillOpacity="0.22"
                      stroke="#009b5e"
                      strokeWidth="0.9"
                    />
                  ))}

                  {/* Boundary rays for between-curves mode */}
                  {isBetween && (
                    <>
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + 140 * Math.cos(Math.PI / 3)}
                        y2={cy - 140 * Math.sin(Math.PI / 3)}
                        stroke="#db073d"
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                      />
                      <line
                        x1={cx}
                        y1={cy}
                        x2={cx + 140 * Math.cos(-Math.PI / 3)}
                        y2={cy - 140 * Math.sin(-Math.PI / 3)}
                        stroke="#db073d"
                        strokeWidth="1.2"
                        strokeDasharray="4 3"
                      />
                    </>
                  )}

                  {/* Curves */}
                  {isBetween ? (
                    <>
                      <path d={circPath} fill="none" stroke="#0085dd" strokeWidth="2.5" />
                      <path d={cardPath} fill="none" stroke="#db073d" strokeWidth="2.2" />
                    </>
                  ) : (
                    <path d={cardPath} fill="none" stroke="#0085dd" strokeWidth="2.6" />
                  )}

                  <circle cx={cx} cy={cy} r="3" fill="#160002" />
                </g>

                {/* Plot titles */}
                <text x="186" y="21" textAnchor="middle" className="fill-[#160002] text-[11.5px] font-extrabold">
                  {isBetween
                    ? "ផ្ទៃខាងក្នុង r = 3 cos θ និងខាងក្រៅ r = 1 + cos θ"
                    : "ចម្រៀកកាឌីអូអ៊ីត៖ r = 1 + cos θ  លើ [0, 2π]"}
                </text>
                <text x="186" y="37" textAnchor="middle" className="fill-[#475569] text-[10px] font-bold">
                  {isBetween
                    ? "មុំប្រសព្វ θ ∈ [−π/3, π/3] | បែងចែកជា n = " + n + " ចម្រៀក"
                    : "បែងចែកជា n = " + n + " ចម្រៀករង្វង់តូចៗ (Δθ = " + ((360 / n).toFixed(0)) + "°)"}
                </text>
                <text x="186" y="246" textAnchor="middle" className="fill-[#64748b] text-[10px] font-bold">
                  បង្កើន n ដើម្បីមើលផលបូកចម្រៀក ½ r² Δθ ខិតទៅរកអាំងតេក្រាលពិត!
                </text>

                {/* Right-side Readout Cards */}
                <rect x="352" y="30" width="236" height="68" rx="10" fill="#e7f7f0" stroke="#009b5e" strokeWidth="1.2" />
                <text x="470" y="49" textAnchor="middle" className="fill-[#006e42] text-[11px] font-extrabold">
                  ផលបូកចម្រៀកប្រហែល (n = {n})
                </text>
                <text x="470" y="70" textAnchor="middle" className="fill-[#160002] text-[13px] font-extrabold">
                  Aₙ = {approxArea.toFixed(4)}
                </text>
                <text x="470" y="88" textAnchor="middle" className="fill-[#006e42] text-[10px] font-bold">
                  លម្អៀង |Aₙ − A| = {errVal.toFixed(4)}
                </text>

                <rect x="352" y="108" width="236" height="66" rx="10" fill="#fff5f5" stroke="#fdbcbc" strokeWidth="1.2" />
                <text x="470" y="127" textAnchor="middle" className="fill-[#9c0329] text-[11px] font-extrabold">
                  ក្រឡាផ្ទៃពិតតាមអាំងតេក្រាល
                </text>
                <text x="470" y="148" textAnchor="middle" className="fill-[#160002] text-[12.5px] font-extrabold">
                  {isBetween ? "A = π ≈ 3.1416" : "A = 3π/2 ≈ 4.7124"}
                </text>
                <text x="470" y="165" textAnchor="middle" className="fill-[#64748b] text-[9.5px] font-bold">
                  {isBetween
                    ? "½ ∫₋π/₃^π/₃ [(3cos θ)² − (1+cos θ)²] dθ"
                    : "½ ∫₀²π (1 + cos θ)² dθ"}
                </text>

                <rect x="352" y="184" width="236" height="66" rx="10" fill="#e8f4fd" stroke="#0085dd" strokeWidth="1.2" />
                <text x="470" y="203" textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-extrabold">
                  រូបមន្តមាសចំណុច ៨.៣៖
                </text>
                <text x="470" y="222" textAnchor="middle" className="fill-[#004c82] text-[10.5px] font-bold">
                  A = ½ ∫ₐᵇ (r_ក្រៅ² − r_ក្នុង²) dθ
                </text>
                <text x="470" y="240" textAnchor="middle" className="fill-[#004c82] text-[10px] font-bold">
                  L = ∫ₐᵇ √(r² + (dr/dθ)²) dθ
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 46: Infinite Sequence Convergence Lab (ε-N & Monotonicity) */}
        {preset === "sequence-convergence-lab" && (() => {
          const pLeft = 40;
          const pRight = 386;
          const pTop = 44;
          const pBottom = 228;
          const maxN = 20;

          const seqs = {
            rational: {
              title: "aₙ = 2n / (n + 1)  →  L = 2",
              prop: "កើនដាច់ខាត (ម៉ូណូតូន) & ទ័លលើដោយ 2",
              converges: true,
              L: 2,
              yMin: -0.2,
              yMax: 2.7,
              fn: (n) => (2 * n) / (n + 1),
              calcN: (eps) => Math.max(0, Math.floor(2 / eps - 1)),
            },
            alternating: {
              title: "aₙ = 1 + (−1)ⁿ / n  →  L = 1",
              prop: "ឆ្លាស់សញ្ញាជុំវិញ L = 1 (មិនម៉ូណូតូន តែរួម!)",
              converges: true,
              L: 1,
              yMin: -0.3,
              yMax: 2.3,
              fn: (n) => 1 + (n % 2 === 0 ? 1 : -1) / n,
              calcN: (eps) => Math.max(0, Math.floor(1 / eps)),
            },
            geometric: {
              title: "aₙ = 2 · (0.75)ⁿ  →  L = 0",
              prop: "ស្វ៊ីតធរណីមាត្រ |r| = 0.75 < 1 (ចុះ & ទ័លក្រោមដោយ 0)",
              converges: true,
              L: 0,
              yMin: -0.7,
              yMax: 2.1,
              fn: (n) => 2 * Math.pow(0.75, n),
              calcN: (eps) => Math.max(0, Math.floor(Math.log(eps / 2) / Math.log(0.75))),
            },
            oscillating: {
              title: "aₙ = (−1)ⁿ  (រីក — យោល −1 និង +1)",
              prop: "ទ័លលើ និងក្រោម (|aₙ| ≤ 1) តែមិនរួម!",
              converges: false,
              L: 0,
              yMin: -1.5,
              yMax: 1.5,
              fn: (n) => (n % 2 === 0 ? 1 : -1),
              calcN: () => Infinity,
            },
          };

          const cfg = seqs[seqType] || seqs.rational;
          const eps = Math.max(0.15, Math.min(0.8, seqEps));
          const Nval = cfg.converges ? cfg.calcN(eps) : Infinity;

          const toSx = (n) => pLeft + ((n - 0.5) / maxN) * (pRight - pLeft);
          const toSy = (yv) => pBottom - ((yv - cfg.yMin) / (cfg.yMax - cfg.yMin)) * (pBottom - pTop);

          const bandTop = toSy(cfg.L + eps);
          const bandBot = toSy(cfg.L - eps);
          const yL = toSy(cfg.L);
          const yZero = toSy(0);

          const pts = [];
          for (let n = 1; n <= maxN; n++) {
            const val = cfg.fn(n);
            const inside = cfg.converges && n > Nval;
            pts.push({ n, val, sx: toSx(n), sy: toSy(val), inside });
          }

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 268" className="w-full h-auto max-h-[300px]" aria-label="Infinite Sequence Convergence Lab">
                <defs>
                  <clipPath id="seq-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                <g clipPath="url(#seq-clip)">
                  {/* ε-band */}
                  <rect
                    x={pLeft}
                    y={Math.min(bandTop, bandBot)}
                    width={pRight - pLeft}
                    height={Math.abs(bandBot - bandTop)}
                    fill={cfg.converges ? "#009b5e" : "#db073d"}
                    fillOpacity="0.14"
                  />
                  <line x1={pLeft} y1={bandTop} x2={pRight} y2={bandTop} stroke={cfg.converges ? "#009b5e" : "#db073d"} strokeWidth="1" strokeDasharray="3 3" />
                  <line x1={pLeft} y1={bandBot} x2={pRight} y2={bandBot} stroke={cfg.converges ? "#009b5e" : "#db073d"} strokeWidth="1" strokeDasharray="3 3" />

                  {/* y = 0 axis */}
                  {yZero >= pTop && yZero <= pBottom && (
                    <line x1={pLeft} y1={yZero} x2={pRight} y2={yZero} stroke="#cbd5e1" strokeWidth="1.2" />
                  )}

                  {/* Limit line y = L */}
                  {cfg.converges && (
                    <line x1={pLeft} y1={yL} x2={pRight} y2={yL} stroke="#0085dd" strokeWidth="1.8" strokeDasharray="5 3" />
                  )}

                  {/* Vertical threshold N(ε) */}
                  {cfg.converges && Nval >= 1 && Nval < maxN && (
                    <line
                      x1={toSx(Nval + 0.5)}
                      y1={pTop}
                      x2={toSx(Nval + 0.5)}
                      y2={pBottom}
                      stroke="#0085dd"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Sequence dots */}
                  {pts.map((pt) => (
                    <g key={pt.n}>
                      <line
                        x1={pt.sx}
                        y1={cfg.converges ? yL : yZero}
                        x2={pt.sx}
                        y2={pt.sy}
                        stroke={pt.inside ? "#009b5e" : "#db073d"}
                        strokeWidth="1"
                        opacity="0.35"
                      />
                      <circle
                        cx={pt.sx}
                        cy={pt.sy}
                        r="3.8"
                        fill={pt.inside ? "#009b5e" : "#db073d"}
                        stroke="#ffffff"
                        strokeWidth="1"
                      />
                    </g>
                  ))}
                </g>

                {/* Plot labels (Larger Readable Fonts) */}
                <text x="213" y="21" textAnchor="middle" className="fill-[#160002] text-[13px] font-extrabold">
                  {cfg.title}
                </text>
                <text x="213" y="37" textAnchor="middle" className="fill-[#475569] text-[11px] font-bold">
                  {cfg.prop}
                </text>
                <text x="213" y="250" textAnchor="middle" className="fill-[#64748b] text-[11px] font-bold">
                  n = 1 … 20   |   ε = {eps.toFixed(2)}
                </text>
                <text x="35" y={Math.max(pTop + 10, Math.min(pBottom - 4, yL + 4))} textAnchor="end" className="fill-[#0085dd] text-[11px] font-extrabold">
                  {cfg.converges ? `L=${cfg.L}` : "0"}
                </text>

                {/* Right-side 2 Clean Readout Cards (Reduced from 3 for clarity & larger fonts) */}
                <rect
                  x="398"
                  y="32"
                  width="192"
                  height="96"
                  rx="10"
                  fill={cfg.converges ? "#e7f7f0" : "#fff5f5"}
                  stroke={cfg.converges ? "#009b5e" : "#db073d"}
                  strokeWidth="1.2"
                />
                <text
                  x="494"
                  y="56"
                  textAnchor="middle"
                  className={`text-[13px] font-extrabold ${cfg.converges ? "fill-[#006e42]" : "fill-[#9c0329]"}`}
                >
                  {cfg.converges ? `✓ ស្វ៊ីតរួម → L = ${cfg.L}` : "✕ ស្វ៊ីតរីក (គ្មានលីមីត)"}
                </text>
                <text x="494" y="80" textAnchor="middle" className="fill-[#160002] text-[12.5px] font-extrabold">
                  {cfg.converges
                    ? `ε = ${eps.toFixed(2)} ⇒ N = ${Nval}`
                    : "គ្មាន N ណាទប់ជាប់ទេ!"}
                </text>
                <text x="494" y="102" textAnchor="middle" className="fill-[#334155] text-[11px] font-bold">
                  {cfg.converges
                    ? `n > ${Nval} ∈ (${(cfg.L - eps).toFixed(2)}, ${(cfg.L + eps).toFixed(2)})`
                    : "តួលោតរវាង −1 និង +1"}
                </text>
                <text x="494" y="119" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  {cfg.converges ? "MCT: ម៉ូណូតូន + ទ័ល ⇒ រួម" : "ទ័លតែមិនម៉ូណូតូន ⇒ អាចរីក"}
                </text>

                {/* Card 2: Sample values */}
                <rect x="398" y="138" width="192" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="494" y="160" textAnchor="middle" className="fill-[#1e293b] text-[12px] font-extrabold">
                  តម្លៃតួសំខាន់ៗ៖
                </text>
                <text x="494" y="184" textAnchor="middle" className="fill-[#334155] text-[12px] font-bold">
                  a₁ = {cfg.fn(1).toFixed(3)}  |  a₅ = {cfg.fn(5).toFixed(3)}
                </text>
                <text x="494" y="208" textAnchor="middle" className="fill-[#334155] text-[12px] font-bold">
                  a₁₀ = {cfg.fn(10).toFixed(3)}  |  a₂₀ = {cfg.fn(20).toFixed(3)}
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 47: Integral Test & p-Series Lab */}
        {preset === "integral-test-series-lab" && (() => {
          const pLeft = 38;
          const pRight = 386;
          const pTop = 44;
          const pBottom = 228;
          const N = Math.max(3, Math.min(12, seriesN));
          const p = seriesP;
          const isUpper = seriesBound === "upper";
          const xMax = N + 1.2;

          const toSx = (x) => pLeft + ((x - 0.6) / (xMax - 0.6)) * (pRight - pLeft);
          const toSy = (y) => pBottom - (y / 1.15) * (pBottom - pTop);

          const f = (x) => 1 / Math.pow(x, p);

          // Curve path x in [0.85, xMax]
          const curvePts = [];
          for (let i = 0; i <= 80; i++) {
            const x = 0.85 + (i / 80) * (xMax - 0.85);
            const y = Math.min(1.14, f(x));
            curvePts.push(`${i === 0 ? "M" : "L"}${toSx(x).toFixed(1)},${toSy(y).toFixed(1)}`);
          }
          const curveD = curvePts.join(" ");

          // Shaded integral area under f(x) from x=1 to x=N (lower) or N+1 (upper)
          const intEnd = isUpper ? N + 1 : N;
          const areaPts = [`M${toSx(1).toFixed(1)},${toSy(0).toFixed(1)}`];
          for (let i = 0; i <= 60; i++) {
            const x = 1 + (i / 60) * (intEnd - 1);
            areaPts.push(`L${toSx(x).toFixed(1)},${toSy(f(x)).toFixed(1)}`);
          }
          areaPts.push(`L${toSx(intEnd).toFixed(1)},${toSy(0).toFixed(1)} Z`);
          const areaD = areaPts.join(" ");

          // Partial sum S_N and tail sum (from n=2 to N)
          let sN = 0;
          for (let k = 1; k <= N; k++) sN += f(k);
          const tailSum = sN - 1;

          // Exact integral ∫_1^intEnd x^(-p) dx
          const integralVal =
            Math.abs(p - 1) < 1e-6
              ? Math.log(intEnd)
              : (Math.pow(intEnd, 1 - p) - 1) / (1 - p);

          const converges = p > 1;
          const remBound = converges ? Math.pow(N, 1 - p) / (p - 1) : Infinity;

          // Rectangles
          const rects = [];
          if (isUpper) {
            // Left-endpoint rectangles: base [k, k+1], height f(k) for k=1..N
            for (let k = 1; k <= N; k++) {
              const h = f(k);
              rects.push({
                k,
                x1: toSx(k),
                x2: toSx(k + 1),
                yTop: toSy(h),
                yBot: toSy(0),
              });
            }
          } else {
            // Right-endpoint rectangles: base [k-1, k], height f(k) for k=2..N
            for (let k = 2; k <= N; k++) {
              const h = f(k);
              rects.push({
                k,
                x1: toSx(k - 1),
                x2: toSx(k),
                yTop: toSy(h),
                yBot: toSy(0),
              });
            }
          }

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 268" className="w-full h-auto max-h-[300px]" aria-label="Integral Test and p-Series Lab">
                <defs>
                  <clipPath id="inttest-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                <g clipPath="url(#inttest-clip)">
                  {/* Shaded Integral Area */}
                  <path d={areaD} fill="#0085dd" fillOpacity="0.16" />

                  {/* Comparison Rectangles */}
                  {rects.map((r) => (
                    <rect
                      key={r.k}
                      x={r.x1}
                      y={r.yTop}
                      width={Math.max(1, r.x2 - r.x1)}
                      height={Math.max(0, r.yBot - r.yTop)}
                      fill={isUpper ? "#db073d" : "#009b5e"}
                      fillOpacity="0.18"
                      stroke={isUpper ? "#db073d" : "#009b5e"}
                      strokeWidth="1.2"
                    />
                  ))}

                  {/* Curve f(x) = 1/x^p */}
                  <path d={curveD} fill="none" stroke="#0085dd" strokeWidth="2.4" />

                  {/* x-axis */}
                  <line x1={pLeft} y1={toSy(0)} x2={pRight} y2={toSy(0)} stroke="#94a3b8" strokeWidth="1.1" />
                </g>

                {/* x ticks 1..N */}
                {Array.from({ length: N + 1 }, (_, i) => i + 1).map((tick) => (
                  <text key={tick} x={toSx(tick)} y={pBottom + 15} textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                    {tick}
                  </text>
                ))}
                <text x="32" y={toSy(1) + 4} textAnchor="end" className="fill-[#64748b] text-[10.5px] font-bold">1</text>
                <text x="32" y={toSy(0.5) + 4} textAnchor="end" className="fill-[#64748b] text-[10.5px] font-bold">0.5</text>

                {/* Header */}
                <text x="212" y="21" textAnchor="middle" className="fill-[#160002] text-[13px] font-extrabold">
                  {`ស៊េរី p = ${p} : ∑ 1/n^${p}  ធៀបនឹង  ∫ 1/x^${p} dx`}
                </text>
                <text x="212" y="37" textAnchor="middle" className="fill-[#475569] text-[11px] font-bold">
                  {isUpper
                    ? `ចតុកោណកែងលើ៖ S_${N} ≥ ∫₁^${N + 1} f(x) dx`
                    : `ចតុកោណកែងក្រោម៖ S_${N} − 1 ≤ ∫₁^${N} f(x) dx`}
                </text>
                <text x="212" y="256" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  N = {N}  |  x = 1 … {N + 1}
                </text>

                {/* Right-side 2 Clean Cards (Reduced from 3 with larger fonts) */}
                <rect
                  x="398"
                  y="32"
                  width="192"
                  height="96"
                  rx="10"
                  fill={converges ? "#e7f7f0" : "#fff5f5"}
                  stroke={converges ? "#009b5e" : "#db073d"}
                  strokeWidth="1.2"
                />
                <text
                  x="494"
                  y="56"
                  textAnchor="middle"
                  className={`text-[13px] font-extrabold ${converges ? "fill-[#006e42]" : "fill-[#9c0329]"}`}
                >
                  {converges ? `✓ ស៊េរីរួម (p = ${p} > 1)` : `✕ ស៊េរីរីក (p = ${p} ≤ 1)`}
                </text>
                <text x="494" y="80" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  {converges ? "∫₁^∞ 1/x² dx = 1 ⇒ រួម!" : p === 1 ? "ស៊េរីអាម៉ូនិក ⇒ រីក!" : "∫₁^∞ 1/√x dx = ∞ ⇒ រីក!"}
                </text>
                <text x="494" y="102" textAnchor="middle" className="fill-[#334155] text-[11px] font-bold">
                  {converges ? "ផលបូក S = π²/6 ≈ 1.6449" : "ទោះ lim 1/nᵖ = 0 ក៏រីក!"}
                </text>
                <text x="494" y="119" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  វិធាន៖ ∑ 1/nᵖ រួម ⇔ p &gt; 1
                </text>

                {/* Card 2: Live Sum vs Integral */}
                <rect x="398" y="138" width="192" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="494" y="160" textAnchor="middle" className="fill-[#1e293b] text-[12px] font-extrabold">
                  ប្រៀបធៀបដល់ N = {N}៖
                </text>
                <text x="494" y="184" textAnchor="middle" className="fill-[#006e42] text-[12px] font-bold">
                  S_{N} = {sN.toFixed(4)}
                </text>
                <text x="494" y="205" textAnchor="middle" className="fill-[#005c9e] text-[11.5px] font-bold">
                  {isUpper
                    ? `∫₁^${N + 1} = ${integralVal.toFixed(4)} (≤ S_${N})`
                    : `S_${N}−1 = ${tailSum.toFixed(4)} ≤ ∫ = ${integralVal.toFixed(4)}`}
                </text>
                <text x="494" y="223" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  {converges
                    ? `សំណល់ R_${N} ≤ ${remBound.toFixed(4)}`
                    : "ផលបូកកើនគ្មានព្រំដែន"}
                </text>
              </svg>
            </div>
          );
        })()}

        {/* Preset 48: Alternating Series & Leibniz Error Bound Lab */}
        {preset === "alternating-series-lab" && (() => {
          const pLeft = 40;
          const pRight = 386;
          const pTop = 44;
          const pBottom = 228;
          const maxN = 14;
          const N = Math.max(1, Math.min(maxN, altN));

          const cfgs = {
            harmonic: {
              title: "ស៊េរីអាម៉ូនិកឆ្លាស់៖ ∑ (−1)ⁿ⁻¹ / n → ln 2",
              sub: "bₙ = 1/n ↓ 0 តែ ∑ 1/n រីក ⇒ រួមមានលក្ខខណ្ឌ",
              isAbs: false,
              S: Math.LN2,
              sLabel: "ln 2 ≈ 0.6931",
              b: (n) => 1 / n,
            },
            leibniz: {
              title: "ស៊េរី Leibniz៖ ∑ (−1)ⁿ⁻¹ / (2n−1) → π/4",
              sub: "bₙ = 1/(2n−1) ↓ 0 តែ ∑ 1/(2n−1) រីក ⇒ រួមមានលក្ខខណ្ឌ",
              isAbs: false,
              S: Math.PI / 4,
              sLabel: "π/4 ≈ 0.7854",
              b: (n) => 1 / (2 * n - 1),
            },
            abs: {
              title: "ស៊េរីឆ្លាស់ p = 2៖ ∑ (−1)ⁿ⁻¹ / n² → π²/12",
              sub: "∑ |aₙ| = ∑ 1/n² រួម (p = 2 > 1) ⇒ រួមដាច់ខាត!",
              isAbs: true,
              S: (Math.PI * Math.PI) / 12,
              sLabel: "π²/12 ≈ 0.8225",
              b: (n) => 1 / (n * n),
            },
          };

          const cfg = cfgs[altType] || cfgs.harmonic;
          const yMin = 0.4;
          const yMax = 1.08;
          const toSx = (n) => pLeft + ((n - 0.5) / maxN) * (pRight - pLeft);
          const toSy = (y) => pBottom - ((y - yMin) / (yMax - yMin)) * (pBottom - pTop);

          const partials = [];
          let acc = 0;
          for (let n = 1; n <= N; n++) {
            acc += (n % 2 === 1 ? 1 : -1) * cfg.b(n);
            partials.push({ n, s: acc, sx: toSx(n), sy: toSy(acc) });
          }

          const sN = partials[partials.length - 1].s;
          const bNext = cfg.b(N + 1);
          const actualErr = Math.abs(cfg.S - sN);
          const bandTop = toSy(Math.min(yMax, sN + bNext));
          const bandBot = toSy(Math.max(yMin, sN - bNext));
          const yS = toSy(cfg.S);
          const polyD = partials.map((pt, i) => `${i === 0 ? "M" : "L"}${pt.sx.toFixed(1)},${pt.sy.toFixed(1)}`).join(" ");

          return (
            <div className="w-full flex items-center justify-center py-0.5">
              <svg viewBox="0 0 600 268" className="w-full h-auto max-h-[300px]" aria-label="Alternating Series Lab">
                <defs>
                  <clipPath id="alt-clip">
                    <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} />
                  </clipPath>
                </defs>

                <rect x={pLeft} y={pTop} width={pRight - pLeft} height={pBottom - pTop} rx="8" fill="#ffffff" stroke="#e2e8f0" strokeWidth="1.2" />

                <g clipPath="url(#alt-clip)">
                  {/* Leibniz Error Band [S_N - b_{N+1}, S_N + b_{N+1}] */}
                  <rect
                    x={pLeft}
                    y={Math.min(bandTop, bandBot)}
                    width={pRight - pLeft}
                    height={Math.abs(bandBot - bandTop)}
                    fill="#009b5e"
                    fillOpacity="0.14"
                  />
                  {/* True limit S line */}
                  <line x1={pLeft} y1={yS} x2={pRight} y2={yS} stroke="#0085dd" strokeWidth="2" strokeDasharray="5 3" />
                  {/* Zig-zag partial sums */}
                  <path d={polyD} fill="none" stroke="#db073d" strokeWidth="1.8" opacity="0.75" />
                  {partials.map((pt) => (
                    <circle
                      key={pt.n}
                      cx={pt.sx}
                      cy={pt.sy}
                      r={pt.n === N ? "5" : "3.6"}
                      fill={pt.n === N ? "#009b5e" : "#db073d"}
                      stroke="#ffffff"
                      strokeWidth="1.1"
                    />
                  ))}
                </g>

                <text x="34" y={yS + 4} textAnchor="end" className="fill-[#0085dd] text-[10.5px] font-extrabold">
                  S
                </text>
                <text x="213" y="21" textAnchor="middle" className="fill-[#160002] text-[13px] font-extrabold">
                  {cfg.title}
                </text>
                <text x="213" y="37" textAnchor="middle" className="fill-[#475569] text-[11px] font-bold">
                  {cfg.sub}
                </text>
                <text x="213" y="250" textAnchor="middle" className="fill-[#64748b] text-[11px] font-bold">
                  ចំនួនតួ N = {N}  |  S_N យោលសងខាង S ហើយរួមចូលគ្នា
                </text>

                {/* Right Card 1: Convergence Type */}
                <rect
                  x="398"
                  y="32"
                  width="192"
                  height="96"
                  rx="10"
                  fill={cfg.isAbs ? "#e7f7f0" : "#e8f4fd"}
                  stroke={cfg.isAbs ? "#009b5e" : "#0085dd"}
                  strokeWidth="1.2"
                />
                <text
                  x="494"
                  y="56"
                  textAnchor="middle"
                  className={`text-[13px] font-extrabold ${cfg.isAbs ? "fill-[#006e42]" : "fill-[#005c9e]"}`}
                >
                  {cfg.isAbs ? "✓ រួមដាច់ខាត" : "✓ រួមមានលក្ខខណ្ឌ"}
                </text>
                <text x="494" y="80" textAnchor="middle" className="fill-[#160002] text-[12px] font-extrabold">
                  {cfg.sLabel}
                </text>
                <text x="494" y="102" textAnchor="middle" className="fill-[#334155] text-[11px] font-bold">
                  {cfg.isAbs ? "∑ |aₙ| រួម ⇒ ស៊េរីរួមដាច់ខាត" : "ស៊េរីឆ្លាស់រួម តែ ∑ |aₙ| រីក"}
                </text>
                <text x="494" y="119" textAnchor="middle" className="fill-[#64748b] text-[10.5px] font-bold">
                  bₙ₊₁ ≤ bₙ និង lim bₙ = 0
                </text>

                {/* Right Card 2: Leibniz Error Estimate */}
                <rect x="398" y="138" width="192" height="96" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
                <text x="494" y="160" textAnchor="middle" className="fill-[#1e293b] text-[12px] font-extrabold">
                  លម្អៀង Leibniz (N = {N})៖
                </text>
                <text x="494" y="184" textAnchor="middle" className="fill-[#006e42] text-[12px] font-bold">
                  S_{N} = {sN.toFixed(4)}
                </text>
                <text x="494" y="205" textAnchor="middle" className="fill-[#db073d] text-[11.5px] font-bold">
                  |S − S_{N}| = {actualErr.toFixed(4)}
                </text>
                <text x="494" y="223" textAnchor="middle" className="fill-[#005c9e] text-[11px] font-bold">
                  ≤ តួបន្ទាប់ b_{N + 1} = {bNext.toFixed(4)}
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "exp-base-tangent" && (() => {
          const a = Math.max(0.25, Math.min(4.5, expBase));
          const m = Math.log(a);
          return (
            <Mafs height={height} viewBox={{ x: [-3.2, 3.6], y: [-1.2, 6.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => Math.exp(x)} color="#0085dd" weight={2} style="dashed" />
              <Plot.OfX y={(x) => Math.pow(a, x)} color="#db073d" weight={3} />
              <Plot.OfX y={(x) => 1 + m * x} color="#009b5e" weight={2.5} />
              <Point x={0} y={1} color="#db073d" />
              <Point x={1} y={1 + m} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "exp-growth-decay" && (() => {
          const y0 = 2;
          const k = decayK;
          const tHalf = k < -0.04 ? Math.log(2) / Math.abs(k) : null;
          const tDouble = k > 0.04 ? Math.log(2) / k : null;
          return (
            <Mafs height={height} viewBox={{ x: [-0.6, 6.2], y: [-0.6, 6.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(t) => (t >= 0 ? y0 * Math.exp(k * t) : NaN)} color="#db073d" weight={3} />
              <Point x={0} y={y0} color="#0085dd" />
              {tHalf && tHalf <= 6 && (
                <>
                  <Line.Segment point1={[tHalf, 0]} point2={[tHalf, 1]} color="#009b5e" style="dashed" weight={2} />
                  <Line.Segment point1={[0, 1]} point2={[tHalf, 1]} color="#009b5e" style="dashed" weight={2} />
                  <Point x={tHalf} y={1} color="#009b5e" />
                </>
              )}
              {tDouble && tDouble <= 6 && (
                <>
                  <Line.Segment point1={[tDouble, 0]} point2={[tDouble, 4]} color="#009b5e" style="dashed" weight={2} />
                  <Line.Segment point1={[0, 4]} point2={[tDouble, 4]} color="#009b5e" style="dashed" weight={2} />
                  <Point x={tDouble} y={4} color="#009b5e" />
                </>
              )}
            </Mafs>
          );
        })()}

        {preset === "hyperbolic-functions" && (() => {
          const x0 = hypX;
          const c0 = Math.cosh(x0);
          const s0 = Math.sinh(x0);
          const t0 = Math.tanh(x0);
          return (
            <Mafs height={height} viewBox={{ x: [-3.2, 3.2], y: [-3.5, 4.5] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={() => 1} color="#009b5e" weight={1.3} style="dashed" />
              <Plot.OfX y={() => -1} color="#009b5e" weight={1.3} style="dashed" />
              <Plot.OfX y={(x) => Math.cosh(x)} color="#db073d" weight={3} />
              <Plot.OfX y={(x) => Math.sinh(x)} color="#0085dd" weight={2.6} />
              <Plot.OfX y={(x) => Math.tanh(x)} color="#009b5e" weight={2.4} />
              <Plot.OfX y={(x) => c0 + s0 * (x - x0)} color="#b95a00" weight={1.8} style="dashed" />
              <Point x={x0} y={c0} color="#db073d" />
              <Point x={x0} y={s0} color="#0085dd" />
              <Point x={x0} y={t0} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "newtons-method" && (() => {
          const x1 = Math.max(0.5, Math.min(3.0, newtonX1));
          const f = (x) => x * x - 2;
          const df = (x) => 2 * x;
          const y1 = f(x1);
          const x2 = x1 - y1 / df(x1);
          const y2 = f(x2);
          const x3 = x2 - y2 / df(x2);
          return (
            <Mafs height={height} viewBox={{ x: [-0.2, 3.4], y: [-2.4, 6.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={f} color="#0085dd" weight={3} />
              {/* Step 1: vertical to (x1, y1) and tangent to (x2, 0) */}
              <Line.Segment point1={[x1, 0]} point2={[x1, y1]} color="#db073d" style="dashed" weight={1.6} />
              <Line.Segment point1={[x1, y1]} point2={[x2, 0]} color="#db073d" weight={2.4} />
              <Point x={x1} y={0} color="#db073d" />
              <Point x={x1} y={y1} color="#db073d" />
              {/* Step 2: vertical to (x2, y2) and tangent to (x3, 0) */}
              <Line.Segment point1={[x2, 0]} point2={[x2, y2]} color="#009b5e" style="dashed" weight={1.6} />
              <Line.Segment point1={[x2, y2]} point2={[x3, 0]} color="#009b5e" weight={2.4} />
              <Point x={x2} y={0} color="#009b5e" />
              <Point x={x2} y={y2} color="#009b5e" />
              {/* Root √2 */}
              <Point x={Math.SQRT2} y={0} color="#160002" />
            </Mafs>
          );
        })()}

        {preset === "newton-failure-cases" && (() => {
          if (newtonFailMode === "horizontal") {
            const f = (x) => x * x * x - 3 * x + 1;
            return (
              <Mafs height={height} viewBox={{ x: [-2.6, 2.8], y: [-2.8, 3.6] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Plot.OfX y={f} color="#0085dd" weight={3} />
                <Plot.OfX y={() => -1} color="#db073d" weight={2.5} style="dashed" />
                <Line.Segment point1={[1, 0]} point2={[1, -1]} color="#009b5e" style="dashed" weight={1.6} />
                <Point x={1} y={0} color="#009b5e" />
                <Point x={1} y={-1} color="#db073d" />
              </Mafs>
            );
          }
          if (newtonFailMode === "cycle") {
            const f = (x) => x * x * x - 2 * x + 2;
            return (
              <Mafs height={height} viewBox={{ x: [-2.4, 2.4], y: [-1.8, 4.2] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Plot.OfX y={f} color="#0085dd" weight={3} />
                {/* From x1=0 -> (0,2) tangent y=-2x+2 -> x2=1 */}
                <Line.Segment point1={[0, 2]} point2={[1, 0]} color="#db073d" weight={2.4} />
                {/* From x2=1 -> (1,1) tangent y=x -> x3=0 */}
                <Line.Segment point1={[1, 0]} point2={[1, 1]} color="#009b5e" style="dashed" weight={1.6} />
                <Line.Segment point1={[1, 1]} point2={[0, 0]} color="#009b5e" weight={2.4} />
                <Point x={0} y={2} color="#db073d" />
                <Point x={1} y={0} color="#db073d" />
                <Point x={1} y={1} color="#009b5e" />
                <Point x={0} y={0} color="#009b5e" />
              </Mafs>
            );
          }
          // diverge: f(x) = cbrt(x), x1 = 0.5 -> x2 = -1 -> x3 = 2
          const f = (x) => Math.cbrt(x);
          return (
            <Mafs height={height} viewBox={{ x: [-2.6, 2.8], y: [-1.8, 1.8] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={f} color="#0085dd" weight={3} />
              <Line.Segment point1={[0.5, 0]} point2={[0.5, f(0.5)]} color="#db073d" style="dashed" weight={1.5} />
              <Line.Segment point1={[0.5, f(0.5)]} point2={[-1, 0]} color="#db073d" weight={2.4} />
              <Line.Segment point1={[-1, 0]} point2={[-1, -1]} color="#009b5e" style="dashed" weight={1.5} />
              <Line.Segment point1={[-1, -1]} point2={[2, 0]} color="#009b5e" weight={2.4} />
              <Point x={0.5} y={f(0.5)} color="#db073d" />
              <Point x={-1} y={0} color="#db073d" />
              <Point x={-1} y={-1} color="#009b5e" />
              <Point x={2} y={0} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "work-spring-pump" && (() => {
          if (workMode === "spring") {
            const b = Math.max(0.2, Math.min(2.5, workParam));
            const k = 2; // scaled k = 2 (represents 20 N/m)
            const fb = k * b;
            return (
              <Mafs height={height} viewBox={{ x: [-0.3, 3.0], y: [-0.5, 5.6] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Polygon
                  points={[[0, 0], [b, 0], [b, fb]]}
                  color="#0085dd"
                  fillOpacity={0.22}
                  strokeOpacity={0.6}
                />
                <Plot.OfX y={(x) => (x >= 0 ? k * x : NaN)} color="#db073d" weight={3} />
                <Line.Segment point1={[b, 0]} point2={[b, fb]} color="#009b5e" style="dashed" weight={2} />
                <Point x={b} y={0} color="#009b5e" />
                <Point x={b} y={fb} color="#db073d" />
              </Mafs>
            );
          }
          // pump mode: SVG cross-section of cylindrical tank H=5m, slice at depth y
          const depth = Math.max(0.5, Math.min(4.5, workParam * 2));
          const sy = 44 + (depth / 5) * 165;
          return (
            <div className="w-full flex items-center justify-center py-1">
              <svg viewBox="0 0 560 240" className="w-full h-auto max-h-[270px]" aria-label="Pumping Water Work Diagram">
                {/* Tank outline */}
                <rect x="130" y="44" width="160" height="165" fill="#e0f2fe" fillOpacity="0.45" stroke="#0085dd" strokeWidth="2.5" rx="4" />
                {/* Water surface */}
                <line x1="130" y1="44" x2="290" y2="44" stroke="#0085dd" strokeWidth="3" />
                <text x="210" y="34" textAnchor="middle" className="fill-[#005c9e] text-[12px] font-bold">មាត់អាង (y = 0)</text>
                {/* Thin slice at depth */}
                <rect x="132" y={sy - 7} width="156" height="14" fill="#db073d" fillOpacity="0.35" stroke="#db073d" strokeWidth="2" />
                {/* Depth arrow */}
                <line x1="102" y1="44" x2="102" y2={sy} stroke="#009b5e" strokeWidth="2.2" strokeDasharray="4 3" />
                <circle cx="102" cy="44" r="3.5" fill="#009b5e" />
                <circle cx="102" cy={sy} r="3.5" fill="#009b5e" />
                <text x="64" y={(44 + sy) / 2 + 4} textAnchor="middle" className="fill-[#006e42] text-[12px] font-extrabold">
                  y = {depth.toFixed(1)} m
                </text>
                {/* Right info box */}
                <rect x="322" y="48" width="218" height="152" rx="12" fill="#fffafa" stroke="#fdbcbc" strokeWidth="1.5" />
                <text x="431" y="74" textAnchor="middle" className="fill-[#7e021f] text-[12.5px] font-extrabold">
                  ស្រទាប់ទឹកស្តើងកម្រាស់ dy
                </text>
                <text x="431" y="100" textAnchor="middle" className="fill-[#160002] text-[11.5px] font-bold">
                  មាឌស្រទាប់៖ dV = πR² dy
                </text>
                <text x="431" y="124" textAnchor="middle" className="fill-[#005c9e] text-[11.5px] font-bold">
                  ទម្ងន់ស្រទាប់៖ dF = ρg·dV
                </text>
                <text x="431" y="148" textAnchor="middle" className="fill-[#006e42] text-[11.5px] font-bold">
                  កម្ពស់លើកដល់មាត់អាង៖ y = {depth.toFixed(1)} m
                </text>
                <text x="431" y="176" textAnchor="middle" className="fill-[#db073d] text-[12px] font-extrabold">
                  dW = ρgπR² · y dy
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "hydrostatic-centroid" && (() => {
          if (physMode === "centroid") {
            const R = Math.max(1.0, Math.min(3.0, physParam));
            const yBar = (4 * R) / (3 * Math.PI);
            const pts = [];
            for (let i = 0; i <= 40; i++) {
              const th = (Math.PI * i) / 40;
              pts.push([R * Math.cos(th), R * Math.sin(th)]);
            }
            return (
              <Mafs height={height} viewBox={{ x: [-3.4, 3.4], y: [-0.6, 3.6] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Polygon points={pts} color="#0085dd" fillOpacity={0.2} strokeOpacity={0.85} />
                <Line.Segment point1={[0, 0]} point2={[0, R]} color="#009b5e" style="dashed" weight={2} />
                <Point x={0} y={yBar} color="#db073d" />
              </Mafs>
            );
          }
          // hydrostatic mode: vertical rectangular gate submerged in water
          const d = Math.max(0.5, Math.min(3.0, physParam));
          const stripY = 48 + (d / 3.5) * 155;
          return (
            <div className="w-full flex items-center justify-center py-1">
              <svg viewBox="0 0 560 240" className="w-full h-auto max-h-[270px]" aria-label="Hydrostatic Pressure Diagram">
                {/* Water surface */}
                <line x1="60" y1="48" x2="290" y2="48" stroke="#0085dd" strokeWidth="3" />
                <text x="175" y="36" textAnchor="middle" className="fill-[#005c9e] text-[12px] font-bold">ផ្ទៃទឹក (x = 0)</text>
                {/* Submerged gate */}
                <rect x="115" y="75" width="120" height="130" fill="#e0f2fe" fillOpacity="0.6" stroke="#0085dd" strokeWidth="2.5" rx="3" />
                {/* Horizontal strip at depth d */}
                <rect x="117" y={stripY - 6} width="116" height="12" fill="#db073d" fillOpacity="0.38" stroke="#db073d" strokeWidth="2" />
                <line x1="88" y1="48" x2="88" y2={stripY} stroke="#009b5e" strokeWidth="2.2" strokeDasharray="4 3" />
                <circle cx="88" cy="48" r="3.5" fill="#009b5e" />
                <circle cx="88" cy={stripY} r="3.5" fill="#009b5e" />
                <text x="52" y={(48 + stripY) / 2 + 4} textAnchor="middle" className="fill-[#006e42] text-[12px] font-extrabold">
                  x = {d.toFixed(1)} m
                </text>
                {/* Right info card */}
                <rect x="316" y="48" width="224" height="156" rx="12" fill="#fffafa" stroke="#fdbcbc" strokeWidth="1.5" />
                <text x="428" y="74" textAnchor="middle" className="fill-[#7e021f] text-[12.5px] font-extrabold">
                  សម្ពាធជលស្តាទិចត្រង់ជម្រៅ x
                </text>
                <text x="428" y="102" textAnchor="middle" className="fill-[#005c9e] text-[12px] font-bold">
                  P(x) = ρgx ≈ {(9.8 * d).toFixed(1)} kPa
                </text>
                <text x="428" y="130" textAnchor="middle" className="fill-[#160002] text-[11.5px] font-bold">
                  ផ្ទៃបន្ទះដេក៖ dA = w(x) dx
                </text>
                <text x="428" y="158" textAnchor="middle" className="fill-[#db073d] text-[12px] font-extrabold">
                  dF = P(x)·dA = ρg·x·w(x) dx
                </text>
                <text x="428" y="186" textAnchor="middle" className="fill-[#006e42] text-[11px] font-bold">
                  កាន់តែជ្រៅ ⇒ សម្ពាធកាន់តែធំតាមលីនេអ៊ែរ!
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "conic-sections-lab" && (() => {
          if (conicMode === "parabola") {
            const p = Math.max(0.5, Math.min(2.0, conicParam));
            return (
              <Mafs height={height} viewBox={{ x: [-4.5, 4.5], y: [-2.8, 5.2] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Plot.OfX y={(x) => (x * x) / (4 * p)} color="#db073d" weight={3} />
                <Plot.OfX y={() => -p} color="#009b5e" weight={2} style="dashed" />
                <Line.Segment point1={[-2 * p, p]} point2={[2 * p, p]} color="#b95a00" style="dashed" weight={1.8} />
                <Point x={0} y={p} color="#0085dd" />
                <Point x={0} y={0} color="#160002" />
              </Mafs>
            );
          }
          if (conicMode === "ellipse") {
            const a = 3;
            const b = Math.max(1.0, Math.min(2.8, conicParam));
            const c = Math.sqrt(Math.max(0, a * a - b * b));
            return (
              <Mafs height={height} viewBox={{ x: [-4.2, 4.2], y: [-3.6, 3.6] }} zoom={isInModal} pan={isInModal}>
                <Coordinates.Cartesian subdivisions={1} />
                <Plot.Parametric
                  t={[0, 2 * Math.PI]}
                  xy={(t) => [a * Math.cos(t), b * Math.sin(t)]}
                  color="#db073d"
                  weight={3}
                />
                <Point x={-c} y={0} color="#0085dd" />
                <Point x={c} y={0} color="#0085dd" />
                <Point x={-a} y={0} color="#009b5e" />
                <Point x={a} y={0} color="#009b5e" />
                <Point x={0} y={b} color="#009b5e" />
                <Point x={0} y={-b} color="#009b5e" />
              </Mafs>
            );
          }
          const a = 1.5;
          const b = Math.max(0.8, Math.min(2.5, conicParam));
          const c = Math.sqrt(a * a + b * b);
          return (
            <Mafs height={height} viewBox={{ x: [-5.2, 5.2], y: [-4.2, 4.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => (b / a) * x} color="#009b5e" weight={1.8} style="dashed" />
              <Plot.OfX y={(x) => -(b / a) * x} color="#009b5e" weight={1.8} style="dashed" />
              <Plot.Parametric
                t={[-1.7, 1.7]}
                xy={(t) => [a * Math.cosh(t), b * Math.sinh(t)]}
                color="#db073d"
                weight={3}
              />
              <Plot.Parametric
                t={[-1.7, 1.7]}
                xy={(t) => [-a * Math.cosh(t), b * Math.sinh(t)]}
                color="#db073d"
                weight={3}
              />
              <Point x={-c} y={0} color="#0085dd" />
              <Point x={c} y={0} color="#0085dd" />
              <Point x={-a} y={0} color="#160002" />
              <Point x={a} y={0} color="#160002" />
            </Mafs>
          );
        })()}

        {preset === "polar-conics-eccentricity" && (() => {
          const e = Math.max(0.2, Math.min(2.0, polarConicE));
          const d = 2.0;
          const isParabola = Math.abs(e - 1) <= 0.02;
          const ee = isParabola ? 1.0 : e;
          const thetaP = Math.PI / 3;
          const rP = (ee * d) / (1 + ee * Math.cos(thetaP));
          const px = rP * Math.cos(thetaP);
          const py = rP * Math.sin(thetaP);

          let th0 = 0;
          const eps = 0.12;
          if (ee > 1.02) {
            th0 = Math.acos(-1 / ee);
          }

          return (
            <Mafs height={height} viewBox={{ x: [-5.5, 4.5], y: [-4.2, 4.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Line.Segment point1={[d, -5]} point2={[d, 5]} color="#009b5e" style="dashed" weight={2} />
              {ee < 0.98 && (
                <Plot.Parametric
                  t={[0, 2 * Math.PI]}
                  xy={(t) => {
                    const r = (ee * d) / (1 + ee * Math.cos(t));
                    return [r * Math.cos(t), r * Math.sin(t)];
                  }}
                  color="#db073d"
                  weight={3}
                />
              )}
              {isParabola && (
                <Plot.Parametric
                  t={[-Math.PI + 0.35, Math.PI - 0.35]}
                  xy={(t) => {
                    const r = d / (1 + Math.cos(t));
                    return [r * Math.cos(t), r * Math.sin(t)];
                  }}
                  color="#db073d"
                  weight={3}
                />
              )}
              {ee > 1.02 && (
                <>
                  <Plot.Parametric
                    t={[-th0 + eps, th0 - eps]}
                    xy={(t) => {
                      const r = (ee * d) / (1 + ee * Math.cos(t));
                      return [r * Math.cos(t), r * Math.sin(t)];
                    }}
                    color="#db073d"
                    weight={3}
                  />
                  <Plot.Parametric
                    t={[th0 + eps, 2 * Math.PI - th0 - eps]}
                    xy={(t) => {
                      const r = (ee * d) / (1 + ee * Math.cos(t));
                      return [r * Math.cos(t), r * Math.sin(t)];
                    }}
                    color="#db073d"
                    weight={3}
                  />
                </>
              )}
              <Line.Segment point1={[0, 0]} point2={[px, py]} color="#0085dd" style="dashed" weight={2} />
              <Line.Segment point1={[px, py]} point2={[d, py]} color="#009b5e" style="dashed" weight={2} />
              <Point x={0} y={0} color="#0085dd" />
              <Point x={px} y={py} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "power-series-convergence-lab" && (() => {
          const N = Math.max(1, Math.min(12, psDegree));
          const evalGeomSum = (x) => {
            let s = 0;
            let p = 1;
            for (let k = 0; k <= N; k++) {
              s += p;
              p *= x;
            }
            return s;
          };
          const evalArctanSum = (x) => {
            let s = 0;
            for (let k = 0; k <= N; k++) {
              const sign = k % 2 === 0 ? 1 : -1;
              s += (sign * Math.pow(x, 2 * k + 1)) / (2 * k + 1);
            }
            return s;
          };

          return (
            <Mafs height={height} viewBox={{ x: [-1.8, 1.8], y: [-3.2, 4.2] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Line.Segment point1={[-1, -4]} point2={[-1, 5]} color="#009b5e" style="dashed" weight={1.8} />
              <Line.Segment point1={[1, -4]} point2={[1, 5]} color="#009b5e" style="dashed" weight={1.8} />
              {psMode === "geom" ? (
                <>
                  <Plot.OfX y={(x) => (x < 0.96 ? 1 / (1 - x) : NaN)} color="#0085dd" weight={2.5} style="dashed" />
                  <Plot.OfX y={(x) => (x > 1.04 ? 1 / (1 - x) : NaN)} color="#0085dd" weight={2.5} style="dashed" />
                  <Plot.OfX y={evalGeomSum} color="#db073d" weight={3} />
                </>
              ) : (
                <>
                  <Plot.OfX y={(x) => Math.atan(x)} color="#0085dd" weight={2.5} style="dashed" />
                  <Plot.OfX y={evalArctanSum} color="#db073d" weight={3} />
                </>
              )}
            </Mafs>
          );
        })()}

        {preset === "power-series-interval-diagram" && (() => {
          const cases = {
            open: {
              formula: "∑ xⁿ  (n = 0..∞)",
              interval: "(-1, 1)",
              leftConv: false,
              rightConv: false,
              leftNote: "x = -1: ∑(-1)ⁿ រីក",
              rightNote: "x = 1: ∑1 រីក",
            },
            "left-closed": {
              formula: "∑ xⁿ / n  (n = 1..∞)",
              interval: "[-1, 1)",
              leftConv: true,
              rightConv: false,
              leftNote: "x = -1: ស៊េរីអាម៉ូនិកឆ្លាស់សញ្ញា (រួម)",
              rightNote: "x = 1: ស៊េរីអាម៉ូនិក ∑1/n (រីក)",
            },
            "right-closed": {
              formula: "∑ (-1)ⁿ xⁿ / n  (n = 1..∞)",
              interval: "(-1, 1]",
              leftConv: false,
              rightConv: true,
              leftNote: "x = -1: ស៊េរីអាម៉ូនិក ∑1/n (រីក)",
              rightNote: "x = 1: ស៊េរីអាម៉ូនិកឆ្លាស់សញ្ញា (រួម)",
            },
            closed: {
              formula: "∑ xⁿ / n²  (n = 1..∞)",
              interval: "[-1, 1]",
              leftConv: true,
              rightConv: true,
              leftNote: "x = -1: រួមដាច់ខាត (p = 2 > 1)",
              rightNote: "x = 1: ស៊េរី p (p = 2 > 1 រួម)",
            },
          };
          const info = cases[psIntervalCase] || cases["left-closed"];
          const xLeft = 175;
          const xCenter = 290;
          const xRight = 405;
          const yAxis = 88;
          return (
            <div className="w-full flex items-center justify-center py-1">
              <svg viewBox="0 0 580 220" className="w-full h-auto max-h-[250px]" aria-label="Power Series Interval of Convergence">
                <rect x="14" y="12" width="552" height="196" rx="12" fill="#fffafa" stroke="#ffd3d2" strokeWidth="1.4" />
                <text x="290" y="38" textAnchor="middle" className="fill-[#7e021f] text-[13px] font-extrabold">
                  {info.formula}  ⇒  កាំរួម R = 1, ផ្ចិត a = 0  |  ចន្លោះរួម៖ {info.interval}
                </text>

                {/* Divergent outer rays */}
                <line x1="48" y1={yAxis} x2={xLeft} y2={yAxis} stroke="#db073d" strokeWidth="3" strokeDasharray="5 4" />
                <line x1={xRight} y1={yAxis} x2="532" y2={yAxis} stroke="#db073d" strokeWidth="3" strokeDasharray="5 4" />
                <text x="110" y={yAxis - 14} textAnchor="middle" className="fill-[#db073d] text-[11px] font-bold">រីក (|x| &gt; 1)</text>
                <text x="470" y={yAxis - 14} textAnchor="middle" className="fill-[#db073d] text-[11px] font-bold">រីក (|x| &gt; 1)</text>

                {/* Absolute convergence segment (-1, 1) */}
                <rect x={xLeft} y={yAxis - 10} width={xRight - xLeft} height="20" rx="4" fill="#009b5e" fillOpacity="0.16" />
                <line x1={xLeft} y1={yAxis} x2={xRight} y2={yAxis} stroke="#009b5e" strokeWidth="5" />
                <text x={xCenter} y={yAxis - 18} textAnchor="middle" className="fill-[#006e42] text-[11.5px] font-extrabold">
                  រួមដាច់ខាត (|x| &lt; 1)
                </text>

                {/* Center a = 0 */}
                <line x1={xCenter} y1={yAxis - 8} x2={xCenter} y2={yAxis + 8} stroke="#0085dd" strokeWidth="2.5" />
                <circle cx={xCenter} cy={yAxis} r="4.5" fill="#0085dd" />
                <text x={xCenter} y={yAxis + 24} textAnchor="middle" className="fill-[#005c9e] text-[11.5px] font-extrabold">
                  ផ្ចិត a = 0
                </text>

                {/* Radius brace labels */}
                <text x={(xLeft + xCenter) / 2} y={yAxis + 22} textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-bold">R = 1</text>
                <text x={(xCenter + xRight) / 2} y={yAxis + 22} textAnchor="middle" className="fill-[#005c9e] text-[10.5px] font-bold">R = 1</text>

                {/* Left endpoint x = -1 */}
                <circle
                  cx={xLeft}
                  cy={yAxis}
                  r="6.5"
                  fill={info.leftConv ? "#009b5e" : "#ffffff"}
                  stroke={info.leftConv ? "#009b5e" : "#db073d"}
                  strokeWidth="2.8"
                />
                <text x={xLeft} y={yAxis + 24} textAnchor="middle" className="fill-[#160002] text-[11.5px] font-bold">
                  -1 ({info.leftConv ? "● រួម" : "○ រីក"})
                </text>

                {/* Right endpoint x = 1 */}
                <circle
                  cx={xRight}
                  cy={yAxis}
                  r="6.5"
                  fill={info.rightConv ? "#009b5e" : "#ffffff"}
                  stroke={info.rightConv ? "#009b5e" : "#db073d"}
                  strokeWidth="2.8"
                />
                <text x={xRight} y={yAxis + 24} textAnchor="middle" className="fill-[#160002] text-[11.5px] font-bold">
                  1 ({info.rightConv ? "● រួម" : "○ រីក"})
                </text>

                {/* Endpoint details cards */}
                <rect x="30" y="136" width="250" height="54" rx="8" fill="#ffffff" stroke={info.leftConv ? "#86efac" : "#fca5a5"} strokeWidth="1.2" />
                <text x="155" y="158" textAnchor="middle" className={info.leftConv ? "fill-[#006e42] text-[11px] font-bold" : "fill-[#db073d] text-[11px] font-bold"}>
                  {info.leftNote}
                </text>
                <text x="155" y="177" textAnchor="middle" className="fill-[#475569] text-[10.5px] font-semibold">
                  {info.leftConv ? "រាប់បញ្ចូលក្នុងចន្លោះរួម [" : "មិនរាប់បញ្ចូល ("}
                </text>

                <rect x="300" y="136" width="250" height="54" rx="8" fill="#ffffff" stroke={info.rightConv ? "#86efac" : "#fca5a5"} strokeWidth="1.2" />
                <text x="425" y="158" textAnchor="middle" className={info.rightConv ? "fill-[#006e42] text-[11px] font-bold" : "fill-[#db073d] text-[11px] font-bold"}>
                  {info.rightNote}
                </text>
                <text x="425" y="177" textAnchor="middle" className="fill-[#475569] text-[10.5px] font-semibold">
                  {info.rightConv ? "រាប់បញ្ចូលក្នុងចន្លោះរួម ]" : "មិនរាប់បញ្ចូល )"}
                </text>
              </svg>
            </div>
          );
        })()}

        {preset === "taylor-poly-lab" && (() => {
          const fact = (k) => {
            let r = 1;
            for (let i = 2; i <= k; i++) r *= i;
            return r;
          };
          const n = Math.max(1, Math.min(11, taylorDeg));
          const evalTaylor = (x) => {
            let sum = 0;
            if (taylorFn === "sin") {
              for (let k = 0; 2 * k + 1 <= n; k++) {
                const p = 2 * k + 1;
                sum += ((k % 2 === 0 ? 1 : -1) * Math.pow(x, p)) / fact(p);
              }
              return sum;
            }
            if (taylorFn === "cos") {
              for (let k = 0; 2 * k <= n; k++) {
                const p = 2 * k;
                sum += ((k % 2 === 0 ? 1 : -1) * Math.pow(x, p)) / fact(p);
              }
              return sum;
            }
            for (let k = 0; k <= n; k++) {
              sum += Math.pow(x, k) / fact(k);
            }
            return sum;
          };
          const trueFn =
            taylorFn === "sin" ? Math.sin : taylorFn === "cos" ? Math.cos : Math.exp;
          const vb =
            taylorFn === "exp"
              ? { x: [-3.5, 3.5], y: [-1.2, 7.5] }
              : { x: [-6.5, 6.5], y: [-2.6, 2.6] };
          const y0 = taylorFn === "sin" ? 0 : 1;
          return (
            <Mafs height={height} viewBox={vb} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={trueFn} color="#0085dd" weight={2.5} style="dashed" />
              <Plot.OfX y={evalTaylor} color="#db073d" weight={3} />
              <Point x={0} y={y0} color="#009b5e" />
            </Mafs>
          );
        })()}

        {preset === "taylor-remainder-bound" && (() => {
          const x0 = Math.max(-1.8, Math.min(1.8, taylorRemX));
          const fVal = Math.sin(x0);
          const tVal = x0 - (x0 * x0 * x0) / 6;
          return (
            <Mafs height={height} viewBox={{ x: [-2.4, 2.4], y: [-1.6, 1.6] }} zoom={isInModal} pan={isInModal}>
              <Coordinates.Cartesian subdivisions={1} />
              <Plot.OfX y={(x) => Math.sin(x)} color="#0085dd" weight={2.5} style="dashed" />
              <Plot.OfX y={(x) => x - (x * x * x) / 6} color="#db073d" weight={3} />
              <Line.Segment point1={[x0, fVal]} point2={[x0, tVal]} color="#009b5e" weight={3} />
              <Point x={x0} y={fVal} color="#0085dd" />
              <Point x={x0} y={tVal} color="#db073d" />
            </Mafs>
          );
        })()}

        {preset === "vector-components-3d" && (() => {
          const [a, b, c] = vecU;
          const proj = makeProjector3D({ cx: 220, cy: 165, scale: 35, yawDeg: vecYaw });
          const O = proj([0, 0, 0]);
          const P = proj([a, b, c]);
          const seg = (p, q, color, dash, w = 1.4) => {
            const [x1, y1] = proj(p);
            const [x2, y2] = proj(q);
            return (
              <line
                key={`${p}-${q}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={color}
                strokeWidth={w}
                strokeDasharray={dash}
              />
            );
          };
          const axes = [
            { dir: [1, 0, 0], name: "x", val: a },
            { dir: [0, 1, 0], name: "y", val: b },
            { dir: [0, 0, 1], name: "z", val: c },
          ];
          const at = (dir, t) => dir.map((d) => d * t);
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox="0 0 440 345"
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label="វ៉ិចទ័រ u = OP និងសមាសភាគទាំងបីក្នុងប្រព័ន្ធកូអរដោណេ Oxyz"
              >
                {axes.map(({ dir, name }) => (
                  <g key={name}>
                    {seg(at(dir, -3.4), [0, 0, 0], "#94a3b8", "3 4", 1.2)}
                    <SvgArrow from={O} to={proj(at(dir, 4))} color="#334155" width={1.6} />
                    <SvgLabel at={proj(at(dir, 4.35))} color="#334155" size={18}>
                      {name}
                    </SvgLabel>
                  </g>
                ))}

                {/* Coordinate box */}
                <polygon
                  points={[[0, 0, 0], [a, 0, 0], [a, b, 0], [0, b, 0]].map((p) => proj(p).join(",")).join(" ")}
                  fill="#009b5e"
                  fillOpacity="0.1"
                />
                {seg([a, 0, 0], [a, b, 0], "#009b5e", "5 4")}
                {seg([0, b, 0], [a, b, 0], "#009b5e", "5 4")}
                {seg([0, 0, 0], [a, b, 0], "#009b5e", undefined, 2)}
                {seg([a, b, 0], [a, b, c], "#009b5e", "5 4", 2)}
                {seg([0, 0, c], [a, b, c], "#94a3b8", "4 4", 1.2)}

                {/* Components on the axes */}
                {axes.map(({ dir, name, val }) => (
                  <SvgArrow key={name} from={O} to={proj(at(dir, val))} color="#0085dd" width={3.2} />
                ))}
                {axes.map(
                  ({ dir, name, val }, i) =>
                    val !== 0 && (
                      <SvgLabel
                        key={name}
                        at={proj(at(dir, val))}
                        dx={name === "z" ? -30 : 0}
                        dy={name === "z" ? 0 : 17}
                        color="#005c9e"
                        size={16}
                      >
                        {["u₁", "u₂", "u₃"][i]} = {val}
                      </SvgLabel>
                    )
                )}

                <SvgArrow from={O} to={P} color="#db073d" width={4} />
                <circle cx={P[0]} cy={P[1]} r="3.5" fill="#db073d" />
                <SvgLabel at={P} dx={P[0] > 310 ? -38 : 42} dy={c < 0 ? 14 : -14} color="#9c0329" size={17}>
                  P({a}, {b}, {c})
                </SvgLabel>
                <SvgLabel at={O} dx={-13} dy={-12} color="#334155" size={16}>
                  O
                </SvgLabel>
              </svg>
            </div>
          );
        })()}

        {preset === "vector-dot-projection" && (() => {
          const th = (dotDeg * Math.PI) / 180;
          const S = 46;
          const O = [205, 205];
          const U = [O[0] + 4 * S, O[1]];
          const V = [O[0] + 3 * S * Math.cos(th), O[1] - 3 * S * Math.sin(th)];
          const H = [V[0], O[1]];
          const isRight = dotDeg === 90;
          const arcR = 34;
          const mark = dotDeg < 90 ? -9 : 9;
          const footVisible = Math.abs(V[1] - O[1]) > 14;
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox={isCompact ? "0 44 440 212" : "0 0 440 270"}
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label="ចំណោលកែងនៃវ៉ិចទ័រ v លើវ៉ិចទ័រ u ក្នុងប្លង់ដែលផ្ទុកវ៉ិចទ័រទាំងពីរ"
              >
                <text x="220" y="20" textAnchor="middle" className="fill-[#160002] text-[15px] font-extrabold">
                  ប្លង់ដែលផ្ទុក u និង v
                </text>
                {/* Line carrying u */}
                <line x1="30" y1={O[1]} x2="418" y2={O[1]} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 4" />

                {/* Angle theta */}
                {!isRight && dotDeg > 0 && dotDeg < 180 && (
                  <path
                    d={`M ${O[0] + arcR} ${O[1]} A ${arcR} ${arcR} 0 0 0 ${O[0] + arcR * Math.cos(th)} ${O[1] - arcR * Math.sin(th)}`}
                    fill="none"
                    stroke="#b95a00"
                    strokeWidth="2"
                  />
                )}
                {isRight && (
                  <path
                    d={`M ${O[0] + 14} ${O[1]} V ${O[1] - 14} H ${O[0]}`}
                    fill="none"
                    stroke="#b95a00"
                    strokeWidth="2"
                  />
                )}

                {/* Orthogonal component */}
                {!isRight && footVisible && (
                  <>
                    <SvgArrow from={H} to={V} color="#7950ee" width={2.2} />
                    <path
                      d={`M ${H[0] + mark} ${H[1]} V ${H[1] - 9} H ${H[0]}`}
                      fill="none"
                      stroke="#7950ee"
                      strokeWidth="1.4"
                    />
                  </>
                )}

                <SvgArrow from={O} to={U} color="#0085dd" width={3.2} />
                <SvgArrow from={O} to={V} color="#db073d" width={3.6} />
                {!isRight && (
                  <>
                    <SvgArrow from={[O[0], O[1] + 13]} to={[H[0], O[1] + 13]} color="#009b5e" width={4} />
                    <SvgLabel at={[(O[0] + H[0]) / 2, O[1] + 34]} color="#006e42" size={17}>
                      proj_u v
                    </SvgLabel>
                  </>
                )}
                <circle cx={O[0]} cy={O[1]} r="3.5" fill="#334155" />
                <SvgLabel at={U} dx={10} dy={-14} color="#005c9e" size={21}>
                  u
                </SvgLabel>
                <SvgLabel at={V} dx={14 * Math.cos(th)} dy={-14 * Math.sin(th) - 4} color="#9c0329" size={21}>
                  v
                </SvgLabel>
                {dotDeg > 0 && dotDeg < 180 && (
                  <SvgLabel
                    at={[O[0] + 52 * Math.cos(th / 2), O[1] - 52 * Math.sin(th / 2)]}
                    color="#9a4b00"
                    size={18}
                  >
                    θ
                  </SvgLabel>
                )}
              </svg>
            </div>
          );
        })()}

        {preset === "vector-cross-product-3d" && (() => {
          const t = (crossDeg * Math.PI) / 180;
          const isBox = crossMode === "box";
          const u = [2, 0, 0];
          const v = [1.5 * Math.cos(t), 1.5 * Math.sin(t), 0];
          const w = [0.5, 0.6, crossW3];
          const add = (p, q) => p.map((e, i) => e + q[i]);
          const uv = add(u, v);
          const cz = 3 * Math.sin(t) * (crossMode === "vu" ? -1 : 1);
          const proj = makeProjector3D({ cx: 215, cy: 172, scale: 55, yawDeg: vecYaw });
          const O = proj([0, 0, 0]);
          const zero = [0, 0, 0];
          const poly = (pts) => pts.map((p) => proj(p).join(",")).join(" ");
          const line = (p, q, color, dash, width = 1.5) => {
            const [x1, y1] = proj(p);
            const [x2, y2] = proj(q);
            return (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
            );
          };
          const uTip = proj(u);
          const vTip = proj(v);
          const cTip = proj([0, 0, cz]);
          const wTip = proj(w);
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox={isCompact && isBox ? "20 22 400 226" : "0 0 440 340"}
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label={
                  isBox
                    ? "ប្រលេពីប៉ែតសង់លើវ៉ិចទ័រ u, v, w"
                    : "ផលគុណវ៉ិចទ័រកែងនឹងប្រលេឡូក្រាមសង់លើ u និង v"
                }
              >
                {/* Plane containing u and v */}
                <polygon
                  points={poly([[-2.3, -2.3, 0], [2.6, -2.3, 0], [2.6, 2.3, 0], [-2.3, 2.3, 0]])}
                  fill="#f1f5f9"
                  stroke="#cbd5e1"
                  strokeWidth="1"
                />
                {line([0, 0, -3.2], [0, 0, 3.2], "#94a3b8", "4 4", 1.2)}
                <polygon
                  points={poly([zero, u, uv, v])}
                  fill="#f5a300"
                  fillOpacity="0.28"
                  stroke="#b95a00"
                  strokeWidth="1.4"
                />

                {isBox ? (
                  <>
                    <polygon
                      points={poly([w, add(u, w), add(uv, w), add(v, w)])}
                      fill="#7950ee"
                      fillOpacity="0.16"
                      stroke="#7950ee"
                      strokeWidth="1.5"
                    />
                    {line(u, add(u, w), "#7950ee", "5 4")}
                    {line(uv, add(uv, w), "#7950ee", "5 4")}
                    {line(v, add(v, w), "#7950ee", "5 4")}
                    {/* Height h: projection of w on the normal direction */}
                    {line([w[0], w[1], 0], w, "#009b5e", "5 4", 2)}
                    {crossW3 >= 0.6 && (
                      <SvgLabel at={proj([w[0], w[1], crossW3 / 2])} dx={11} color="#006e42" size={18}>
                        h
                      </SvgLabel>
                    )}
                    <SvgArrow from={O} to={wTip} color="#7950ee" width={3.6} />
                    <SvgLabel at={wTip} dx={-6} dy={-14} color="#5b34c9" size={21}>
                      w
                    </SvgLabel>
                  </>
                ) : (
                  <>
                    <SvgArrow from={O} to={cTip} color="#009b5e" width={4} />
                    {Math.abs(cz) > 0.35 && (
                      <SvgLabel at={cTip} dx={40} dy={cz > 0 ? 4 : -2} color="#006e42" size={19}>
                        {crossMode === "vu" ? "v × u" : "u × v"}
                      </SvgLabel>
                    )}
                  </>
                )}

                <SvgArrow from={O} to={uTip} color="#0085dd" width={3.6} />
                <SvgArrow from={O} to={vTip} color="#db073d" width={3.6} />
                <circle cx={O[0]} cy={O[1]} r="3.5" fill="#334155" />
                <SvgLabel at={uTip} dx={-8} dy={14} color="#005c9e" size={21}>
                  u
                </SvgLabel>
                <SvgLabel
                  at={vTip}
                  dx={vTip[0] >= O[0] ? 13 : -13}
                  dy={vTip[1] >= O[1] ? 11 : -9}
                  color="#9c0329"
                  size={21}
                >
                  v
                </SvgLabel>
              </svg>
            </div>
          );
        })()}

        {preset === "line-direction-3d" && (() => {
          const proj = makeProjector3D({ cx: 222, cy: 168, scale: 48, yawDeg: vecYaw });
          const pointAt = (t) => [2 - t, 2 * t, 1 + t];
          const line = (p, q, color, dash, width = 1.5) => {
            const [x1, y1] = proj(p);
            const [x2, y2] = proj(q);
            return (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
            );
          };
          const O = proj([0, 0, 0]);
          const P0 = proj(pointAt(0));
          const P = proj(pointAt(lineT));
          const axes = [
            { tip: [3.6, 0, 0], at: [3.9, 0, 0], name: "x" },
            { tip: [0, 3.2, 0], at: [0, 3.5, 0], name: "y" },
            { tip: [0, 0, 2.7], at: [0, 0, 2.95], name: "z" },
          ];
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox={isCompact ? "20 22 400 222" : "0 0 440 290"}
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label="បន្ទាត់កាត់ P₀ តាមទិស v និងចំណុច P = P₀ + t v"
              >
                {axes.map(({ tip, at, name }) => (
                  <g key={name}>
                    <SvgArrow from={O} to={proj(tip)} color="#94a3b8" width={1.5} />
                    <SvgLabel at={proj(at)} color="#334155" size={17}>
                      {name}
                    </SvgLabel>
                  </g>
                ))}
                {line(pointAt(-1.3), pointAt(1.8), "#7950ee", undefined, 2.6)}
                <SvgLabel at={proj(pointAt(1.8))} dx={14} dy={-6} color="#5b34c9" size={19}>
                  L
                </SvgLabel>
                <SvgArrow from={O} to={P0} color="#0085dd" width={3} />
                <SvgArrow from={O} to={P} color="#db073d" width={3} />
                <SvgArrow from={P0} to={P} color="#009b5e" width={4.4} />
                {[O, P0, P].map((c, i) => (
                  <circle key={i} cx={c[0]} cy={c[1]} r={i ? 4.5 : 3.5} fill={["#334155", "#0085dd", "#db073d"][i]} />
                ))}
                <SvgLabel at={O} dx={4} dy={16} color="#334155" size={16}>
                  O
                </SvgLabel>
                <SvgLabel at={P0} dx={-6} dy={-17} color="#005c9e" size={18}>
                  P₀
                </SvgLabel>
                {Math.abs(lineT) >= 0.25 && (
                  <SvgLabel at={P} dx={lineT > 0 ? 4 : -8} dy={-18} color="#9c0329" size={18}>
                    P
                  </SvgLabel>
                )}
              </svg>
            </div>
          );
        })()}

        {preset === "line-pair-3d" && (() => {
          const t = (pairDeg * Math.PI) / 180;
          const proj = makeProjector3D({ cx: 220, cy: 182, scale: 50, yawDeg: vecYaw });
          const poly = (z) =>
            [[-2.2, -2.2, z], [2.2, -2.2, z], [2.2, 2.2, z], [-2.2, 2.2, z]]
              .map((p) => proj(p).join(","))
              .join(" ");
          const line = (p, q, color, dash, width = 1.5) => {
            const [x1, y1] = proj(p);
            const [x2, y2] = proj(q);
            return (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
            );
          };
          const d2 = [-Math.sin(t) * 2.1, Math.cos(t) * 2.1];
          const O = proj([0, 0, 0]);
          const Q = proj([0, 0, pairH]);
          const tip1 = proj([0, 2.1, 0]);
          const tip2 = proj([d2[0], d2[1], pairH]);
          const same = pairDeg === 0 && pairH === 0;
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox={isCompact ? "45 26 350 222" : "0 14 440 250"}
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label="បន្ទាត់ពីរក្នុងប្លង់ស្របគ្នាពីរ ដែលមានមុំ φ និងគម្លាត h"
              >
                <polygon points={poly(0)} fill="#0085dd" fillOpacity="0.08" stroke="#9cc9ea" strokeWidth="1" />
                {line([0, -2.1, 0], [0, 2.1, 0], "#0085dd", undefined, 3.6)}
                {pairH > 0 && (
                  <>
                    {line([0, 0, 0], [0, 0, pairH], "#009b5e", "5 4", 2.4)}
                    {pairDeg !== 0 && line([-d2[0], -d2[1], 0], [d2[0], d2[1], 0], "#e58a9f", "4 4", 1.4)}
                    <polygon points={poly(pairH)} fill="#db073d" fillOpacity="0.07" stroke="#f0a9b8" strokeWidth="1" />
                  </>
                )}
                {line(
                  [-d2[0], -d2[1], pairH],
                  [d2[0], d2[1], pairH],
                  "#db073d",
                  same ? "9 8" : undefined,
                  3.6
                )}
                <circle cx={O[0]} cy={O[1]} r="3.8" fill={pairH === 0 && !same ? "#b95a00" : "#009b5e"} />
                {pairH > 0 && <circle cx={Q[0]} cy={Q[1]} r="3.8" fill="#009b5e" />}
                {pairH >= 0.6 && (
                  <SvgLabel at={[O[0], (O[1] + Q[1]) / 2]} dx={-13} color="#006e42" size={19}>
                    h
                  </SvgLabel>
                )}
                {pairH === 0 && !same && (
                  <SvgLabel at={O} dx={-2} dy={18} color="#9a4b00" size={18}>
                    I
                  </SvgLabel>
                )}
                <SvgLabel at={tip1} dx={10} dy={14} color="#005c9e" size={19}>
                  L₁
                </SvgLabel>
                <SvgLabel at={tip2} dx={10} dy={-13} color="#9c0329" size={19}>
                  L₂
                </SvgLabel>
              </svg>
            </div>
          );
        })()}

        {preset === "plane-normal-3d" && (() => {
          const t = (planeDeg * Math.PI) / 180;
          const cy = planeMode === "distance" ? 152 : planeMode === "angle" ? 158 : 168;
          // Seen from this side, neither plane is edge-on until the angle passes 140°
          const yawDeg = planeMode === "angle" ? -35 : vecYaw;
          const proj = makeProjector3D({ cx: 220, cy, scale: 50, yawDeg });
          const poly = (pts) => pts.map((p) => proj(p).join(",")).join(" ");
          const line = (p, q, color, dash, width = 1.5) => {
            const [x1, y1] = proj(p);
            const [x2, y2] = proj(q);
            return (
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeDasharray={dash} />
            );
          };
          const along = (p, q, k) => p.map((e, i) => e + (q[i] - e) * k);
          /** Right-angle mark at corner c between the directions a and b (unit vectors). */
          const rightMark = (c, a, b, color, k = 0.22) => (
            <polyline
              points={poly([
                c.map((e, i) => e + a[i] * k),
                c.map((e, i) => e + (a[i] + b[i]) * k),
                c.map((e, i) => e + b[i] * k),
              ])}
              fill="none"
              stroke={color}
              strokeWidth="1.6"
            />
          );
          const base = [[-2.3, -2.3, 0], [2.3, -2.3, 0], [2.3, 2.3, 0], [-2.3, 2.3, 0]];
          const zero = [0, 0, 0];
          const up = [0, 0, 1];
          const O = proj(zero);

          let body;
          if (planeMode === "plane") {
            const dir = [Math.cos(t), Math.sin(t), 0];
            const M = proj(dir.map((e) => e * 1.75));
            const nTip = proj([0, 0, 2]);
            const ring = Array.from({ length: 49 }, (_, i) => {
              const a = (i * Math.PI) / 24;
              return [1.75 * Math.cos(a), 1.75 * Math.sin(a), 0];
            });
            body = (
              <>
                <polyline points={poly(ring)} fill="none" stroke="#e58a9f" strokeWidth="1.2" strokeDasharray="4 4" />
                {rightMark(zero, dir, up, "#b95a00")}
                <SvgArrow from={O} to={nTip} color="#009b5e" width={4} />
                <SvgArrow from={O} to={M} color="#db073d" width={3.6} />
                <circle cx={O[0]} cy={O[1]} r="4" fill="#334155" />
                <circle cx={M[0]} cy={M[1]} r="4" fill="#db073d" />
                <SvgLabel at={nTip} dx={15} dy={4} color="#006e42" size={21}>
                  n
                </SvgLabel>
                <SvgLabel at={O} dx={M[0] >= O[0] ? -15 : 17} dy={M[1] >= O[1] ? -6 : 13} color="#334155" size={18}>
                  P₀
                </SvgLabel>
                <SvgLabel
                  at={M}
                  dx={M[0] >= O[0] ? 15 : -15}
                  dy={M[1] >= O[1] ? 9 : -9}
                  color="#9c0329"
                  size={20}
                >
                  M
                </SvgLabel>
              </>
            );
          } else if (planeMode === "distance") {
            const p0 = [1.3, -1.5, 0];
            const foot = [-0.2, 0.9, 0];
            const p1 = [foot[0], foot[1], planeD];
            const back = [p0[0] - foot[0], p0[1] - foot[1], 0];
            const len = Math.hypot(...back);
            const side = planeD >= 0 ? 1 : -1;
            const P0 = proj(p0);
            const H = proj(foot);
            const P1 = proj(p1);
            const nTip = proj([p0[0], p0[1], 1.3]);
            const isOn = Math.abs(planeD) < 0.05;
            body = (
              <>
                {line(p0, foot, "#94a3b8", "5 4", 1.6)}
                {!isOn && line(foot, p1, "#b95a00", "6 4", 3)}
                {Math.abs(planeD) >= 0.4 &&
                  rightMark(foot, back.map((e) => e / len), [0, 0, side], "#b95a00", 0.2)}
                <SvgArrow from={P0} to={nTip} color="#009b5e" width={3.6} />
                <SvgArrow from={P0} to={P1} color="#db073d" width={3.2} />
                <circle cx={P0[0]} cy={P0[1]} r="4" fill="#334155" />
                <circle cx={H[0]} cy={H[1]} r="4" fill="#b95a00" />
                <circle cx={P1[0]} cy={P1[1]} r="4.5" fill="#db073d" />
                <SvgLabel at={nTip} dx={-14} dy={4} color="#006e42" size={20}>
                  n
                </SvgLabel>
                <SvgLabel at={P0} dx={-14} dy={10} color="#334155" size={18}>
                  P₀
                </SvgLabel>
                <SvgLabel at={P1} dx={17} dy={planeD >= 0 ? -6 : 8} color="#9c0329" size={19}>
                  P₁
                </SvgLabel>
                {Math.abs(planeD) >= 0.4 && (
                  <>
                    <SvgLabel at={H} dx={15} dy={planeD >= 0 ? 10 : -8} color="#9a4b00" size={18}>
                      H
                    </SvgLabel>
                    <SvgLabel at={proj(along(foot, p1, 0.55))} dx={14} color="#9a4b00" size={19}>
                      D
                    </SvgLabel>
                  </>
                )}
              </>
            );
          } else {
            const dir = [0, Math.cos(t), Math.sin(t)];
            const nrm = [0, -Math.sin(t), Math.cos(t)];
            const R = 1.75;
            const half = (k) => [
              [R, 0, 0],
              [-R, 0, 0],
              [-R, dir[1] * R * k, dir[2] * R * k],
              [R, dir[1] * R * k, dir[2] * R * k],
            ];
            const n1 = proj([0, 0, 1.8]);
            const n2 = proj(nrm.map((e) => e * 1.8));
            const arc = (r, at) =>
              poly(Array.from({ length: 25 }, (_, i) => at((i / 24) * t).map((e) => e * r)));
            const mid = proj([0, -Math.sin(t / 2) * 0.98, Math.cos(t / 2) * 0.98]);
            body = (
              <>
                {[1, -1].map((k) => (
                  <polygon
                    key={k}
                    points={poly(half(k))}
                    fill="#db073d"
                    fillOpacity="0.13"
                    stroke="#e58a9f"
                    strokeWidth="1.2"
                  />
                ))}
                {line([R + 0.35, 0, 0], [-R - 0.35, 0, 0], "#7950ee", undefined, 3)}
                {planeDeg > 0 && (
                  <>
                    <polyline
                      points={arc(0.7, (a) => [0, -Math.sin(a), Math.cos(a)])}
                      fill="none"
                      stroke="#b95a00"
                      strokeWidth="2.2"
                    />
                    <polyline
                      points={arc(0.7, (a) => [0, Math.cos(a), Math.sin(a)])}
                      fill="none"
                      stroke="#b95a00"
                      strokeWidth="2.2"
                    />
                  </>
                )}
                <SvgArrow from={O} to={n1} color="#009b5e" width={3.8} />
                <SvgArrow from={O} to={n2} color="#db073d" width={3.8} />
                <circle cx={O[0]} cy={O[1]} r="3.5" fill="#334155" />
                {planeDeg >= 20 && (
                  <SvgLabel at={mid} color="#9a4b00" size={18}>
                    θ
                  </SvgLabel>
                )}
                <SvgLabel at={n1} dx={17} dy={2} color="#006e42" size={19}>
                  n₁
                </SvgLabel>
                {planeDeg >= 10 && (
                  <SvgLabel at={n2} dx={-13} dy={n2[1] > O[1] ? 12 : -10} color="#9c0329" size={19}>
                    n₂
                  </SvgLabel>
                )}
                <SvgLabel at={proj([R + 0.35, 0, 0])} dx={12} dy={6} color="#5b34c9" size={18}>
                  L
                </SvgLabel>
              </>
            );
          }
          return (
            <div
              className={`flex items-center justify-center bg-white ${vectorPad} ${isVectorTiny ? "cursor-zoom-in" : ""}`}
              onClick={isVectorTiny ? () => setIsPopupOpen(true) : undefined}
            >
              <svg
                viewBox={!isCompact ? "0 10 440 270" : planeMode === "angle" ? "30 40 380 234" : "40 30 360 222"}
                className="w-full max-w-[520px] h-auto"
                style={{ maxHeight: vectorHeight }}
                role="img"
                aria-label="ប្លង់ និងវ៉ិចទ័រណរម៉ាល់"
              >
                <polygon points={poly(base)} fill="#0085dd" fillOpacity="0.1" stroke="#9cc9ea" strokeWidth="1.2" />
                {body}
              </svg>
            </div>
          );
        })()}
      </div>

      {/* Interactive controls for 3D vector components */}
      {preset === "vector-components-3d" && !isVectorTiny && (
        <div className="space-y-2 px-1 text-xs">
          <div className="font-mono font-bold text-[#9c0329] text-center">
            ||u|| = √({vecU.map((n) => (n < 0 ? `(${n})²` : `${n}²`)).join(" + ")}) ={" "}
            {Math.hypot(...vecU).toFixed(2)}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            {["u₁", "u₂", "u₃"].map((name, i) => (
              <label key={name} className="flex items-center gap-2 font-bold text-[#005c9e]">
                <span className="shrink-0 whitespace-nowrap w-14">
                  {name} = {vecU[i]}
                </span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  value={vecU[i]}
                  onChange={(e) => {
                    const next = parseInt(e.target.value, 10);
                    setVecU((prev) => prev.map((n, j) => (j === i ? next : n)));
                  }}
                  className="w-full min-w-0 accent-[#0085dd] cursor-pointer"
                />
              </label>
            ))}
            <label className="flex items-center gap-2 font-bold text-[#47010d]">
              <span className="shrink-0 w-14">បង្វិល</span>
              <input
                type="range"
                min={10}
                max={80}
                step={1}
                value={vecYaw}
                onChange={(e) => setVecYaw(parseInt(e.target.value, 10))}
                className="w-full min-w-0 accent-[#db073d] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {/* Interactive controls for dot product & projection */}
      {preset === "vector-dot-projection" && !isVectorTiny && (() => {
        const cos = dotDeg === 90 ? 0 : Math.cos((dotDeg * Math.PI) / 180);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#9a4b00]">
                θ = {dotDeg}° ({dotDeg === 90 ? "មុំកែង៖ u · v = 0" : dotDeg < 90 ? "u · v > 0" : "u · v < 0"})
              </span>
              <span className="font-mono text-[#160002]">
                u · v = 4·3·cos θ = {(12 * cos).toFixed(2)} | comp_u v = {(3 * cos).toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={180}
              step={5}
              value={dotDeg}
              onChange={(e) => setDotDeg(parseInt(e.target.value, 10))}
              aria-label="មុំ θ រវាង u និង v"
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for cross product & parallelepiped */}
      {preset === "vector-cross-product-3d" && !isVectorTiny && (() => {
        const area = Math.abs(3 * Math.sin((crossDeg * Math.PI) / 180));
        const isBox = crossMode === "box";
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[
                { id: "uv", label: "u × v" },
                { id: "vu", label: "v × u" },
                { id: "box", label: "មាឌ |w · (u × v)|" },
              ].map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => setCrossMode(btn.id)}
                  className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                    crossMode === btn.id
                      ? "border-[#db073d] bg-[#db073d] text-white"
                      : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
            <div className="font-bold text-center text-[#006e42]">
              {isBox
                ? `V = ផ្ទៃបាត × h = ${area.toFixed(2)} × ${crossW3.toFixed(1)} = ${(area * crossW3).toFixed(2)}`
                : `ផ្ទៃប្រលេឡូក្រាម = ||u × v|| = ${area.toFixed(2)}`}
            </div>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              <label className={`flex items-center gap-2 font-bold text-[#9c0329] ${isBox ? "" : "col-span-2"}`}>
                <span className="shrink-0">បង្វិល v: {crossDeg}°</span>
                <input
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={crossDeg}
                  onChange={(e) => setCrossDeg(parseInt(e.target.value, 10))}
                  className="w-full min-w-0 accent-[#db073d] cursor-pointer"
                />
              </label>
              {isBox && (
                <label className="flex items-center gap-2 font-bold text-[#5b34c9]">
                  <span className="shrink-0">h = {crossW3.toFixed(1)}</span>
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.1}
                    value={crossW3}
                    onChange={(e) => setCrossW3(parseFloat(e.target.value))}
                    className="w-full min-w-0 accent-[#7950ee] cursor-pointer"
                  />
                </label>
              )}
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for lines and planes in space */}
      {preset === "line-direction-3d" && !isVectorTiny && (
        <div className="space-y-2 px-1 text-xs">
          <div className="font-mono font-bold text-[#9c0329] text-center">
            P = (2, 0, 1) + {lineT < 0 ? `(${lineT})` : lineT}·⟨−1, 2, 1⟩ = ({2 - lineT}, {2 * lineT}, {1 + lineT})
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <label className="flex items-center gap-2 font-bold text-[#006e42]">
              <span className="shrink-0 whitespace-nowrap w-16">t = {lineT}</span>
              <input
                type="range"
                min={-1}
                max={1.5}
                step={0.25}
                value={lineT}
                onChange={(e) => setLineT(parseFloat(e.target.value))}
                className="w-full min-w-0 accent-[#009b5e] cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-2 font-bold text-[#47010d]">
              <span className="shrink-0 whitespace-nowrap w-16">បង្វិល</span>
              <input
                type="range"
                min={10}
                max={80}
                step={1}
                value={vecYaw}
                onChange={(e) => setVecYaw(parseFloat(e.target.value))}
                className="w-full min-w-0 accent-[#db073d] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {preset === "line-pair-3d" && !isVectorTiny && (
        <div className="space-y-2 px-1 text-xs">
          <div className="font-bold text-center text-[#160002]">
            {pairDeg === 0
              ? pairH === 0
                ? "ត្រួតស៊ីគ្នា"
                : `ស្របគ្នា៖ ចម្ងាយ = h = ${pairH.toFixed(1)}`
              : pairH === 0
                ? `ប្រសព្វត្រង់ I ដោយមុំ ${pairDeg}°`
                : `ឆ្លាសក្នុងលំហ៖ មុំ ${pairDeg}°, ចម្ងាយ = h = ${pairH.toFixed(1)}`}
          </div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <label className="flex items-center gap-2 font-bold text-[#9c0329]">
              <span className="shrink-0 whitespace-nowrap w-16">φ = {pairDeg}°</span>
              <input
                type="range"
                min={0}
                max={90}
                step={10}
                value={pairDeg}
                onChange={(e) => setPairDeg(parseFloat(e.target.value))}
                className="w-full min-w-0 accent-[#db073d] cursor-pointer"
              />
            </label>
            <label className="flex items-center gap-2 font-bold text-[#006e42]">
              <span className="shrink-0 whitespace-nowrap w-16">h = {pairH.toFixed(1)}</span>
              <input
                type="range"
                min={0}
                max={2}
                step={0.2}
                value={pairH}
                onChange={(e) => setPairH(parseFloat(e.target.value))}
                className="w-full min-w-0 accent-[#009b5e] cursor-pointer"
              />
            </label>
          </div>
        </div>
      )}

      {preset === "plane-normal-3d" && !isVectorTiny && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "plane", label: "P₀M ⟂ n" },
              { id: "angle", label: "មុំប្លង់ពីរ" },
              { id: "distance", label: "ចម្ងាយ D" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => {
                  setPlaneMode(btn.id);
                  setPlaneDeg((prev) => Math.min(prev, 180));
                }}
                className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                  planeMode === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="font-bold text-center text-[#9a4b00]">
            {planeMode === "plane"
              ? "n · P₀M = 0 ចំពោះគ្រប់ M ក្នុងប្លង់"
              : planeMode === "distance"
                ? `D = P₁H = ${Math.abs(planeD).toFixed(1)}${Math.abs(planeD) < 0.05 ? " (P₁ ស្ថិតក្នុងប្លង់)" : ""}`
                : `មុំ (n₁, n₂) = ${planeDeg}° → មុំរវាងប្លង់ = ${planeDeg <= 90 ? planeDeg : 180 - planeDeg}°`}
          </div>
          {planeMode === "distance" ? (
            <label className="flex items-center gap-2 font-bold text-[#9c0329]">
              <span className="shrink-0 whitespace-nowrap w-20">P₁៖ {planeD.toFixed(1)}</span>
              <input
                type="range"
                min={-1.8}
                max={2}
                step={0.2}
                value={planeD}
                onChange={(e) => setPlaneD(parseFloat(e.target.value))}
                className="w-full min-w-0 accent-[#db073d] cursor-pointer"
              />
            </label>
          ) : (
            <label className="flex items-center gap-2 font-bold text-[#9c0329]">
              <span className="shrink-0 whitespace-nowrap w-20">
                {planeMode === "plane" ? "បង្វិល M" : `θ = ${planeDeg}°`}
              </span>
              <input
                type="range"
                min={0}
                max={planeMode === "plane" ? 360 : 180}
                step={5}
                value={planeDeg}
                onChange={(e) => setPlaneDeg(parseInt(e.target.value, 10))}
                className="w-full min-w-0 accent-[#db073d] cursor-pointer"
              />
            </label>
          )}
        </div>
      )}

      {/* Interactive controls for Antiderivative Family */}
      {preset === "antiderivative-family" && (
        <div className="space-y-1.5 px-1 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
            <span className="text-[#0085dd]">
              រំកិលចំនួនថេរ C៖ ក្រាបរំកិលឡើង/ចុះ តែមេគុណប្រាប់ទិស F'(1.5) = 1.25 នៅដដែល!
            </span>
            <span className="font-mono text-[#160002]">
              C = {antiC.toFixed(1)} | F(0) = {antiC.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={-2}
            max={2}
            step={0.1}
            value={antiC}
            onChange={(e) => setAntiC(parseFloat(e.target.value))}
            className="w-full accent-[#0085dd] cursor-pointer"
          />
        </div>
      )}

      {/* Interactive controls for General Riemann Partition Diagram */}
      {preset === "riemann-partition" && (() => {
        const modeDesc =
          partSampleFrac <= 0.02
            ? "ផលបូកឆ្វេង (Lₙ)៖ ជ្រើស xₖ* = xₖ₋₁ (ចុងឆ្វេង)"
            : partSampleFrac >= 0.98
            ? "ផលបូកស្តាំ (Rₙ)៖ ជ្រើស xₖ* = xₖ (ចុងស្តាំ)"
            : Math.abs(partSampleFrac - 0.5) <= 0.03
            ? "ផលបូកចំណុចកណ្តាល (Mₙ)៖ ជ្រើស xₖ* = (xₖ₋₁ + xₖ) / 2"
            : "ចំណុចគំរូទូទៅ៖ ជ្រើស xₖ* តាមចិត្តក្នុងចន្លោះរង [xₖ₋₁, xₖ]";

        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">{modeDesc}</span>
              <span className="font-mono text-[#160002]">
                Sₙ = ∑ f(xₖ*) · Δx
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={partSampleFrac}
              onChange={(e) => setPartSampleFrac(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
              {[
                { val: 0.35, label: "ទូទៅ (xₖ*)" },
                { val: 0, label: "ឆ្វេង (xₖ₋₁)" },
                { val: 0.5, label: "កណ្តាល (x̄ₖ)" },
                { val: 1, label: "ស្តាំ (xₖ)" },
              ].map((btn) => {
                const isActive =
                  btn.val === 0.35
                    ? partSampleFrac > 0.02 &&
                      partSampleFrac < 0.98 &&
                      Math.abs(partSampleFrac - 0.5) > 0.03
                    : Math.abs(partSampleFrac - btn.val) <= 0.03;
                return (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setPartSampleFrac(btn.val)}
                    className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                      isActive
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for Riemann Sum */}
      {preset === "riemann-sum" && (() => {
        const dx = 2 / riemannN;
        let sum = 0;
        for (let k = 0; k < riemannN; k++) {
          const xL = k * dx;
          const sx =
            riemannMode === "left"
              ? xL
              : riemannMode === "mid"
              ? xL + dx / 2
              : xL + dx;
          sum += sx * sx * dx;
        }
        const label = riemannMode === "left" ? "Lₙ" : riemannMode === "mid" ? "Mₙ" : "Rₙ";
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#009b5e]">
                n = {riemannN} ចតុកោណកែង (Δx = {dx.toFixed(3)})
              </span>
              <span className="font-mono text-[#160002]">
                {label} = {sum.toFixed(4)} | ផ្ទៃពិត 8/3 ≈ 2.6667
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={24}
              step={1}
              value={riemannN}
              onChange={(e) => setRiemannN(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[
                { id: "left", text: "ផលបូកឆ្វេង (Lₙ)" },
                { id: "mid", text: "ចំណុចកណ្តាល (Mₙ)" },
                { id: "right", text: "ផលបូកស្តាំ (Rₙ)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRiemannMode(m.id)}
                  className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                    riemannMode === m.id
                      ? "border-[#009b5e] bg-[#009b5e] text-white"
                      : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {m.text}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for Signed Area (Definite Integral) */}
      {preset === "signed-area" && (() => {
        const bClamped = Math.max(0.15, Math.min(2 * Math.PI, signedB));
        const aPos = 1 - Math.cos(Math.min(bClamped, Math.PI));
        const aNeg = bClamped > Math.PI ? 1 + Math.cos(bClamped) : 0;
        const net = aPos - aNeg;
        const total = aPos + aNeg;
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#0085dd]">
                b = {bClamped.toFixed(2)} | A₊ = {aPos.toFixed(2)} | A₋ = {aNeg.toFixed(2)}
              </span>
              <span className="font-mono text-[#160002]">
                ∫₀ᵇ sin(x)dx = {net.toFixed(2)} | ផ្ទៃសរុប = {total.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={6.283}
              step={0.05}
              value={bClamped}
              onChange={(e) => setSignedB(parseFloat(e.target.value))}
              className="w-full accent-[#0085dd] cursor-pointer"
            />
            <div className="grid grid-cols-4 gap-1.5 text-[11px]">
              {[
                { val: Math.PI / 2, label: "b = π/2" },
                { val: Math.PI, label: "b = π" },
                { val: (3 * Math.PI) / 2, label: "b = 3π/2" },
                { val: 2 * Math.PI, label: "b = 2π (សុទ្ធ = 0)" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => setSignedB(btn.val)}
                  className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                    Math.abs(bClamped - btn.val) < 0.08
                      ? "border-[#0085dd] bg-[#0085dd] text-white"
                      : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for FTC Part 1 Accumulation */}
      {preset === "ftc-accumulation" && (() => {
        const xVal = Math.max(0.25, Math.min(3.7, ftcX));
        const fx = 1.5 - 0.25 * (xVal - 2) * (xVal - 2);
        const gx = 1.5 * xVal - (Math.pow(xVal - 2, 3) + 8) / 12;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                រំកិលគោលលើ x៖ អត្រាកើននៃផ្ទៃ g'(x) ស្មើនឹងកម្ពស់ខ្សែកោង f(x) ជានិច្ច!
              </span>
              <span className="font-mono text-[#160002]">
                x = {xVal.toFixed(2)} | g(x) = {gx.toFixed(2)} | g'(x) = f(x) = {fx.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={0.3}
              max={3.7}
              step={0.05}
              value={xVal}
              onChange={(e) => setFtcX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for u-Substitution Transformation Map */}
      {preset === "u-substitution-map" && (() => {
        const bVal = Math.max(0.5, Math.min(2.0, subB));
        const uTop = bVal * bVal + 1;
        const area = (2 / 3) * (Math.pow(uTop, 1.5) - 1);
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#0085dd]">
                រំកិលគោលលើ b៖ គោលថ្មី u = b² + 1 = {uTop.toFixed(2)} (មិនបាច់ប្តូរត្រឡប់ទៅ x វិញ!)
              </span>
              <span className="font-mono text-[#160002]">
                Aₓ = Aᵤ = {area.toFixed(3)}
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.0}
              step={0.05}
              value={bVal}
              onChange={(e) => setSubB(parseFloat(e.target.value))}
              className="w-full accent-[#0085dd] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              {[
                { val: 1.0, label: "b = 1 ⇒ u ∈ [1, 2]" },
                { val: Math.sqrt(3), label: "b = √3 ⇒ u ∈ [1, 4]" },
                { val: 2.0, label: "b = 2 ⇒ u ∈ [1, 5]" },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => setSubB(btn.val)}
                  className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                    Math.abs(bVal - btn.val) < 0.05
                      ? "border-[#0085dd] bg-[#0085dd] text-white"
                      : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for Area Between Curves (dx vertical strip) */}
      {preset === "area-between-x" && (() => {
        const x0 = Math.max(-1.85, Math.min(0.85, areaStripX));
        const yTop = 2 - x0 * x0;
        const yBot = x0;
        const h = yTop - yBot;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                បន្ទះឈរត្រង់ x₀ = {x0.toFixed(2)}៖ កម្ពស់ h = y_លើ − y_ក្រោម = {h.toFixed(2)} &gt; 0
              </span>
              <span className="font-mono text-[#160002]">
                y_លើ = {yTop.toFixed(2)} | y_ក្រោម = {yBot.toFixed(2)} | ផ្ទៃ A = 9/2 = 4.5
              </span>
            </div>
            <input
              type="range"
              min={-1.85}
              max={0.85}
              step={0.05}
              value={x0}
              onChange={(e) => setAreaStripX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Area Between Curves (dy horizontal strip) */}
      {preset === "area-between-y" && (() => {
        const y0 = Math.max(-0.85, Math.min(1.85, areaStripY));
        const xLeft = y0 * y0 - 1;
        const xRight = y0 + 1;
        const w = xRight - xLeft;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                បន្ទះដេកត្រង់ y₀ = {y0.toFixed(2)}៖ ប្រវែង w = x_ស្តាំ − x_ឆ្វេង = {w.toFixed(2)} &gt; 0
              </span>
              <span className="font-mono text-[#160002]">
                x_ស្តាំ = {xRight.toFixed(2)} | x_ឆ្វេង = {xLeft.toFixed(2)} | ផ្ទៃ A = 9/2 = 4.5
              </span>
            </div>
            <input
              type="range"
              min={-0.85}
              max={1.85}
              step={0.05}
              value={y0}
              onChange={(e) => setAreaStripY(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Volume Disk / Washer Method */}
      {preset === "volume-disk-washer" && (() => {
        const x0 = Math.max(0.12, Math.min(0.92, washerX));
        const R = Math.sqrt(x0);
        const r = washerMode === "washer" ? x0 * x0 : 0;
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                រំកិលមុខកាត់ x₀ = {x0.toFixed(2)}៖ R = {R.toFixed(2)} {washerMode === "washer" ? `| r = ${r.toFixed(2)}` : "(គ្មានរន្ធ r = 0)"}
              </span>
              <span className="font-mono text-[#160002]">
                មាឌពិត V = {washerMode === "washer" ? "3π/10 ≈ 0.942" : "π/2 ≈ 1.571"}
              </span>
            </div>
            <input
              type="range"
              min={0.12}
              max={0.92}
              step={0.04}
              value={x0}
              onChange={(e) => setWasherX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
            <div className="grid grid-cols-2 gap-1.5 text-[11px]">
              <button
                type="button"
                onClick={() => setWasherMode("disk")}
                className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                  washerMode === "disk"
                    ? "border-[#0085dd] bg-[#0085dd] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                វិធីថាស (Disk: y = √x)
              </button>
              <button
                type="button"
                onClick={() => setWasherMode("washer")}
                className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                  washerMode === "washer"
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                វិធីចិញ្ចៀន (Washer: √x & x²)
              </button>
            </div>
          </div>
        );
      })()}

      {/* Interactive controls for Volume Cylindrical Shells */}
      {preset === "volume-shell-method" && (() => {
        const x0 = Math.max(0.25, Math.min(1.85, shellX));
        const hVal = 2 * x0 * x0 - x0 * x0 * x0;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#009b5e]">
                រំកិលកាំសំបក r = x₀ = {x0.toFixed(2)}៖ កម្ពស់ h = {hVal.toFixed(2)} | ជុំវិញ 2πr = {(2 * Math.PI * x0).toFixed(2)}
              </span>
              <span className="font-mono text-[#160002]">
                V = 2π∫₀² x(2x²−x³)dx = 16π/5
              </span>
            </div>
            <input
              type="range"
              min={0.25}
              max={1.85}
              step={0.05}
              value={x0}
              onChange={(e) => setShellX(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Arc Length Polygonal Approximation */}
      {preset === "arc-length-polygonal" && (() => {
        const nSeg = Math.max(1, Math.min(12, arcN));
        const fn = (x) => (2 / 3) * Math.pow(x, 1.5);
        const dx = 3 / nSeg;
        let polyLen = 0;
        for (let k = 0; k < nSeg; k++) {
          const dy = fn((k + 1) * dx) - fn(k * dx);
          polyLen += Math.sqrt(dx * dx + dy * dy);
        }
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                បង្កើនចំនួនកំណាត់ n = {nSeg}៖ ខ្សែកាច់ខិតទៅជិតប្រវែងពិត L = 14/3 ≈ 4.6667
              </span>
              <span className="font-mono text-[#160002]">
                Lₙ = {polyLen.toFixed(4)} | ពិត = 4.6667
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={nSeg}
              onChange={(e) => setArcN(parseInt(e.target.value, 10))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Surface Area Frustum Band */}
      {preset === "surface-area-frustum" && (() => {
        const x0 = Math.max(0.25, Math.min(2.45, frustumX));
        const r = 2 * Math.sqrt(x0);
        const dyDx = 1 / Math.sqrt(x0);
        const factor = Math.sqrt(1 + dyDx * dyDx);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                រំកិលកំណាត់កោណ x₀ = {x0.toFixed(2)}៖ កាំ r = {r.toFixed(2)} | √(1+(y')²) = {factor.toFixed(2)}
              </span>
              <span className="font-mono text-[#160002]">
                S = 2π∫₀³ 2√(x+1)dx = 56π/3
              </span>
            </div>
            <input
              type="range"
              min={0.25}
              max={2.45}
              step={0.05}
              value={x0}
              onChange={(e) => setFrustumX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Integration by Parts Geometric Proof */}
      {preset === "ibp-area-rectangle" && (() => {
        const b = Math.max(1.0, Math.min(2.0, ibpB));
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#0085dd]">
                រំកិលចំណុចចុងលើ b = {b.toFixed(2)}៖ សង្កេតថា (ផ្ទៃខៀវ + ផ្ទៃក្រហម) ស្មើ [u·v]ₐᵇ ជានិច្ច!
              </span>
              <span className="font-mono text-[#160002]">
                u(b) = {b.toFixed(2)} | v(b) = {(0.5 * b * b + 0.45).toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={1.0}
              max={2.0}
              step={0.05}
              value={b}
              onChange={(e) => setIbpB(parseFloat(e.target.value))}
              className="w-full accent-[#0085dd] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Trigonometric Substitution Right-Triangle Explorer */}
      {preset === "trig-sub-triangles" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "sin", label: "√(a² − x²) → a sin θ" },
              { id: "tan", label: "√(a² + x²) → a tan θ" },
              { id: "sec", label: "√(x² − a²) → a sec θ" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setTrigSubCase(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                  trigSubCase === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#006e42] shrink-0">
              មុំ θ = {trigSubDeg}°
            </span>
            <input
              type="range"
              min={24}
              max={60}
              step={2}
              value={trigSubDeg}
              onChange={(e) => setTrigSubDeg(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Partial Fractions Decomposition Visualizer */}
      {preset === "partial-fractions-split" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "distinct", label: "១. កត្តាលីនេអ៊ែរផ្សេងគ្នា" },
              { id: "repeated", label: "២. កត្តាលីនេអ៊ែរស្ទួន" },
              { id: "quadratic", label: "៣. ដឺក្រេទី ២ (Δ < 0)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setPfCase(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  pfCase === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#9c0329] shrink-0 font-mono">
              រំកិល x = {pfX.toFixed(2)}
            </span>
            <input
              type="range"
              min={-3.0}
              max={3.5}
              step={0.1}
              value={pfX}
              onChange={(e) => setPfX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Numerical Integration Rules (Midpoint / Trapezoidal / Simpson) */}
      {preset === "numerical-integration-rules" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "midpoint", label: "ចំណុចកណ្តាល Mₙ" },
              { id: "trapezoid", label: "ចតុកោណព្នាយ Tₙ" },
              { id: "simpson", label: "Simpson Sₙ ★" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setNumIntRule(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  numIntRule === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#006e42] shrink-0 font-mono">
              ចំនួនចន្លោះរងគូ n = {numIntN}
            </span>
            <input
              type="range"
              min={2}
              max={10}
              step={2}
              value={numIntN}
              onChange={(e) => setNumIntN(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Improper p-Integral Explorer */}
      {preset === "improper-p-integral" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {[
              { id: "type1", label: "ប្រភេទទី ១៖ ∫₁⁺∞ dx/xᵖ (រួម ⇔ p > 1)" },
              { id: "type2", label: "ប្រភេទទី ២៖ ∫₀¹ dx/xᵖ (រួម ⇔ p < 1)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setImpType(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  impType === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#9c0329] shrink-0 font-mono">
              និទស្សន្ត p = {impP.toFixed(2)}
            </span>
            <input
              type="range"
              min={0.4}
              max={2.6}
              step={0.1}
              value={impP}
              onChange={(e) => setImpP(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Parametric Curves Explorer */}
      {preset === "parametric-curves-explorer" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "cycloid", label: "ស៊ីក្លូអ៊ីត (Cycloid)" },
              { id: "ellipse", label: "អេលីប (Ellipse)" },
              { id: "astroid", label: "ផ្កាយ (Astroid)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setParamCurve(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  paramCurve === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#9c0329] shrink-0 font-mono">
              ប៉ារ៉ាម៉ែត្រ t = {paramT.toFixed(2)} rad
            </span>
            <input
              type="range"
              min={0}
              max={6.28}
              step={0.04}
              value={paramT}
              onChange={(e) => setParamT(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Polar Curves Explorer */}
      {preset === "polar-curves-explorer" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
            {[
              { id: "cardioid", label: "កាឌីអូអ៊ីត" },
              { id: "limacon", label: "លីម៉ាសុង (r<0)" },
              { id: "rose4", label: "ផ្កា ៤ ស្រទាប់" },
              { id: "rose3", label: "ផ្កា ៣ ស្រទាប់" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setPolarCurve(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  polarCurve === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#9c0329] shrink-0 font-mono">
              មុំប៉ូលែរ θ = {polarTheta.toFixed(2)} rad
            </span>
            <input
              type="range"
              min={0}
              max={6.28}
              step={0.04}
              value={polarTheta}
              onChange={(e) => setPolarTheta(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Polar Area Sectors Explorer */}
      {preset === "polar-area-sectors" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-2 gap-1.5 text-[11px]">
            {[
              { id: "cardioid", label: "ចម្រៀកកាឌីអូអ៊ីត (A = 3π/2)" },
              { id: "between", label: "ផ្ទៃរវាងរង្វង់ និងកាឌីអូអ៊ីត (A = π)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setPolarAreaMode(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  polarAreaMode === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#006e42] shrink-0 font-mono">
              ចំនួនចម្រៀក n = {polarAreaN}
            </span>
            <input
              type="range"
              min={4}
              max={36}
              step={2}
              value={polarAreaN}
              onChange={(e) => setPolarAreaN(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Infinite Sequence Convergence Lab */}
      {preset === "sequence-convergence-lab" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[11px]">
            {[
              { id: "rational", label: "2n/(n+1) → 2" },
              { id: "alternating", label: "1+(−1)ⁿ/n → 1" },
              { id: "geometric", label: "2(0.75)ⁿ → 0" },
              { id: "oscillating", label: "(−1)ⁿ (រីក)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSeqType(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  seqType === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#006e42] shrink-0 font-mono">
              គម្លាតលីមីត ε = {seqEps.toFixed(2)}
            </span>
            <input
              type="range"
              min={0.15}
              max={0.8}
              step={0.05}
              value={seqEps}
              onChange={(e) => setSeqEps(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Integral Test & p-Series Lab */}
      {preset === "integral-test-series-lab" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { p: 2, label: "p = 2 (∑ 1/n² រួម)" },
              { p: 1, label: "p = 1 (∑ 1/n អាម៉ូនិក រីក)" },
              { p: 0.5, label: "p = 0.5 (∑ 1/√n រីក)" },
            ].map((btn) => (
              <button
                key={btn.p}
                type="button"
                onClick={() => setSeriesP(btn.p)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  seriesP === btn.p
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSeriesBound("upper")}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  seriesBound === "upper"
                    ? "border-[#db073d] bg-[#ffe9e8] text-[#7e021f]"
                    : "border-[#ffd3d2] bg-white text-[#47010d]"
                }`}
              >
                ចតុកោណកែងលើ (S_N ≥ ∫)
              </button>
              <button
                type="button"
                onClick={() => setSeriesBound("lower")}
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition cursor-pointer ${
                  seriesBound === "lower"
                    ? "border-[#009b5e] bg-[#e7f7f0] text-[#005936]"
                    : "border-[#ffd3d2] bg-white text-[#47010d]"
                }`}
              >
                ចតុកោណកែងក្រោម (S_N − 1 ≤ ∫)
              </button>
            </div>
            <div className="flex items-center gap-2 flex-1 min-w-[160px]">
              <span className="font-bold text-[#006e42] shrink-0 font-mono">
                N = {seriesN}
              </span>
              <input
                type="range"
                min={3}
                max={12}
                step={1}
                value={seriesN}
                onChange={(e) => setSeriesN(parseInt(e.target.value, 10))}
                className="w-full accent-[#009b5e] cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

      {/* Interactive controls for Alternating Series Lab */}
      {preset === "alternating-series-lab" && (
        <div className="space-y-2 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "harmonic", label: "∑ (−1)ⁿ⁻¹/n (មានលក្ខខណ្ឌ)" },
              { id: "leibniz", label: "∑ (−1)ⁿ⁻¹/(2n−1) (π/4)" },
              { id: "abs", label: "∑ (−1)ⁿ⁻¹/n² (ដាច់ខាត)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setAltType(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  altType === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-bold text-[#006e42] shrink-0 font-mono">
              ចំនួនតួ N = {altN}
            </span>
            <input
              type="range"
              min={1}
              max={14}
              step={1}
              value={altN}
              onChange={(e) => setAltN(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Interactive controls for Exponential Base & Tangent at (0,1) */}
      {preset === "exp-base-tangent" && (() => {
        const a = Math.max(0.25, Math.min(4.5, expBase));
        const lnA = Math.log(a);
        const isE = Math.abs(a - Math.E) < 0.04;
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={isE ? "text-[#009b5e]" : "text-[#db073d]"}>
                {isE
                  ? "ពិសេស! ត្រង់ a = e ≈ 2.718 ⇒ f'(0) = ln(e) = 1 ដូច្នេះ (eˣ)' = eˣ"
                  : `មេគុណប្រាប់ទិសត្រង់ (0, 1) គឺ f'(0) = ln(${a.toFixed(2)}) = ${lnA.toFixed(3)}`}
              </span>
              <div className="flex gap-1 text-[11px]">
                {[
                  { label: "a = 0.5", val: 0.5 },
                  { label: "a = 2", val: 2 },
                  { label: "a = e", val: Math.E },
                  { label: "a = 3", val: 3 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setExpBase(btn.val)}
                    className={`rounded-md border px-2 py-0.5 font-bold cursor-pointer ${
                      Math.abs(a - btn.val) < 0.04
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={0.4}
              max={4.0}
              step={0.02}
              value={a}
              onChange={(e) => setExpBase(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Exponential Growth & Decay */}
      {preset === "exp-growth-decay" && (() => {
        const k = decayK;
        const info =
          k > 0.04
            ? `កំណើនអ៊ិចស្ប៉ូណង់ស្យែល (k = +${k.toFixed(2)}) | ពេលទ្វេដង T₂ = ln(2)/k ≈ ${(Math.log(2) / k).toFixed(2)}`
            : k < -0.04
            ? `ដំណយចុះអ៊ិចស្ប៉ូណង់ស្យែល (k = ${k.toFixed(2)}) | ពាក់កណ្តាលជីវិត T₁/₂ = ln(2)/|k| ≈ ${(Math.log(2) / Math.abs(k)).toFixed(2)}`
            : "អត្រា k = 0 ⇒ បរិមាណថេរ y(t) = y₀ = 2";
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={k >= 0 ? "text-[#db073d]" : "text-[#006e42]"}>{info}</span>
              <div className="flex gap-1 text-[11px]">
                {[
                  { label: "ដំណយចុះ (-0.35)", val: -0.35 },
                  { label: "ថេរ (0)", val: 0 },
                  { label: "កំណើន (+0.45)", val: 0.45 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setDecayK(btn.val)}
                    className={`rounded-md border px-2 py-0.5 font-bold cursor-pointer ${
                      Math.abs(k - btn.val) < 0.03
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="range"
              min={-1.0}
              max={0.8}
              step={0.05}
              value={k}
              onChange={(e) => setDecayK(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Hyperbolic Functions */}
      {preset === "hyperbolic-functions" && (() => {
        const x0 = hypX;
        const c0 = Math.cosh(x0);
        const s0 = Math.sinh(x0);
        const t0 = Math.tanh(x0);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                រំកិល x₀៖ cosh²(x₀) − sinh²(x₀) = {(c0 * c0 - s0 * s0).toFixed(2)} | ជម្រាល cosh ត្រង់ x₀ = sinh(x₀) = {s0.toFixed(2)}
              </span>
              <span className="font-mono text-[#160002]">
                x₀ = {x0.toFixed(1)} | cosh = {c0.toFixed(2)} | sinh = {s0.toFixed(2)} | tanh = {t0.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={-1.8}
              max={1.8}
              step={0.1}
              value={x0}
              onChange={(e) => setHypX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Newton's Method */}
      {preset === "newtons-method" && (() => {
        const x1 = Math.max(0.5, Math.min(3.0, newtonX1));
        const x2 = 0.5 * (x1 + 2 / x1);
        const x3 = 0.5 * (x2 + 2 / x2);
        const err3 = Math.abs(x3 - Math.SQRT2);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#db073d]">
                រំកិលតម្លៃចាប់ផ្តើម x₁ ដើម្បីមើលបន្ទាត់ប៉ះរួមយ៉ាងលឿនទៅរក √2 ≈ 1.41421
              </span>
              <span className="font-mono text-[#160002]">
                x₁ = {x1.toFixed(2)} → x₂ = {x2.toFixed(4)} → x₃ = {x3.toFixed(5)} (|e₃| ≈ {err3.toExponential(1)})
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={3.0}
              step={0.1}
              value={x1}
              onChange={(e) => setNewtonX1(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Newton's Method Failure Cases */}
      {preset === "newton-failure-cases" && (
        <div className="space-y-1.5 px-1 text-xs">
          <div className="grid grid-cols-3 gap-1.5 text-[11px]">
            {[
              { id: "horizontal", label: "១) f'(x₁) = 0 (ប៉ះដេក)" },
              { id: "cycle", label: "២) យោលវិលជុំ (0 ↔ 1)" },
              { id: "diverge", label: "៣) រីកចេញ (∛x, xₙ₊₁=−2xₙ)" },
            ].map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setNewtonFailMode(btn.id)}
                className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                  newtonFailMode === btn.id
                    ? "border-[#db073d] bg-[#db073d] text-white"
                    : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
          <div className="rounded-lg bg-[#fff5f5] border border-[#fdbcbc] px-3 py-1.5 font-bold text-[#7e021f]">
            {newtonFailMode === "horizontal"
              ? "ត្រង់ x₁ = 1 មាន f'(1) = 0 ⇒ បន្ទាត់ប៉ះស្របនឹងអ័ក្ស Ox មិនអាចចែកនឹង 0 បានទេ!"
              : newtonFailMode === "cycle"
              ? "f(x) = x³ − 2x + 2 ចាប់ផ្តើមពី x₁ = 0 ⇒ យោល 0 → 1 → 0 → 1 រហូតមិនរួមទៅរកឫសទេ!"
              : "f(x) = ∛x មានបន្ទាត់ប៉ះឈរត្រង់ឫស 0 ⇒ xₙ₊₁ = −2xₙ រីកឆ្ងាយពី 0 ទ្វេដងរៀងរាល់ជំហាន!"}
          </div>
        </div>
      )}

      {/* Interactive controls for Work (Hooke's Law & Pumping Water) */}
      {preset === "work-spring-pump" && (() => {
        const b = Math.max(0.2, Math.min(2.5, workParam));
        const W = 0.5 * 20 * b * b;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { id: "spring", label: "រ៉ឺស័រ (ច្បាប់ហ៊ូក F = kx)" },
                  { id: "pump", label: "បូមទឹកចេញពីអាង (dW = ρg·y·dV)" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setWorkMode(btn.id)}
                    className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer ${
                      workMode === btn.id
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#005c9e]">
                {workMode === "spring"
                  ? `k = 20 N/m | x = ${b.toFixed(2)} m | W = ½kx² = ${W.toFixed(1)} J`
                  : `ជម្រៅស្រទាប់ y = ${(b * 2).toFixed(1)} m`}
              </span>
            </div>
            <input
              type="range"
              min={0.3}
              max={2.2}
              step={0.1}
              value={b}
              onChange={(e) => setWorkParam(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Hydrostatic Force & Centroid */}
      {preset === "hydrostatic-centroid" && (() => {
        const val = Math.max(0.8, Math.min(3.0, physParam));
        const yBar = (4 * val) / (3 * Math.PI);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { id: "centroid", label: "ទីប្រជុំទម្ងន់កន្លះថាស (x̄, ȳ)" },
                  { id: "hydrostatic", label: "សម្ពាធជលស្តាទិច P = ρgx" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setPhysMode(btn.id)}
                    className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer ${
                      physMode === btn.id
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#db073d]">
                {physMode === "centroid"
                  ? `កាំ R = ${val.toFixed(1)} ⇒ (x̄, ȳ) = (0, 4R/3π) ≈ (0, ${yBar.toFixed(2)})`
                  : `ជម្រៅ x = ${val.toFixed(1)} m ⇒ P = ρgx ≈ ${(9.8 * val).toFixed(1)} kPa`}
              </span>
            </div>
            <input
              type="range"
              min={0.8}
              max={3.0}
              step={0.1}
              value={val}
              onChange={(e) => setPhysParam(parseFloat(e.target.value))}
              className="w-full accent-[#0085dd] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Conic Sections Lab */}
      {preset === "conic-sections-lab" && (() => {
        const minP = conicMode === "parabola" ? 0.5 : conicMode === "ellipse" ? 1.0 : 0.8;
        const maxP = conicMode === "parabola" ? 2.0 : conicMode === "ellipse" ? 2.8 : 2.5;
        const val = Math.max(minP, Math.min(maxP, conicParam));
        let readout = "";
        if (conicMode === "parabola") {
          readout = `p = ${val.toFixed(2)} | កំណុំ F(0, ${val.toFixed(2)}) | បន្ទាត់ប្រាប់ទិស y = -${val.toFixed(2)} | e = 1`;
        } else if (conicMode === "ellipse") {
          const a = 3;
          const c = Math.sqrt(Math.max(0, a * a - val * val));
          readout = `a = 3, b = ${val.toFixed(2)} | c = ${c.toFixed(2)} | អ៊ិចសង់ទ្រីស៊ីតេ e = ${(c / a).toFixed(2)} < 1`;
        } else {
          const a = 1.5;
          const c = Math.sqrt(a * a + val * val);
          readout = `a = 1.5, b = ${val.toFixed(2)} | c = ${c.toFixed(2)} | អ៊ិចសង់ទ្រីស៊ីតេ e = ${(c / a).toFixed(2)} > 1`;
        }
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { id: "parabola", label: "ប៉ារ៉ាបូល (x²=4py)", defVal: 1.2 },
                  { id: "ellipse", label: "អេលីប (x²/a²+y²/b²=1)", defVal: 2.0 },
                  { id: "hyperbola", label: "អ៊ីពែបូល (x²/a²−y²/b²=1)", defVal: 1.5 },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => {
                      setConicMode(btn.id);
                      setConicParam(btn.defVal);
                    }}
                    className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                      conicMode === btn.id
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#005c9e]">{readout}</span>
            </div>
            <input
              type="range"
              min={minP}
              max={maxP}
              step={0.05}
              value={val}
              onChange={(e) => setConicParam(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Polar Conics & Eccentricity */}
      {preset === "polar-conics-eccentricity" && (() => {
        const e = Math.max(0.2, Math.min(2.0, polarConicE));
        const isPara = Math.abs(e - 1) <= 0.02;
        const kindLabel = isPara
          ? "ប៉ារ៉ាបូល (e = 1)"
          : e < 1
          ? "អេលីប (0 < e < 1)"
          : "អ៊ីពែបូល (e > 1)";
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { label: "e = 0.5 អេលីប", val: 0.5 },
                  { label: "e = 1.0 ប៉ារ៉ាបូល", val: 1.0 },
                  { label: "e = 1.5 អ៊ីពែបូល", val: 1.5 },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setPolarConicE(btn.val)}
                    className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                      Math.abs(e - btn.val) < 0.03
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#db073d]">
                {kindLabel} | |PF| / |Pl| = e = {e.toFixed(2)} (d = 2)
              </span>
            </div>
            <input
              type="range"
              min={0.2}
              max={2.0}
              step={0.05}
              value={e}
              onChange={(eObj) => setPolarConicE(parseFloat(eObj.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Power Series Convergence Lab */}
      {preset === "power-series-convergence-lab" && (() => {
        const N = Math.max(1, Math.min(12, psDegree));
        const xTest = 0.7;
        let approx = 0;
        if (psMode === "geom") {
          for (let k = 0; k <= N; k++) approx += Math.pow(xTest, k);
        } else {
          for (let k = 0; k <= N; k++) {
            approx += ((k % 2 === 0 ? 1 : -1) * Math.pow(xTest, 2 * k + 1)) / (2 * k + 1);
          }
        }
        const exact = psMode === "geom" ? 1 / (1 - xTest) : Math.atan(xTest);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { id: "geom", label: "1/(1−x) = ∑ xⁿ" },
                  { id: "arctan", label: "arctan(x) = ∑ (−1)ⁿ x²ⁿ⁺¹/(2n+1)" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setPsMode(btn.id)}
                    className={`rounded-lg border px-2 py-1 font-bold cursor-pointer ${
                      psMode === btn.id
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#005c9e]">
                N = {N} | ត្រង់ x = 0.7: S_N = {approx.toFixed(4)} vs ពិត = {exact.toFixed(4)}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={12}
              step={1}
              value={N}
              onChange={(e) => setPsDegree(parseInt(e.target.value, 10))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Power Series Interval Diagram */}
      {preset === "power-series-interval-diagram" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-1 text-[11px]">
          {[
            { id: "open", label: "∑ xⁿ : (-1, 1)" },
            { id: "left-closed", label: "∑ xⁿ/n : [-1, 1)" },
            { id: "right-closed", label: "∑ (-1)ⁿxⁿ/n : (-1, 1]" },
            { id: "closed", label: "∑ xⁿ/n² : [-1, 1]" },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setPsIntervalCase(btn.id)}
              className={`rounded-lg border px-2 py-1.5 font-bold transition cursor-pointer ${
                psIntervalCase === btn.id
                  ? "border-[#db073d] bg-[#db073d] text-white"
                  : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      )}

      {/* Interactive controls for Taylor Polynomial Lab */}
      {preset === "taylor-poly-lab" && (() => {
        const fact = (k) => {
          let r = 1;
          for (let i = 2; i <= k; i++) r *= i;
          return r;
        };
        const n = Math.max(1, Math.min(11, taylorDeg));
        const xTest = 1.5;
        let tApprox = 0;
        if (taylorFn === "sin") {
          for (let k = 0; 2 * k + 1 <= n; k++) {
            const p = 2 * k + 1;
            tApprox += ((k % 2 === 0 ? 1 : -1) * Math.pow(xTest, p)) / fact(p);
          }
        } else if (taylorFn === "cos") {
          for (let k = 0; 2 * k <= n; k++) {
            const p = 2 * k;
            tApprox += ((k % 2 === 0 ? 1 : -1) * Math.pow(xTest, p)) / fact(p);
          }
        } else {
          for (let k = 0; k <= n; k++) {
            tApprox += Math.pow(xTest, k) / fact(k);
          }
        }
        const fExact =
          taylorFn === "sin"
            ? Math.sin(xTest)
            : taylorFn === "cos"
            ? Math.cos(xTest)
            : Math.exp(xTest);
        const err = Math.abs(fExact - tApprox);
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <div className="flex gap-1.5 text-[11px]">
                {[
                  { id: "sin", label: "sin(x)" },
                  { id: "cos", label: "cos(x)" },
                  { id: "exp", label: "eˣ" },
                ].map((btn) => (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setTaylorFn(btn.id)}
                    className={`rounded-lg border px-2.5 py-1 font-bold cursor-pointer ${
                      taylorFn === btn.id
                        ? "border-[#db073d] bg-[#db073d] text-white"
                        : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
              <span className="font-mono text-[#005c9e]">
                ដឺក្រេ n = {n} | ត្រង់ x = 1.5: |f − Tₙ| ≈ {err.toExponential(2)}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={11}
              step={1}
              value={n}
              onChange={(e) => setTaylorDeg(parseInt(e.target.value, 10))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Taylor Remainder Bound */}
      {preset === "taylor-remainder-bound" && (() => {
        const x0 = Math.max(-1.8, Math.min(1.8, taylorRemX));
        const fVal = Math.sin(x0);
        const tVal = x0 - (x0 * x0 * x0) / 6;
        const actual = Math.abs(fVal - tVal);
        const bound = Math.pow(Math.abs(x0), 4) / 24;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#006e42]">
                រំកិល x₀៖ |R₃(x₀)| ពិត = {actual.toFixed(5)} ≤ គោលទាល់ Taylor |x₀|⁴/24 = {bound.toFixed(5)}
              </span>
              <span className="font-mono text-[#160002]">
                x₀ = {x0.toFixed(1)}
              </span>
            </div>
            <input
              type="range"
              min={-1.8}
              max={1.8}
              step={0.1}
              value={x0}
              onChange={(e) => setTaylorRemX(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive slider for L'Hôpital's Rule */}
      {preset === "lhopital-ratio" && (() => {
        const fx = Math.sin(2 * lhopX);
        const gx = Math.log(1 + lhopX);
        const ratio = fx / gx;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#009b5e]">
                រំកិល x → 0 ដើម្បីមើល f(x)/g(x) ខិតទៅរក f'(0)/g'(0) = 2
              </span>
              <span className="font-mono text-[#160002]">
                x = {lhopX.toFixed(2)} | sin(2x)/ln(1+x) = {ratio.toFixed(3)}
              </span>
            </div>
            <input
              type="range"
              min={0.02}
              max={1.0}
              step={0.02}
              value={lhopX}
              onChange={(e) => setLhopX(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive slider for Optimization Fence */}
      {preset === "optimization-box" && (() => {
        const yLen = 40 - 2 * optX;
        const area = optX * yLen;
        const isMax = optX === 10;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={isMax ? "text-[#009b5e]" : "text-[#db073d]"}>
                {isMax
                  ? "អតិបរមាដាច់ខាត! A'(10) = 0 ⇒ A_max = 200 m²"
                  : "រំកិលទទឹង x ដើម្បីស្វែងរកផ្ទៃដីធំបំផុត (របងសរុប 40 m)"}
              </span>
              <span className="font-mono text-[#160002]">
                x = {optX} m | y = {yLen} m | A = {area} m²
              </span>
            </div>
            <input
              type="range"
              min={2}
              max={18}
              step={1}
              value={optX}
              onChange={(e) => setOptX(parseInt(e.target.value, 10))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Monotonicity & Concavity */}
      {preset === "monotonicity-concavity" && (() => {
        const m1 = 3 * curveX * curveX - 6 * curveX;
        const m2 = 6 * curveX - 6;
        const monoLabel =
          Math.abs(m1) < 0.08 ? "f' = 0 (បរមា)" : m1 > 0 ? "f' > 0 (កើន)" : "f' < 0 (ចុះ)";
        const concLabel =
          Math.abs(m2) < 0.08
            ? "f'' = 0 (ចំណុចរបត់!)"
            : m2 > 0
            ? "f'' > 0 (ផតឡើងលើ ∪)"
            : "f'' < 0 (ផតចុះក្រោម ∩)";
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className="text-[#9c0329]">
                x₀ = {curveX.toFixed(2)} • {monoLabel} • {concLabel}
              </span>
              <span className="font-mono text-[#160002]">
                f' = {m1.toFixed(2)} | f'' = {m2.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={-0.9}
              max={2.9}
              step={0.05}
              value={curveX}
              onChange={(e) => setCurveX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: "Max (0, 2)", val: 0 },
                { label: "ចំណុចរបត់ I(1, 0)", val: 1 },
                { label: "Min (2, -2)", val: 2 },
              ].map((btn) => (
                <button
                  key={btn.val}
                  type="button"
                  onClick={() => setCurveX(btn.val)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                    Math.abs(curveX - btn.val) < 0.03
                      ? "border-[#db073d] bg-[#db073d] text-white"
                      : "border-[#ffd3d2] bg-white text-[#47010d] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive step toggle for Rational Curve Sketching */}
      {preset === "curve-sketch-rational" && (
        <div className="grid grid-cols-3 gap-1.5 px-1 text-[11px]">
          {[
            { step: 1, label: "១. អាស៊ីមតូត" },
            { step: 2, label: "២. ចំណុចបរមា" },
            { step: 3, label: "៣. ខ្សែកោងពេញ" },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setSketchStep(item.step)}
              className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                sketchStep === item.step
                  ? "border-[#db073d] bg-[#db073d] text-white"
                  : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}


      {/* Interactive controls for Rolle's Theorem */}
      {preset === "rolle-theorem" && (() => {
        const m = 3 - rolleX;
        const isFlat = Math.abs(m) < 0.08;
        return (
          <div className="space-y-1.5 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={isFlat ? "text-[#009b5e]" : "text-[#db073d]"}>
                {isFlat
                  ? "បន្ទាត់ប៉ះដេក! f'(3) = 0 (ទ្រឹស្តីបទ Rolle)"
                  : "រំកិល x₀ ក្នុង (1, 5) ដើម្បីរកចំណុច c ដែល f'(c) = 0"}
              </span>
              <span className="font-mono text-[#160002]">
                x₀ = {rolleX.toFixed(2)} | f'(x₀) = {m.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={1.1}
              max={4.9}
              step={0.05}
              value={rolleX}
              onChange={(e) => setRolleX(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Mean Value Theorem */}
      {preset === "mvt-theorem" && (() => {
        const m = 1 / Math.sqrt(mvtX);
        const isParallel = Math.abs(m - 1) < 0.06;
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={isParallel ? "text-[#009b5e]" : "text-[#db073d]"}>
                {isParallel
                  ? "បន្ទាត់ប៉ះស្របនឹងបន្ទាត់កាត់ AB! f'(1) = 1 = m_AB"
                  : "រំកិល x₀ ដើម្បីរកចំណុច c ដែល f'(c) = m_AB = 1"}
              </span>
              <span className="font-mono text-[#160002]">
                x₀ = {mvtX.toFixed(2)} | f'(x₀) = {m.toFixed(2)} | m_AB = 1.00
              </span>
            </div>
            <input
              type="range"
              min={0.25}
              max={3.8}
              step={0.05}
              value={mvtX}
              onChange={(e) => setMvtX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
        );
      })()}

      {/* Interactive controls for Extrema Local vs Global */}
      {preset === "extrema-local-global" && (() => {
        const y0 = 0.5 * (extremaX * extremaX * extremaX - 3 * extremaX) + 1;
        const m = 1.5 * (extremaX * extremaX - 1);
        const isFlat = Math.abs(m) < 0.08;
        return (
          <div className="space-y-2 px-1 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span className={isFlat ? "text-[#009b5e]" : "text-[#db073d]"}>
                {isFlat
                  ? "បន្ទាត់ប៉ះដេក! f'(x₀) ≈ 0 (ទ្រឹស្តីបទ Fermat)"
                  : "រំកិល x₀ ដើម្បីមើលមេគុណប្រាប់ទិសបន្ទាត់ប៉ះ f'(x₀)"}
              </span>
              <span className="font-mono text-[#160002]">
                x₀ = {extremaX.toFixed(2)} | f(x₀) = {y0.toFixed(2)} | f'(x₀) = {m.toFixed(2)}
              </span>
            </div>
            <input
              type="range"
              min={-2.0}
              max={2.2}
              step={0.05}
              value={extremaX}
              onChange={(e) => setExtremaX(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { label: "ចុងឆ្វេង x = -2.0", val: -2.0 },
                { label: "អតិបរមាធៀប x = -1", val: -1.0 },
                { label: "អប្បបរមាធៀប x = 1", val: 1.0 },
                { label: "ចុងស្តាំ x = 2.2", val: 2.2 },
              ].map((btn) => (
                <button
                  key={btn.val}
                  type="button"
                  onClick={() => setExtremaX(btn.val)}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-bold transition ${
                    Math.abs(extremaX - btn.val) < 0.03
                      ? "border-[#db073d] bg-[#db073d] text-white"
                      : "border-[#ffd3d2] bg-white text-[#47010d] hover:bg-[#ffe9e8]"
                  }`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Interactive toggle for Fermat Counterexamples */}
      {preset === "fermat-counterexample" && (
        <div className="flex items-center gap-2 px-1 text-xs">
          <button
            type="button"
            onClick={() => setFermatMode("cubic")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              fermatMode === "cubic"
                ? "border-[#db073d] bg-[#db073d] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            f(x) = x³ : f'(0) = 0 តែគ្មានបរមា
          </button>
          <button
            type="button"
            onClick={() => setFermatMode("corner")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              fermatMode === "corner"
                ? "border-[#0097a8] bg-[#0097a8] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            f(x) = |x| : មានអប្បបរមា តែគ្មាន f'(0)
          </button>
        </div>
      )}

      {/* Interactive candidate selector for Closed Interval Method */}
      {preset === "closed-interval-method" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-1 text-[11px]">
          {[
            { idx: 0, label: "x = 0 → -1 (Min ដាច់ខាត)" },
            { idx: 1, label: "x = 1 → 4 (Max ធៀប)" },
            { idx: 2, label: "x = 2 → 3 (Min ធៀប)" },
            { idx: 3, label: "x = 3 → 8 (Max ដាច់ខាត)" },
          ].map((item) => (
            <button
              key={item.idx}
              type="button"
              onClick={() => setIntervalIdx(item.idx)}
              className={`rounded-lg border px-2 py-1.5 font-bold transition ${
                intervalIdx === item.idx
                  ? "border-[#db073d] bg-[#db073d] text-white"
                  : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}


      {/* Interactive slider for Secant -> Tangent */}
      {preset === "secant-to-tangent" && (
        <div className="space-y-1.5 px-1 text-xs">
          <div className="flex justify-between font-bold text-[#009b5e]">
            <span>រំកិល h → 0 ដើម្បីមើលបន្ទាត់កាត់រំកិលទៅបន្ទាត់ប៉ះ</span>
            <span className="font-mono">
              h = {secantH.toFixed(2)} | m = {(2 + secantH).toFixed(2)}
            </span>
          </div>
          <input
            type="range"
            min={0.05}
            max={1.8}
            step={0.05}
            value={secantH}
            onChange={(e) => setSecantH(parseFloat(e.target.value))}
            className="w-full accent-[#009b5e] cursor-pointer"
          />
        </div>
      )}

      {/* Toggle for Non-differentiable Cases */}
      {preset === "non-diff-corner" && (
        <div className="flex items-center gap-2 px-1 text-xs">
          <button
            type="button"
            onClick={() => setNonDiffMode("corner")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              nonDiffMode === "corner"
                ? "border-[#db073d] bg-[#db073d] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            ចំណុចមុំ f(x) = |x|
          </button>
          <button
            type="button"
            onClick={() => setNonDiffMode("vertical")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              nonDiffMode === "vertical"
                ? "border-[#0097a8] bg-[#0097a8] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            បន្ទាត់ប៉ះឈរ ∛x
          </button>
        </div>
      )}

      {/* Step selector for Example Parabola Construction */}
      {preset === "example-parabola-steps" && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 px-1 text-[11px]">
          {[
            { step: 1, label: "១. y = x²" },
            { step: 2, label: "២. (x - 1)²" },
            { step: 3, label: "៣. -2(x - 1)²" },
            { step: 4, label: "៤. -2(x - 1)² + 3" },
          ].map((item) => (
            <button
              key={item.step}
              type="button"
              onClick={() => setParabolaStep(item.step)}
              className={`rounded-lg border px-2 py-1.5 font-mono font-bold transition ${
                parabolaStep === item.step
                  ? "border-[#db073d] bg-[#db073d] text-white shadow-2xs"
                  : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}


      {/* Toggle for Absolute Value Transformation */}
      {preset === "graph-abs-transform" && (
        <div className="flex items-center gap-2 px-1 text-xs">
          <button
            type="button"
            onClick={() => setAbsMode("outer")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              absMode === "outer"
                ? "border-[#db073d] bg-[#db073d] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            y = |f(x)|
          </button>
          <button
            type="button"
            onClick={() => setAbsMode("inner")}
            className={`flex-1 rounded-lg border px-2.5 py-1.5 font-bold transition ${
              absMode === "inner"
                ? "border-[#009b5e] bg-[#009b5e] text-white"
                : "border-[#ffd3d2] bg-white text-[#160002] hover:bg-[#ffe9e8]"
            }`}
          >
            y = f(|x|)
          </button>
        </div>
      )}

      {/* Mini interactive slider for Graph Scaling */}
      {preset === "graph-scaling" && (
        <div className="space-y-1.5 px-1 text-xs">
          <div className="flex justify-between font-bold text-[#7e021f]">
            <span>កែតម្រូវមេគុណ c</span>
            <span className="font-mono">c = {scaleC.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min={0.5}
            max={2.5}
            step={0.25}
            value={scaleC}
            onChange={(e) => setScaleC(parseFloat(e.target.value))}
            className="w-full accent-[#db073d] cursor-pointer"
          />
          <div className="flex flex-wrap gap-3 text-[11px] font-bold">
            <span className="text-[#0085dd]">--- sin(x) ដើម</span>
            <span className="text-[#db073d]">— c·sin(x) (ពង្រីក/បង្រួមឈរ)</span>
            <span className="text-[#009b5e]">— sin(c·x) (បង្រួម/ពង្រួមដេក)</span>
          </div>
        </div>
      )}

      {/* Mini interactive sliders for Graph Shifting */}
      {preset === "graph-shift-scale" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 px-1 text-xs">
          <div>
            <div className="flex justify-between font-bold text-[#db073d]">
              <span>រំកិលដេក h (ឆ្វេង/ស្តាំ)</span>
              <span className="font-mono">h = {shiftH.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.5}
              value={shiftH}
              onChange={(e) => setShiftH(parseFloat(e.target.value))}
              className="w-full accent-[#db073d] cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between font-bold text-[#009b5e]">
              <span>រំកិលឈរ k (ឡើង/ចុះ)</span>
              <span className="font-mono">k = {shiftK.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2}
              max={3}
              step={0.5}
              value={shiftK}
              onChange={(e) => setShiftK(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Mini interactive slider for Linear Slope */}
      {preset === "linear-slope" && (
        <div className="flex items-center gap-3 px-1 text-xs">
          <div className="flex-1">
            <div className="flex justify-between font-bold text-[#0085dd]">
              <span>កែតម្រូវមេគុណប្រាប់ទិស m (b = 1)</span>
              <span className="font-mono">m = {slope.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2.5}
              max={2.5}
              step={0.5}
              value={slope}
              onChange={(e) => setSlope(parseFloat(e.target.value))}
              className="w-full accent-[#0085dd] cursor-pointer"
            />
          </div>
          <div className="rounded-lg bg-[#e8f4fd] border border-[#b6dcf8] px-3 py-1.5 font-bold text-[#005c9e]">
            {slope > 0 ? "អនុគមន៍កើន" : slope < 0 ? "អនុគមន៍ចុះ" : "បន្ទាត់ដេក (ថេរ)"}
          </div>
        </div>
      )}

      {/* Mini interactive slider for Vertical Line Test */}
      {preset === "vertical-line-pass" && (
        <div className="flex items-center gap-3 px-1 text-xs">
          <div className="flex-1">
            <div className="flex justify-between font-bold text-[#009b5e]">
              <span>រំកិលបន្ទាត់ឈរ x = c</span>
              <span className="font-mono">x = {lineX.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min={-2.2}
              max={2.2}
              step={0.1}
              value={lineX}
              onChange={(e) => setLineX(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
          <div className="rounded-lg bg-[#e7f7f0] border border-[#b3e6d1] px-3 py-1.5 font-bold text-[#006e42]">
            កាត់តែ 1 ចំណុច (f({lineX.toFixed(1)}) = {(lineX * lineX - 1).toFixed(2)})
          </div>
        </div>
      )}

      {/* Mini interactive sliders on the epsilon-delta slide */}
      {preset === "epsilon-delta" && (
        <div className="grid grid-cols-2 gap-3 px-1 text-xs">
          <div>
            <div className="flex justify-between font-bold text-[#009b5e]">
              <span>ε (Y-band)</span>
              <span className="font-mono">{epsilon.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.15}
              max={1.2}
              step={0.05}
              value={epsilon}
              onChange={(e) => setEpsilon(parseFloat(e.target.value))}
              className="w-full accent-[#009b5e] cursor-pointer"
            />
          </div>
          <div>
            <div className="flex justify-between font-bold text-[#0097a8]">
              <span>δ (X-band)</span>
              <span className="font-mono">{delta.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min={0.1}
              max={1.0}
              step={0.05}
              value={delta}
              onChange={(e) => setDelta(parseFloat(e.target.value))}
              className="w-full accent-[#0097a8] cursor-pointer"
            />
          </div>
        </div>
      )}

      {/* Mini interactive slider on the epsilon-N slide */}
      {preset === "epsilon-n" && (() => {
        const eps = Math.max(0.3, Math.min(1.2, epsilon));
        const N = 3 / eps;
        return (
          <div className="grid grid-cols-2 gap-3 items-center px-1 text-xs">
            <div>
              <div className="flex justify-between font-bold text-[#009b5e]">
                <span>ε (គម្លាតលម្អៀងលើ Y)</span>
                <span className="font-mono">{eps.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1.2}
                step={0.05}
                value={eps}
                onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                className="w-full accent-[#009b5e] cursor-pointer"
              />
            </div>
            <div className="rounded-lg bg-[#ffe9e8] border border-[#fdbcbc] px-3 py-1.5 text-center font-bold text-[#9c0329]">
              តម្លៃគោល N = 3 / ε = <span className="font-mono">{N.toFixed(2)}</span>
            </div>
          </div>
        );
      })()}

      {captionKh && !(isVector && isCompact) && (
        <p className="text-[11px] sm:text-xs font-medium text-[#620116] dark:text-[#d8a7b1] text-center leading-relaxed px-1">
          {captionKh}
        </p>
      )}
    </div>

    {!isInModal && isPopupOpen && typeof document !== "undefined" &&
      createPortal(
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#12080b]/80 backdrop-blur-xs p-3 sm:p-6 animate-fade-fast"
          onClick={() => setIsPopupOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="ក្រាបអន្តរកម្មទំហំធំ"
        >
          <div
            className="surface-card-elevated relative w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-3xl p-4 sm:p-6 animate-panel-enter"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-[#160002]/[0.08] dark:border-white/10">
              <div className="text-sm sm:text-base font-bold text-[#160002] dark:text-[#fbecee]">
                ក្រាបអន្តរកម្ម (ទំហំធំ)
              </div>
              <button
                type="button"
                onClick={() => setIsPopupOpen(false)}
                aria-label="បិទផ្ទាំងពង្រីកក្រាប"
                className="inline-flex items-center gap-1 rounded-xl border border-[#160002]/15 dark:border-white/20 bg-white dark:bg-white/10 px-3 py-1.5 text-xs font-bold text-[#160002] dark:text-[#fbecee] hover:border-[#db073d] hover:bg-[#db073d] hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
                <span>បិទ</span>
              </button>
            </div>
            <SlideGraph
              visualGraph={visualGraph}
              height={
                typeof window !== "undefined"
                  ? Math.min(460, Math.max(200, window.innerHeight - 170))
                  : 420
              }
              isInModal={true}
            />
          </div>
        </div>,
        document.fullscreenElement || document.body
      )}
    </>
  );
}
