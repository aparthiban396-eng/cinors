export interface QuoteSubItem {
  desc: string;
  spec: string;
}

export interface QuoteLineItem {
  desc: string;
  spec: string;
  unit: string;
  qty: number;
  rate: number;
  subItems?: QuoteSubItem[];
}

export interface QuoteMaterialRow {
  component: string;
  specification: string;
  make: string;
}

export interface QuoteState {
  cName: string;
  cPhone: string;
  cEmail: string;
  cSite: string;
  qNo: string;
  qDate: string;
  subject: string;
  qTitle: string;
  qValid: number;
  gst: number;
  letter: string;
  incSpec: boolean;
  matRows: QuoteMaterialRow[];
  crit: string;
  terms: string;
  sched: string;
  validity: string;
  bName: string;
  bHolder: string;
  bAcc: string;
  bIfsc: string;
  bBranch: string;
  bGstin: string;
  company: string;
  web: string;
  email: string;
  phone: string;
  addr: string;
  signName: string;
  signTitle: string;
  signMobile: string;
  incSplit: boolean;
  splitPct: number;
  items: QuoteLineItem[];
}

export interface SavedQuoteRecord {
  id: number;
  quote_no: string;
  quote_date: string;
  client_name: string;
  client_phone: string;
  client_email: string;
  client_site: string;
  subject: string;
  project_title: string;
  total_amount: string | number;
  gst_percent: string | number;
  data: QuoteState;
  created_at: string;
  updated_at: string;
}

export interface QuotePreset {
  name: string;
  desc: string;
  unit: string;
  rate: number;
  spec: string;
}

export const QUOTE_PRESETS: QuotePreset[] = [
  {
    name: "Tensile canopy",
    desc: "Tensile membrane canopy — design, supply, fabrication and installation, complete",
    unit: "Sq.ft",
    rate: 500,
    spec:
      "Membrane: SRF 750 GSM PVC-coated polyester fabric with PVDF top coat (self-cleaning, UV and fungus resistant); colour from shade card.\n" +
      "Patterns computer-cut and joined by high-frequency (RF) welding for leak-proof seams; edge pockets with cable / webbing reinforcement.\n" +
      "Steel structure: MS heavy-class pipe columns, arches / rafters and edge members (IS 1239 / IS 4923) sized by design; base plates with anchor bolts.\n" +
      "Surface prepared and finished with 1 coat zinc-rich primer + 2 coats PU / enamel paint in matching shade.\n" +
      "Cables & hardware: galvanised steel wire rope with turnbuckles, D-shackles and swaged end fittings; SS304 fasteners for membrane clamping.\n" +
      "Installation: measurement at site, design and patterning, fabrication, erection of steel, membrane installation and tensioning to the design prestress, with proper rain-water fall.\n" +
      "Measurement: per Sq.ft of plan area; final billing on actual area measured at site.",
  },
  {
    name: "GI gutter",
    desc: "GI gutter along the compound wall side",
    unit: "Rft",
    rate: 350,
    spec: "24 g GI gutter with end caps and outlet.",
  },
  {
    name: "Transportation",
    desc: "Transportation of steel, membrane and materials to site",
    unit: "LS",
    rate: 10000,
    spec: "",
  },
  {
    name: "Steel pergola",
    desc: "Steel pergola — design, fabrication and erection",
    unit: "Sq.ft",
    rate: 0,
    spec: "MS hollow sections with primer + 2 coats enamel paint.",
  },
  {
    name: "Roofing sheet",
    desc: "Roofing sheet work with supporting steel structure",
    unit: "Sq.ft",
    rate: 0,
    spec: "",
  },
];

export const STANDARD_DROPDOWN_OPTIONS = {
  locations: [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Tiruchirappalli",
    "Salem",
    "Tiruppur",
    "Erode",
    "Vellore",
    "Hosur",
    "Chengalpattu",
    "Kanchipuram",
    "Thanjavur",
    "Tirunelveli",
    "Thoothukudi",
    "Puducherry",
  ],
  subjects: [
    "Commercial Quotation for Supply and Installation of Tensile Fabric",
    "Commercial Quotation for Tensile Car Parking Canopy",
    "Commercial Quotation for Structural Steel & Roofing Work",
    "Commercial Quotation for Steel Pergola & Roofing Structure",
    "Commercial Quotation for Industrial Shed / PEB Structure",
  ],
  projectTitles: [
    "Tensile roofing & steel structure",
    "Tensile car parking canopy",
    "Apartment stilt tensile canopy",
    "Commercial tensile entrance canopy",
    "Steel pergola & roofing work",
    "Industrial warehouse / PEB shed",
  ],
  units: ["Sq.ft", "Sq.m", "Rft", "Kg", "MT", "Nos", "LS"],
  gstRates: ["18", "12", "5", "0"],
  validityDays: ["7", "10", "15", "30", "45"],
  signatoryTitles: [
    "Business Development Manager",
    "Managing Director",
    "Structural Engineer",
    "Project Engineer",
    "Authorized Signatory",
  ],
  componentNames: [
    "Tensile Fabric",
    "Steel Framework",
    "Base Plates",
    "Anchor Fasteners",
    "Fabric Fixing & Tensioning",
    "Gutter & Down Pipes",
    "Welding",
    "Painting",
    "Roofing Sheet",
  ],
  brandsByComponent: {
    "Tensile Fabric": [
      "SRF",
      "Serge Ferrari",
      "Mehler Texnologies",
      "Sioen",
      "Verseidag",
      "Standard make",
    ],
    "Steel Framework": [
      "APL Apollo (ISI marked)",
      "Tata Structura",
      "Jindal Pipes",
      "Surya Roshni",
      "SAIL / JSW",
    ],
    "Base Plates": [
      "SAIL / JSW / Tata (IS 2062)",
      "JSW Steel",
      "Tata Steel",
      "SAIL",
    ],
    "Anchor Fasteners": [
      "Hilti / Fischer or equivalent",
      "Hilti",
      "Fischer",
      "Bosch",
    ],
    Welding: ["ESAB / Ador", "ESAB", "Ador", "D&H Secheron"],
    Painting: [
      "Asian Paints / Berger",
      "Asian Paints",
      "Berger Paints",
      "Nippon Paint",
      "Jotun",
    ],
    "Roofing Sheet": [
      "JSW Colouron+",
      "Tata Bluescope",
      "Sintex UPVC",
      "PUF Insulated Panel",
    ],
  } as Record<string, string[]>,
  allStandardBrands: [
    "SRF",
    "Serge Ferrari",
    "Mehler Texnologies",
    "APL Apollo (ISI marked)",
    "Tata Structura",
    "SAIL / JSW / Tata (IS 2062)",
    "Hilti / Fischer or equivalent",
    "ESAB / Ador",
    "Asian Paints / Berger",
    "JSW Colouron+",
    "Tata Bluescope",
    "Standard make",
  ],
};

export const DEFAULT_MATERIAL_ROWS: QuoteMaterialRow[] = [
  {
    component: "Tensile Fabric",
    specification:
      "SRF 750 GSM PVDF-coated tensile membrane, waterproof and UV resistant. Colour from shade card.",
    make: "SRF",
  },
  {
    component: "Steel Framework",
    specification:
      "MS hollow sections / pipes for columns, arches / rafters and edge members. Sizes as per structural design for the span.",
    make: "APL Apollo (ISI marked)",
  },
  {
    component: "Base Plates",
    specification: "MS base plates, IS 2062 E250, welded to each column bottom.",
    make: "SAIL / JSW / Tata (IS 2062)",
  },
  {
    component: "Anchor Fasteners",
    specification:
      "Zinc-plated anchor fasteners fixing each base plate to the terrace slab / beam.",
    make: "Hilti / Fischer or equivalent",
  },
  {
    component: "Fabric Fixing & Tensioning",
    specification:
      "Fabric edges fixed to the framework with aluminium / MS keder profiles, tensioning plates and hardware as per design.",
    make: "Standard make",
  },
  {
    component: "Gutter & Down Pipes",
    specification:
      "Rainwater gutter along the low edges of the roof with PVC down pipes led to the terrace rainwater outlets.",
    make: "Standard make",
  },
  {
    component: "Welding",
    specification:
      "Electric arc welding, E6013 electrodes; welds at all main joints ground clean.",
    make: "ESAB / Ador",
  },
  {
    component: "Painting",
    specification:
      "1 coat primer + 2 coats enamel in client-selected shade; touch-up at site after erection.",
    make: "Asian Paints / Berger",
  },
];

export const DEFAULT_CRIT = `Design | Form-finding and patterning in tensile design software; steel design to IS 800 : 2007
Wind | IS 875 Pt 3 — 50 m/s basic wind speed
Membrane | SRF 750 GSM PVC / PVDF, tensile strength ≈ 3,000 / 3,000 N/5 cm (warp / weft)
Fasteners | SS304 for membrane clamping; HDG / galvanised cables and fittings`;

export const DEFAULT_TERMS = `Site preparation: foundation work, levelling and access arrangements are the client's responsibility.
Scaffolding: to be arranged by the client.
Payment in favour of: all payments are to be made to {company}.
Measurement and final billing: final billing is based on actual site measurements.
Additional work: work or materials not specified in this proposal are charged separately.
Payment adherence: payments must follow the agreed schedule to avoid delays.`;

export const DEFAULT_SCHED = `50% | Against Purchase Order (PO).
40% | After erection of material at site.
10% | After completion of work.`;

export const DEFAULT_VALIDITY = `This proposal is valid for {days} days from the date of issue. Extension beyond this period may require a revised quotation due to material cost or market changes.`;

export const DEFAULT_LETTER = `We are pleased to submit our quotation for the supply, fabrication and erection of the Tensile Structure project. We sincerely appreciate the opportunity to provide this proposal and thank you for considering our quote.

Our company is dedicated to delivering high-quality structures that are not only aesthetically appealing but also durable and cost-effective. With our expertise in design, fabrication and installation, we ensure precision, structural integrity and timely project completion.

We would be delighted to discuss this proposal further and collaborate with you to meet your project requirements. Please feel free to contact us at your earliest convenience to proceed with the next steps.

Thank you once again for your time and consideration. We look forward to your positive response.`;

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateQuoteRef(): string {
  const d = new Date();
  return (
    "CIN/" +
    d.getFullYear() +
    String(d.getMonth() + 1).padStart(2, "0") +
    String(d.getDate()).padStart(2, "0") +
    "/" +
    String(Math.floor(Math.random() * 900) + 100)
  );
}

export function createFreshQuoteState(
  keepCompanyAndBank?: Partial<QuoteState>
): QuoteState {
  return {
    cName: "",
    cPhone: "",
    cEmail: "",
    cSite: "",
    qNo: generateQuoteRef(),
    qDate: todayIsoDate(),
    subject:
      "Commercial quotation for supply and installation of Tensile Fabric Structure",
    qTitle: "",
    qValid: 15,
    gst: 18,
    letter: DEFAULT_LETTER,
    incSpec: false,
    matRows: DEFAULT_MATERIAL_ROWS.map((r) => ({ ...r })),
    crit: DEFAULT_CRIT,
    terms: DEFAULT_TERMS,
    sched: DEFAULT_SCHED,
    validity: DEFAULT_VALIDITY,
    bName: keepCompanyAndBank?.bName ?? "",
    bHolder: keepCompanyAndBank?.bHolder ?? "",
    bAcc: keepCompanyAndBank?.bAcc ?? "",
    bIfsc: keepCompanyAndBank?.bIfsc ?? "",
    bBranch: keepCompanyAndBank?.bBranch ?? "",
    bGstin: keepCompanyAndBank?.bGstin ?? "",
    company: keepCompanyAndBank?.company ?? "CINORS Structures",
    web: keepCompanyAndBank?.web ?? "www.cinors.in",
    email: keepCompanyAndBank?.email ?? "contact@cinors.in",
    phone: keepCompanyAndBank?.phone ?? "94450 95570 / 95850 28259",
    addr:
      keepCompanyAndBank?.addr ?? "Sri Om Nagar, Sriperumbudur – 602105",
    signName: keepCompanyAndBank?.signName ?? "",
    signTitle: keepCompanyAndBank?.signTitle ?? "Business Development Manager",
    signMobile: keepCompanyAndBank?.signMobile ?? "94450 95570",
    incSplit: false,
    splitPct: 50,
    items: [
      {
        desc: "Tensile Fabric Structure Package",
        spec: "",
        unit: "Sqft",
        qty: 100,
        rate: 480,
        subItems: [
          {
            desc: "Design, supply and erection of MS structure",
            spec: "IS 800 compliant; wind speed and load combinations per IS 875, considering site conditions",
          },
          {
            desc: "Tensile fabric",
            spec: "750 GSM (available brands: SRF, Sioen, Sattler, Mtex, Serge ferrari)",
          },
          {
            desc: "Aluminium top profile and flat bars",
            spec: "High-strength aluminium profile for fabric fixing",
          },
          {
            desc: "Fasteners",
            spec: "Corroshield aluminium coated screws (1″ and 2″)",
          },
          {
            desc: "Paint coating",
            spec: "1 coat primer + 2 coats enamel paint",
          },
          {
            desc: "Installation and tensioning work",
            spec: "On-site assembly, tensioning to design pre-stress values, deflection tests and final adjustments",
          },
        ],
      },
      {
        desc: "Transportation",
        spec: "Material delivery to site",
        unit: "Lump sum",
        qty: 1,
        rate: 5000,
      },
    ],
  };
}

export function formatInr(n: number | string | undefined): string {
  return Number(n || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  });
}

export function computeQuoteTotals(state: QuoteState): {
  sub: number;
  gstAmount: number;
  total: number;
} {
  const sub = state.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.rate) || 0),
    0
  );
  const gstAmount = (sub * (Number(state.gst) || 0)) / 100;
  return { sub, gstAmount, total: sub + gstAmount };
}

export function amountInWords(num: number): string {
  let n = Math.round(num);
  if (!n || n <= 0) return "Zero";

  const a = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const b = [
    "",
    "",
    "Twenty",
    "Thirty",
    "Forty",
    "Fifty",
    "Sixty",
    "Seventy",
    "Eighty",
    "Ninety",
  ];

  const two = (x: number) =>
    x < 20 ? a[x] : b[Math.floor(x / 10)] + (x % 10 ? " " + a[x % 10] : "");
  const three = (x: number) =>
    (x > 99 ? a[Math.floor(x / 100)] + " Hundred" + (x % 100 ? " " : "") : "") +
    (x % 100 ? two(x % 100) : "");

  const parts: string[] = [];
  const crore = Math.floor(n / 1e7);
  n %= 1e7;
  const lakh = Math.floor(n / 1e5);
  n %= 1e5;
  const thousand = Math.floor(n / 1e3);
  n %= 1e3;

  if (crore) parts.push(three(crore) + " Crore");
  if (lakh) parts.push(two(lakh) + " Lakh");
  if (thousand) parts.push(two(thousand) + " Thousand");
  if (n) parts.push(three(n));
  return parts.join(" ");
}
