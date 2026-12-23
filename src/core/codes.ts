// Lookup tables only. To add a state or a company type, add one line.
// Sources and disagreements are recorded in docs/cin-format.md.

type StateInfo = { state: string; office?: string };

export const STATES: Record<string, StateInfo> = {
  AN: { state: "Andaman and Nicobar Islands" },
  AP: { state: "Andhra Pradesh" },
  AR: { state: "Arunachal Pradesh" },
  AS: { state: "Assam" },
  BR: { state: "Bihar" },
  CH: { state: "Chandigarh" },
  CT: { state: "Chhattisgarh" },
  DN: { state: "Dadra and Nagar Haveli" },
  DD: { state: "Daman and Diu" },
  DL: { state: "Delhi" },
  GA: { state: "Goa" },
  GJ: { state: "Gujarat" },
  HR: { state: "Haryana" },
  HP: { state: "Himachal Pradesh" },
  JK: { state: "Jammu and Kashmir" },
  JH: { state: "Jharkhand" },
  KA: { state: "Karnataka" },
  KL: { state: "Kerala" },
  LH: { state: "Ladakh" },
  LD: { state: "Lakshadweep" },
  MP: { state: "Madhya Pradesh" },
  MH: { state: "Maharashtra" },
  MN: { state: "Manipur" },
  ML: { state: "Meghalaya" },
  MZ: { state: "Mizoram" },
  NL: { state: "Nagaland" },
  PY: { state: "Puducherry" },
  PB: { state: "Punjab" },
  RJ: { state: "Rajasthan" },
  SK: { state: "Sikkim" },
  TN: { state: "Tamil Nadu" },
  TR: { state: "Tripura" },
  UP: { state: "Uttar Pradesh" },
  WB: { state: "West Bengal" },

  // States with an old and a new code. Both are valid.
  OR: { state: "Odisha" },
  OD: { state: "Odisha" },
  TG: { state: "Telangana" },
  TS: { state: "Telangana" },
  UR: { state: "Uttarakhand" },
  UT: { state: "Uttarakhand" },

  // Codes that stand for one Registrar of Companies (RoC) office.
  PN: { state: "Maharashtra", office: "Pune RoC" },
  TZ: { state: "Tamil Nadu", office: "Coimbatore RoC" },

  // RoC offices added in 2026.
  DC: { state: "Delhi", office: "Delhi-II RoC" },
  MR: { state: "Maharashtra", office: "Mumbai-II RoC" },
  ME: { state: "Maharashtra", office: "Nagpur RoC" },
  UW: { state: "Uttar Pradesh", office: "Noida RoC" },
  WR: { state: "West Bengal", office: "Kolkata-II RoC" },
};

// canList: whether this type can offer shares to the public.
// A listed CIN with a type that cannot is marked "check".
type TypeInfo = { name: string; canList: boolean };

export const TYPES: Record<string, TypeInfo> = {
  PTC: { name: "Private limited company", canList: false },
  PLC: { name: "Public limited company", canList: true },
  OPC: { name: "One-person company", canList: false },
  GOI: { name: "Central government company", canList: true },
  SGC: { name: "State government company", canList: true },
  NPL: { name: "Not-for-profit company (Section 8)", canList: false },
  FTC: { name: "Private company, subsidiary of a foreign company", canList: false },
  FLC: { name: "Public company, subsidiary of a foreign company", canList: true },
  PLN: { name: "Nidhi company (public)", canList: true },
  GAP: { name: "Public company, limited by guarantee", canList: true },
  GAT: { name: "Private company, limited by guarantee", canList: false },
  ULL: { name: "Public company, unlimited liability", canList: true },
  ULT: { name: "Private company, unlimited liability", canList: false },
};

// Codes people use elsewhere, and the CIN code they probably mean.
export const STATE_HINTS: Record<string, string> = { CG: "CT", UK: "UT" };
export const TYPE_HINTS: Record<string, string> = { PVT: "PTC", LTD: "PLC" };

// Capital letters of other alphabets that look the same as A to Z, written as code points so they can be told apart.
export const ALPHABET_LOOK_ALIKES: Record<string, string> = {
  // Cyrillic
  "\u0410": "A", "\u0412": "B", "\u0415": "E", "\u041A": "K", "\u041C": "M", "\u041D": "H", "\u041E": "O",
  "\u0420": "P", "\u0421": "C", "\u0422": "T", "\u0423": "Y", "\u0425": "X", "\u0406": "I", "\u0408": "J",
  "\u0405": "S",
  // Greek
  "\u0391": "A", "\u0392": "B", "\u0395": "E", "\u0396": "Z", "\u0397": "H", "\u0399": "I", "\u039A": "K",
  "\u039C": "M", "\u039D": "N", "\u039F": "O", "\u03A1": "P", "\u03A4": "T", "\u03A5": "Y", "\u03A7": "X",
};

// Other Indian identifiers people paste by mistake.
export const OTHER_IDS: { name: string; shape: RegExp }[] = [
  { name: "a GSTIN (GST registration number)", shape: /^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z0-9]Z[A-Z0-9]$/ },
  { name: "a PAN (income tax account number)", shape: /^[A-Z]{5}\d{4}[A-Z]$/ },
  { name: "a TAN (tax deduction account number)", shape: /^[A-Z]{4}\d{5}[A-Z]$/ },
  { name: "a DIN (director identification number)", shape: /^\d{8}$/ },
  { name: "an FCRN (foreign company registration number)", shape: /^F\d{5}$/ },
];

// A line made only of these words is a heading, so it is skipped.
export const HEADING_WORDS = new Set(
  ("A ADDRESS AND CATEGORY CIN CINS CODE COMPANIES COMPANY CORPORATE DATE DETAILS ENTITY FCRN ID " +
    "IDENTIFICATION INCORPORATION LIABILITY LIMITED LIST LISTED LISTING LLP LLPIN LLPINS LLPS NAME " +
    "NAMES NO NOS NUMBER NUMBERS OF OR PAN PARTNERSHIP REGISTRATION REMARKS ROC S SERIAL SL SR " +
    "STATE STATUS THE TYPE UNLISTED YEAR").split(" "),
);
