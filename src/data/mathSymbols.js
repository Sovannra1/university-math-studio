/**
 * Mathematical Notation & Symbols Reference
 * - Sets & Intervals follow English/International standard as primary: (a, b), [a, b], [a, b), (a, b]
 *   with a helpful note for equivalent French bracket notation ]a, b[.
 * - Organized into universal common groups + subject-specific groups.
 */

export const COMMON_SYMBOL_GROUPS = [
  {
    id: "sets-intervals",
    titleKh: "សំណុំចំនួន និងចន្លោះ",
    titleEn: "Sets & Intervals",
    noteKh:
      "ចំណាំ៖ ក្នុងប្រព័ន្ធមេរៀននេះ យើងប្រើទម្រង់ចន្លោះអង់គ្លេស (a, b), [a, b) ជាគោល (សមមូលនឹងទម្រង់បារាំង ]a, b[, [a, b[ ក្នុងឯកសារខ្លះ)។",
    items: [
      {
        symbol: "$\\mathbb{N}, \\; \\mathbb{N}^*$",
        nameKh: "សំណុំចំនួនគត់ធម្មជាតិ",
        meaningKh: "$\\mathbb{N} = \\{0, 1, 2, \\dots\\}$ និង $\\mathbb{N}^* = \\{1, 2, 3, \\dots\\}$",
        example: "$n \\in \\mathbb{N}^*$",
      },
      {
        symbol: "$\\mathbb{Z}$",
        nameKh: "សំណុំចំនួនគត់រ៉ឺឡាទីប",
        meaningKh: "$\\{\\dots, -2, -1, 0, 1, 2, \\dots\\}$",
        example: "$k \\in \\mathbb{Z}$",
      },
      {
        symbol: "$\\mathbb{Q}$",
        nameKh: "សំណុំចំនួនសនិទាន",
        meaningKh: "ចំនួនអាចសរសេរជាប្រភាគ $\\frac{p}{q}$ ($p \\in \\mathbb{Z}, q \\in \\mathbb{N}^*$)",
        example: "$\\frac{3}{4} \\in \\mathbb{Q}$",
      },
      {
        symbol: "$\\mathbb{R}, \\; \\mathbb{R}^*$",
        nameKh: "សំណុំចំនួនពិត",
        meaningKh: "$\\mathbb{R} = (-\\infty, +\\infty)$ និង $\\mathbb{R}^* = \\mathbb{R} \\setminus \\{0\\}$",
        example: "$x \\in \\mathbb{R}$",
      },
      {
        symbol: "$\\mathbb{C}$",
        nameKh: "សំណុំចំនួនកុំផ្លិច",
        meaningKh: "ចំនួនទម្រង់ $a + bi$ ដែល $a, b \\in \\mathbb{R}, \\; i^2 = -1$",
        example: "$z = 2 + 3i \\in \\mathbb{C}$",
      },
      {
        symbol: "$(a, b)$",
        nameKh: "ចន្លោះបើក (Open Interval)",
        meaningKh: "$\\{x \\in \\mathbb{R} \\mid a < x < b\\}$ (សមមូលនឹង $]a, b[$)",
        example: "$x \\in (0, +\\infty)$",
      },
      {
        symbol: "$[a, b]$",
        nameKh: "ចន្លោះបិទ (Closed Interval)",
        meaningKh: "$\\{x \\in \\mathbb{R} \\mid a \\le x \\le b\\}$",
        example: "$x \\in [-1, 1]$",
      },
      {
        symbol: "$[a, b), \\; (a, b]$",
        nameKh: "ចន្លោះកន្លះបើក / កន្លះបិទ",
        meaningKh: "$a \\le x < b$ ឬ $a < x \\le b$ (សមមូលនឹង $[a, b[$ ឬ $]a, b]$)",
        example: "$x \\in [0, +\\infty)$",
      },
      {
        symbol: "$\\in, \\; \\notin$",
        nameKh: "ជាធាតុ / មិនមែនជាធាតុ",
        meaningKh: "បង្ហាញថាធាតុមួយស្ថិតក្នុង ឬមិនស្ថិតក្នុងសំណុំ",
        example: "$2 \\in \\mathbb{R}, \\; 0 \\notin \\mathbb{R}^*$",
      },
      {
        symbol: "$\\subset, \\; \\subseteq$",
        nameKh: "សំណុំរង (Subset)",
        meaningKh: "គ្រប់ធាតុនៃសំណុំទី ១ ស្ថិតក្នុងសំណុំទី ២",
        example: "$\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$",
      },
      {
        symbol: "$\\cup, \\; \\cap, \\; \\setminus$",
        nameKh: "ប្រជុំ ប្រសព្វ និងផលដកសំណុំ",
        meaningKh: "$A \\cup B$ (ឬ), $A \\cap B$ (និង), $A \\setminus B$ (ដកចេញ)",
        example: "$\\mathbb{R} \\setminus \\{1\\} = (-\\infty, 1) \\cup (1, +\\infty)$",
      },
      {
        symbol: "$\\emptyset$",
        nameKh: "សំណុំទទេ (Empty Set)",
        meaningKh: "សំណុំដែលគ្មានធាតុណាមួយសោះ",
        example: "$S = \\emptyset$",
      },
    ],
  },
  {
    id: "logic-general",
    titleKh: "តក្កវិទ្យា និងសញ្ញាទូទៅ",
    titleEn: "Logic & General Symbols",
    items: [
      {
        symbol: "$\\forall$",
        nameKh: "ចំពោះគ្រប់ (For all)",
        meaningKh: "បរិមាណករសកល — ពិតសម្រាប់គ្រប់តម្លៃក្នុងសំណុំ",
        example: "$\\forall x \\in \\mathbb{R}, \\; x^2 \\ge 0$",
      },
      {
        symbol: "$\\exists, \\; \\exists!$",
        nameKh: "មានយ៉ាងតិចមួយ / មានតែមួយគត់",
        meaningKh: "បរិមាណករអត្ថិភាព ($\\exists!$: មានតែមួយគត់)",
        example: "$\\exists! x \\in \\mathbb{R} : 2x = 6$",
      },
      {
        symbol: "$\\implies$",
        nameKh: "នាំឱ្យ (Implies)",
        meaningKh: "បើ $P$ ពិត នោះ $Q$ ពិត",
        example: "មានដេរីវេ $\\implies$ ជាប់",
      },
      {
        symbol: "$\\iff$",
        nameKh: "លុះត្រាតែ / សមមូល (If and only if)",
        meaningKh: "សមមូលតក្កវិទ្យាទាំងពីរទិសដៅ",
        example: "$x^2 = 4 \\iff x = \\pm 2$",
      },
      {
        symbol: "$:=, \\; \\equiv$",
        nameKh: "កំណត់ដោយ / ដូចគ្នាទាំងស្រុង",
        meaningKh: "ប្រើសម្រាប់កំណត់និយមន័យ ឬអត្តសញ្ញាណ",
        example: "$f(x) := x^2 + 1$",
      },
      {
        symbol: "$\\approx, \\; \\neq$",
        nameKh: "ប្រហែលស្មើ / ខុសពី",
        meaningKh: "តម្លៃប្រហែល និងវិសមភាពខុសគ្នា",
        example: "$\\pi \\approx 3.1416, \\; x \\neq 0$",
      },
      {
        symbol: "$|x|$",
        nameKh: "តម្លៃដាច់ខាត (Absolute Value)",
        meaningKh: "ចម្ងាយពី $x$ ទៅ $0$ លើបន្ទាត់ចំនួនពិត",
        example: "$|x| < 1 \\iff -1 < x < 1$",
      },
      {
        symbol: "$\\sum, \\; \\prod$",
        nameKh: "ផលបូក និងផលគុណស៊េរី",
        meaningKh: "$\\sum_{k=1}^n a_k$ (ផលបូក) និង $\\prod_{k=1}^n a_k$ (ផលគុណ)",
        example: "$\\sum_{k=1}^n k = \\frac{n(n+1)}{2}$",
      },
    ],
  },
];

export const SUBJECT_SYMBOL_GROUPS = {
  calculus: [
    {
      id: "calc-functions-limits",
      titleKh: "អនុគមន៍ លីមីត និងភាពជាប់",
      titleEn: "Functions, Limits & Continuity",
      items: [
        {
          symbol: "$D_f, \\; \\mathcal{C}_f$",
          nameKh: "ដែនកំណត់ និងខ្សែកោងតាង",
          meaningKh: "$D_f$ ជាដែនកំណត់នៃ $f$ និង $\\mathcal{C}_f$ ជាក្រាបនៃ $f$",
          example: "$D_f = [0, +\\infty)$",
        },
        {
          symbol: "$g \\circ f$",
          nameKh: "អនុគមន៍បណ្តាក់ (Composition)",
          meaningKh: "$(g \\circ f)(x) = g(f(x))$",
          example: "$(g \\circ f)'(x) = g'(f(x))f'(x)$",
        },
        {
          symbol: "$f^{-1}$",
          nameKh: "អនុគមន៍ច្រាស (Inverse Function)",
          meaningKh: "$y = f(x) \\iff x = f^{-1}(y)$ (មិនមែន $\\frac{1}{f(x)}$ ទេ!)",
          example: "$\\arcsin = \\sin^{-1}$",
        },
        {
          symbol: "$\\lim_{x \\to a} f(x)$",
          nameKh: "លីមីតត្រង់ $a$",
          meaningKh: "តម្លៃដែល $f(x)$ ខិតទៅរកពេល $x$ ខិតជិត $a$",
          example: "$\\lim_{x \\to 0} \\frac{\\sin x}{x} = 1$",
        },
        {
          symbol: "$x \\to a^-, \\; x \\to a^+$",
          nameKh: "លីមីតខាងឆ្វេង និងខាងស្តាំ",
          meaningKh: "$x$ ខិតជិត $a$ ដោយ $x < a$ ($a^-$) ឬ $x > a$ ($a^+$)",
          example: "$\\lim_{x \\to 0^+} \\frac{1}{x} = +\\infty$",
        },
        {
          symbol: "$\\pm\\infty$",
          nameKh: "អនន្ត (Infinity)",
          meaningKh: "តម្លៃធំ ឬតូចឥតដែនកំណត់ (មិនមែនជាចំនួនពិតទេ)",
          example: "$x \\to +\\infty$",
        },
      ],
    },
    {
      id: "calc-derivatives",
      titleKh: "ដេរីវេ និងឌីផេរ៉ង់ស្យែល",
      titleEn: "Derivatives & Differentials",
      items: [
        {
          symbol: "$f'(x), \\; y'$",
          nameKh: "ដេរីវេទី ១ (Lagrange)",
          meaningKh: "អត្រាបម្រែបម្រួលខណៈ ឬមេគុណប្រាប់ទិសបន្ទាត់ប៉ះ",
          example: "$(x^3)' = 3x^2$",
        },
        {
          symbol: "$\\frac{dy}{dx}, \\; \\frac{df}{dx}$",
          nameKh: "ដេរីវេទី ១ (Leibniz)",
          meaningKh: "បញ្ជាក់ច្បាស់ពីដេរីវេនៃ $y$ ធៀបនឹងអថេរ $x$",
          example: "$\\frac{dy}{dx} = \\frac{dy}{du} \\cdot \\frac{du}{dx}$",
        },
        {
          symbol: "$f''(x), \\; f^{(n)}(x)$",
          nameKh: "ដេរីវេទី ២ និងលំដាប់ $n$",
          meaningKh: "ដេរីវេបន្តបន្ទាប់នៃ $f$ ចំនួន $2$ ឬ $n$ ដង",
          example: "$f''(x) = \\frac{d^2y}{dx^2}$",
        },
        {
          symbol: "$f'_-(x_0), \\; f'_+(x_0)$",
          nameKh: "ដេរីវេខាងឆ្វេង និងខាងស្តាំ",
          meaningKh: "លីមីតផលធៀបកំណើនខាងឆ្វេង ($x \\to x_0^-$) និងខាងស្តាំ ($x \\to x_0^+$)",
          example: "$f'_-(0) = -1, \\; f'_+(0) = 1$",
        },
        {
          symbol: "$\\Delta x, \\; \\Delta y$",
          nameKh: "កំណើន (Increment)",
          meaningKh: "$\\Delta x = x_2 - x_1$ និង $\\Delta y = f(x_2) - f(x_1)$",
          example: "$m_{\\text{sec}} = \\frac{\\Delta y}{\\Delta x}$",
        },
        {
          symbol: "$\\frac{\\partial f}{\\partial x}, \\; \\nabla f$",
          nameKh: "ដេរីវេដោយផ្នែក និងក្រាដ្យង់",
          meaningKh: "ប្រើសម្រាប់អនុគមន៍ច្រើនអថេរ (Calculus III)",
          example: "$\\nabla f = \\left(\\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}\\right)$",
        },
      ],
    },
    {
      id: "calc-integrals",
      titleKh: "អាំងតេក្រាល និងស៊េរី",
      titleEn: "Integrals & Series",
      items: [
        {
          symbol: "$\\int f(x)\\,dx$",
          nameKh: "អាំងតេក្រាលមិនកំណត់",
          meaningKh: "គ្រួសារព្រីមីទីវ $F(x) + C$ ដែល $F'(x) = f(x)$",
          example: "$\\int 2x\\,dx = x^2 + C$",
        },
        {
          symbol: "$\\int_a^b f(x)\\,dx$",
          nameKh: "អាំងតេក្រាលកំណត់",
          meaningKh: "ផ្ទៃក្រឡាមានសញ្ញាក្រោមក្រាប $f$ លើ $[a, b]$",
          example: "$\\int_0^1 x\\,dx = \\frac{1}{2}$",
        },
        {
          symbol: "$\\big[F(x)\\big]_a^b$",
          nameKh: "ផលសងតម្លៃព្រីមីទីវលើ $[a, b]$",
          meaningKh: "តាងឱ្យ $F(b) - F(a)$ ក្នុងទ្រឹស្តីបទគ្រឹះនៃកាល់គុល",
          example: "$\\big[x^2\\big]_1^3 = 9 - 1 = 8$",
        },
        {
          symbol: "$M_n, \\; T_n, \\; S_n$",
          nameKh: "តម្លៃប្រហែលអាំងតេក្រាលដោយលេខ",
          meaningKh: "វិធានចំណុចកណ្តាល ($M_n$), វិធានចតុកោណព្នាយ ($T_n$) និងវិធាន Simpson ($S_n$)",
          example: "$S_4 \\approx \\int_a^b f(x)\\,dx$",
        },
        {
          symbol: "$E_M, \\; E_T, \\; E_S$",
          nameKh: "លម្អៀងនៃការប្រមាណអាំងតេក្រាល",
          meaningKh: "លម្អៀងកាត់ចោលរវាងតម្លៃពិត និងតម្លៃប្រហែល (ឧ. $E_T = \\int_a^b f(x)\\,dx - T_n$)",
          example: "$|E_S| \\le \\frac{K(b-a)^5}{180n^4}$",
        },
        {
          symbol: "$\\bar{x}_i$",
          nameKh: "ចំណុចកណ្តាលចន្លោះរងទី $i$",
          meaningKh: "ចំណុចកណ្តាលនៃ $[x_{i-1}, x_i]$ ពោលគឺ $\\bar{x}_i = \\frac{x_{i-1} + x_i}{2}$",
          example: "$M_n = \\Delta x \\sum_{i=1}^n f(\\bar{x}_i)$",
        },
        {
          symbol: "$\\int_a^{+\\infty} f(x)\\,dx$",
          nameKh: "អាំងតេក្រាលមិនស្អាត (Improper Integral)",
          meaningKh: "លីមីត $\\lim_{t \\to +\\infty} \\int_a^t f(x)\\,dx$ (រួមបើលីមីតកំណត់, រីកបើគ្មាន ឬស្មើ $\\pm\\infty$)",
          example: "$\\int_1^{+\\infty} \\frac{dx}{x^2} = 1$",
        },
        {
          symbol: "$\\Gamma(\\alpha)$",
          nameKh: "អនុគមន៍ Gamma",
          meaningKh: "$\\Gamma(\\alpha) = \\int_0^{+\\infty} x^{\\alpha - 1}e^{-x}\\,dx$ ($\\alpha > 0$) ពង្រីកហ្វាក់តូរីយ៉ែល",
          example: "$\\Gamma(n) = (n - 1)!, \\; \\Gamma(1) = 1$",
        },
        {
          symbol: "$\\{a_n\\}_{n=1}^{\\infty}$",
          nameKh: "ស្វ៊ីតអនន្ត (Infinite Sequence)",
          meaningKh: "បញ្ជីចំនួនពិតមានលំដាប់ $a_1, a_2, a_3, \\dots$ កំណត់ជាអនុគមន៍ $f: \\mathbb{N}^* \\to \\mathbb{R}$",
          example: "$\\left\\{\\frac{n}{n+1}\\right\\}_{n=1}^{\\infty}$",
        },
        {
          symbol: "$\\lim_{n \\to \\infty} a_n = L$",
          nameKh: "លីមីតនៃស្វ៊ីត (Limit of a Sequence)",
          meaningKh: "ស្វ៊ីតរួមទៅ $L$ លុះត្រាតែ $\\forall \\varepsilon > 0, \\exists N : n > N \\implies |a_n - L| < \\varepsilon$",
          example: "$\\lim_{n \\to \\infty} \\left(1 + \\frac{1}{n}\\right)^n = e$",
        },
        {
          symbol: "$\\sup S, \\; \\inf S$",
          nameKh: "គោលលើតូចជាងគេ និងគោលក្រោមធំជាងគេ",
          meaningKh: "ស៊ូព្រីម៉ុម ($\\sup$) និងអាំងហ្វីម៉ុម ($\\inf$) — ប្រើក្នុងទ្រឹស្តីបទស្វ៊ីតម៉ូណូតូនទ័ល",
          example: "$\\sup\\left\\{\\frac{n}{n+1}\\right\\} = 1$",
        },
        {
          symbol: "$\\sum_{n=0}^{\\infty} a_n$",
          nameKh: "ស៊េរីអនន្ត (Infinite Series)",
          meaningKh: "លីមីតនៃផលបូកដោយផ្នែក $S_N = \\sum_{n=0}^N a_n$",
          example: "$e^x = \\sum_{n=0}^{\\infty} \\frac{x^n}{n!}$",
        },
        {
          symbol: "$S_N, \\; R_N$",
          nameKh: "ផលបូកដោយផ្នែក និងសំណល់ស៊េរី (Partial Sum & Remainder)",
          meaningKh: "$S_N = \\sum_{n=1}^N a_n$ និង $R_N = S - S_N = \\sum_{n=N+1}^{\\infty} a_n$ សម្រាប់ប៉ាន់ស្មានលម្អៀង",
          example: "$\\int_{N+1}^{\\infty} f(x)\\,dx \\le R_N \\le \\int_N^{\\infty} f(x)\\,dx$",
        },
        {
          symbol: "$a_n \\sim b_n$",
          nameKh: "ភាពសមមូលអាស៊ីមតូត (Asymptotic Equivalence)",
          meaningKh: "$\\lim_{n \\to \\infty} \\frac{a_n}{b_n} = 1$ — ប្រើក្នុងតេស្តប្រៀបធៀបលីមីត (LCT)",
          example: "$\\sin\\left(\\frac{1}{n^2}\\right) \\sim \\frac{1}{n^2}$",
        },
        {
          symbol: "$\\sum |a_n|$",
          nameKh: "ស៊េរីតម្លៃដាច់ខាត (Absolute Convergence)",
          meaningKh: "បើ $\\sum |a_n|$ រួម នោះ $\\sum a_n$ រួមដាច់ខាត (Absolutely Convergent)",
          example: "$\\sum_{n=1}^{\\infty} \\left|\\frac{(-1)^n}{n^2}\\right| = \\sum \\frac{1}{n^2} < \\infty$",
        },
        {
          symbol: "$\\rho = \\lim \\left|\\frac{a_{n+1}}{a_n}\\right|$",
          nameKh: "លីមីតតេស្តផលធៀប (Ratio Test Limit)",
          meaningKh: "$\\rho < 1 \\implies$ រួមដាច់ខាត; $\\rho > 1 \\implies$ រីក; $\\rho = 1 \\implies$ មិនទាន់សន្និដ្ឋាន",
          example: "$\\sum \\frac{n!}{n^n} \\implies \\rho = \\frac{1}{e} < 1$",
        },
        {
          symbol: "$n!$",
          nameKh: "ហ្វាក់តូរីយ៉ែល (Factorial)",
          meaningKh: "$n! = 1 \\cdot 2 \\cdots n$ ($0! = 1$)",
          example: "$4! = 24$",
        },
      ],
    },
    {
      id: "calc-parametric-polar",
      titleKh: "សមីការប៉ារ៉ាម៉ែត្រ និងកូអរដោនេប៉ូលែ",
      titleEn: "Parametric & Polar Curves",
      items: [
        {
          symbol: "$(x(t), y(t))$",
          nameKh: "ខ្សែកោងប៉ារ៉ាម៉ែត្រ (Parametric Curve)",
          meaningKh: "កូអរដោនេចំណុចលើខ្សែកោងជាអនុគមន៍នៃប៉ារ៉ាម៉ែត្រ $t \\in I$ ព្រមទាំងទិសដៅតម្រង់ (Orientation)",
          example: "$x = r(t - \\sin t), \\; y = r(1 - \\cos t)$",
        },
        {
          symbol: "$\\frac{dy}{dx} = \\frac{dy/dt}{dx/dt}$",
          nameKh: "ដេរីវេទី ១ ប៉ារ៉ាម៉ែត្រ",
          meaningKh: "មេគុណប្រាប់ទិសបន្ទាត់ប៉ះត្រង់ប៉ារ៉ាម៉ែត្រ $t$ ពេល $\\frac{dx}{dt} \\neq 0$",
          example: "$\\frac{dy}{dt} = 0, \\frac{dx}{dt} \\neq 0 \\implies$ ប៉ះដេក",
        },
        {
          symbol: "$\\frac{d^2y}{dx^2} = \\frac{\\frac{d}{dt}(dy/dx)}{dx/dt}$",
          nameKh: "ដេរីវេទី ២ ប៉ារ៉ាម៉ែត្រ",
          meaningKh: "កំណត់ភាពផត (ផតឡើងលើ/ផតចុះក្រោម) — ប្រយ័ត្នមិនមែន $\\frac{d^2y/dt^2}{d^2x/dt^2}$ ទេ!",
          example: "$\\frac{d^2y}{dx^2} > 0 \\implies$ ផតឡើងលើ",
        },
        {
          symbol: "$ds = \\sqrt{\\left(\\frac{dx}{dt}\\right)^2 + \\left(\\frac{dy}{dt}\\right)^2}\\,dt$",
          nameKh: "ឌីផេរ៉ង់ស្យែលប្រវែងធ្នូ (Arc Length Element)",
          meaningKh: "ធាតុប្រវែងធ្នូសម្រាប់គណនាប្រវែងធ្នូ $L = \\int_{\\alpha}^{\\beta} ds$ និងផ្ទៃបរិវត្ត $S = \\int 2\\pi y\\,ds$",
          example: "$L = \\int_0^{2\\pi} \\sqrt{(x')^2 + (y')^2}\\,dt$",
        },
        {
          symbol: "$(r, \\theta)$",
          nameKh: "កូអរដោណេប៉ូលែ (Polar Coordinates)",
          meaningKh: "$r$ ជាចម្ងាយមានសញ្ញាពីប៉ូល $O$ ($r < 0$ ឆ្លុះទៅកាំផ្ទុយ $\\theta + \\pi$) និង $\\theta$ ជាមុំប៉ូលែរធៀបនឹងអ័ក្សប៉ូលែ",
          example: "$x = r\\cos\\theta, \\; y = r\\sin\\theta$",
        },
        {
          symbol: "$r = f(\\theta)$",
          nameKh: "សមីការប៉ូលែ (Polar Equation)",
          meaningKh: "កំណត់ខ្សែកោងក្នុងប្លង់ប៉ូលែ (ឧ. កាឌីអូអ៊ីត, លីម៉ាសុង, ខ្សែកោងផ្កា Rose, Lemniscate)",
          example: "$r = 1 + \\cos\\theta, \\; r = \\cos(2\\theta)$",
        },
        {
          symbol: "$\\frac{dy}{dx} = \\frac{r'\\sin\\theta + r\\cos\\theta}{r'\\cos\\theta - r\\sin\\theta}$",
          nameKh: "មេគុណប្រាប់ទិសបន្ទាត់ប៉ះប៉ូលែ",
          meaningKh: "ដេរីវេនៃខ្សែកោងប៉ូលែ $r = f(\\theta)$ ដោយចាត់ទុក $\\theta$ ជាប៉ារ៉ាម៉ែត្រ ($r' = \\frac{dr}{d\\theta}$)",
          example: "ត្រង់ប៉ូល $r(\\theta_0)=0, r'(\\theta_0)\\neq 0 \\implies$ ប៉ះ $\\theta = \\theta_0$",
        },
        {
          symbol: "$dA = \\frac{1}{2}r^2\\,d\\theta$",
          nameKh: "ធាតុក្រឡាផ្ទៃចម្រៀកប៉ូលែ (Polar Area Element)",
          meaningKh: "ផ្ទៃចម្រៀករង្វង់តូចកាំ $r$ មុំ $d\\theta$ សម្រាប់គណនា $A = \\frac{1}{2}\\int_{\\alpha}^{\\beta} r^2\\,d\\theta$",
          example: "$A = \\frac{1}{2}\\int_{\\alpha}^{\\beta} (r_{\\text{ក្រៅ}}^2 - r_{\\text{ក្នុង}}^2)\\,d\\theta$",
        },
        {
          symbol: "$ds = \\sqrt{r^2 + \\left(\\frac{dr}{d\\theta}\\right)^2}\\,d\\theta$",
          nameKh: "ឌីផេរ៉ង់ស្យែលប្រវែងធ្នូប៉ូលែ (Polar Arc Length)",
          meaningKh: "ធាតុប្រវែងធ្នូសម្រាប់ខ្សែកោងប៉ូលែ $r = f(\\theta)$៖ $L = \\int_{\\alpha}^{\\beta} \\sqrt{r^2 + (r')^2}\\,d\\theta$",
          example: "កាឌីអូអ៊ីត $r = a(1+\\cos\\theta) \\implies L = 8a$",
        },
      ],
    },
  ],

  "linear-algebra": [
    {
      id: "la-vectors-matrices",
      titleKh: "វ៉ិចទ័រ ម៉ាទ្រីស និងលំហវ៉ិចទ័រ",
      titleEn: "Vectors, Matrices & Spaces",
      items: [
        {
          symbol: "$\\vec{v}, \\; \\mathbf{v} \\in \\mathbb{R}^n$",
          nameKh: "វ៉ិចទ័រក្នុង $\\mathbb{R}^n$",
          meaningKh: "ធាតុនៃលំហវ៉ិចទ័រ $n$ វិមាត្រ",
          example: "$\\mathbf{v} = (x_1, x_2, x_3)$",
        },
        {
          symbol: "$A^T, \\; A^{-1}$",
          nameKh: "ម៉ាទ្រីសត្រង់ស្ពូសេ និងម៉ាទ្រីសច្រាស",
          meaningKh: "ប្តូរជួរដេក-ឈរ ($A^T$) និងម៉ាទ្រីសដែល $AA^{-1} = I$",
          example: "$(AB)^{-1} = B^{-1}A^{-1}$",
        },
        {
          symbol: "$\\det(A), \\; \\text{tr}(A)$",
          nameKh: "ដេទែមីណង់ និងត្រាស",
          meaningKh: "ដេទែមីណង់ និងផលបូកធាតុលើអង្កត់ទ្រូងធំ",
          example: "$\\det(A) \\neq 0 \\iff A$ មានច្រាស",
        },
        {
          symbol: "$\\ker(T), \\; \\text{Im}(T)$",
          nameKh: "ស្នូល និងរូបភាពនៃបំប្លែងលីនេអ៊ែរ",
          meaningKh: "$\\ker(T) = \\{v \\mid T(v) = 0\\}$ និងជួរតម្លៃនៃ $T$",
          example: "$\\dim\\ker(T) + \\dim\\text{Im}(T) = n$",
        },
        {
          symbol: "$\\langle u, v \\rangle, \\; \\|v\\|$",
          nameKh: "ផលគុណស្កាលែ និងណម",
          meaningKh: "ផលគុណក្នុង និងប្រវែងនៃវ៉ិចទ័រ",
          example: "$\\|v\\| = \\sqrt{\\langle v, v \\rangle}$",
        },
      ],
    },
  ],

  ode: [
    {
      id: "ode-symbols",
      titleKh: "សមីការឌីផេរ៉ង់ស្យែល",
      titleEn: "Differential Equations",
      items: [
        {
          symbol: "$y', \\; y'', \\; y^{(n)}$",
          nameKh: "ដេរីវេធៀបនឹងអថេរឯករាជ្យ",
          meaningKh: "ដេរីវេលំដាប់ ១, ២, ..., $n$ នៃអនុគមន៍មិនស្គាល់ $y(x)$",
          example: "$y'' + 2y' + y = 0$",
        },
        {
          symbol: "$\\dot{x}, \\; \\ddot{x}$",
          nameKh: "ដេរីវេធៀបនឹងពេល $t$ (Newton)",
          meaningKh: "$\\dot{x} = \\frac{dx}{dt}$ (ល្បឿន), $\\ddot{x} = \\frac{d^2x}{dt^2}$ (សំទុះ)",
          example: "$m\\ddot{x} + kx = 0$",
        },
        {
          symbol: "$\\mathcal{L}\\{f(t)\\}$",
          nameKh: "បំប្លែង Laplace",
          meaningKh: "$F(s) = \\int_0^{\\infty} e^{-st} f(t)\\,dt$",
          example: "$\\mathcal{L}\\{1\\} = \\frac{1}{s}$",
        },
      ],
    },
  ],

  "probability-statistics": [
    {
      id: "prob-symbols",
      titleKh: "ប្រូបាប៊ីលីតេ និងស្ថិតិ",
      titleEn: "Probability & Statistics",
      items: [
        {
          symbol: "$\\Omega, \\; P(A)$",
          nameKh: "លំហគំរូ និងប្រូបាប៊ីលីតេ",
          meaningKh: "$\\Omega$ ជាសំណុំលទ្ធផលទាំងអស់ និង $0 \\le P(A) \\le 1$",
          example: "$P(\\Omega) = 1$",
        },
        {
          symbol: "$P(A \\mid B)$",
          nameKh: "ប្រូបាប៊ីលីតេមានលក្ខខណ្ឌ",
          meaningKh: "ប្រូបាប៊ីលីតេនៃ $A$ ដោយដឹងថា $B$ បានកើតឡើង",
          example: "$P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)}$",
        },
        {
          symbol: "$E[X], \\; \\text{Var}(X)$",
          nameKh: "សង្ឃឹមគណិត និងវ៉ារ្យ៉ង់",
          meaningKh: "តម្លៃមធ្យមរំពឹងទុក និងរង្វាស់ការខ្ចាត់ខ្ចាយ",
          example: "$\\sigma = \\sqrt{\\text{Var}(X)}$",
        },
        {
          symbol: "$\\binom{n}{k}, \\; C_n^k$",
          nameKh: "បន្សំ (Binomial Coefficient)",
          meaningKh: "$\\frac{n!}{k!(n-k)!}$ ចំនួនរបៀបជ្រើស $k$ ពី $n$",
          example: "$\\binom{5}{2} = 10$",
        },
      ],
    },
  ],

  "logic-proofs": [
    {
      id: "logic-proof-symbols",
      titleKh: "តក្កវិទ្យា និងសម្រាយបញ្ជាក់",
      titleEn: "Logic & Proofs",
      items: [
        {
          symbol: "$\\neg P, \\; P \\land Q, \\; P \\lor Q$",
          nameKh: "បដិសេធ និង ឬ",
          meaningKh: "ប្រមាណវិធីតក្កវិទ្យាគ្រឹះលើសំណើ $P, Q$",
          example: "$\\neg(P \\land Q) \\iff (\\neg P) \\lor (\\neg Q)$",
        },
        {
          symbol: "$a \\mid b$",
          nameKh: "$a$ ចែកដាច់ $b$",
          meaningKh: "មាន $k \\in \\mathbb{Z}$ ដែល $b = ak$",
          example: "$3 \\mid 12$",
        },
        {
          symbol: "$a \\equiv b \\pmod n$",
          nameKh: "សមមូលម៉ូឌុយឡូ $n$",
          meaningKh: "$n \\mid (a - b)$",
          example: "$17 \\equiv 2 \\pmod 5$",
        },
      ],
    },
  ],
};

export function getSymbolGroupsForSubject(subjectId) {
  const specific = SUBJECT_SYMBOL_GROUPS[subjectId] || SUBJECT_SYMBOL_GROUPS.calculus;
  return [...COMMON_SYMBOL_GROUPS, ...specific];
}
