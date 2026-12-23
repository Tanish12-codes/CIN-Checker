# CIN and LLPIN format

"Valid" in this project means **correctly formed**. It does not prove that the company or LLP exists.
Only the Ministry of Corporate Affairs (MCA) register can show that.

## CIN: 21 characters

Example: `L17110MH1973PLC019786`

| Part | Characters | Example | Rule |
|---|---|---|---|
| Listing | 1 | `L` | `L` listed, `U` unlisted |
| Industry code | 5 | `17110` | Digits only. Not translated: the code list has changed over the years |
| State or RoC office | 2 | `MH` | Must be in the table in `src/core/codes.ts` |
| Year | 4 | `1973` | From 1850 to the current year in India |
| Company type | 3 | `PLC` | Must be in the table in `src/core/codes.ts` |
| Registration number | 6 | `019786` | Digits only |

## LLPIN: 3 letters, a hyphen, 4 digits

Example: `AAA-1234`. It is a running number. It holds no state, year or listing status, so none is shown.

An LLP incorporated on 8 January 2026 has [ACU-1391](https://www.zaubacorp.com/MYOLANE-LLP-ACU-1391), so
the series still started with A then. Another first letter gives "check", not "invalid".

## How sure are we of the codes?

**No official MCA table of every code was found.** The evidence is company filings, company directories
and articles. Checked in December 2026.

| Codes | Evidence | Confidence |
|---|---|---|
| Ordinary state codes, old and new codes for Odisha, Telangana and Uttarakhand | [FalconeBiz table](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) | Good, but mostly one table |
| `LH` Ladakh | Real CINs, such as [U15490LH2022PTC011306](https://companies-india.onrender.com/company/ladakh-bites-private-limited-U15490LH2022PTC011306) | High |
| `LD` Lakshadweep | Real CIN [U05004LD1987GOI004937](https://tofler.in/lakshadweep-development-corporation-limited/company/U05004LD1987GOI004937) | High |
| `DN`, `DD` | Real CINs issued after the two territories merged in 2020: [DN, 2022](https://www.tofler.in/dadra-and-nagar-haveli-and-daman-and-diu-power-distribution-corporation-limited/company/U40101DN2022GOI005707), [DD, 2022](https://www.zaubacorp.com/UNOMAX-STATIONERY-PRIVATE-LIMITED-U25111DD2022PTC009934) | High |
| `PN` Pune, `TZ` Coimbatore | FalconeBiz and a [count of October 2026 registrations](https://dev.to/datadaemon/how-many-companies-were-registered-in-india-in-october-2026-17622-new-companies-by-state-type-2h9b) | High |
| `DC`, `MR`, `ME`, `UW`, `WR` | The same two articles agree. [MCA announced](https://x.com/MCA21India/status/2022289649188876515) new offices from 16 February 2026, but we did not see it list the codes | Good |
| `PTC`, `PLC`, `OPC`, `GOI`, `SGC`, `NPL`, `FTC` | FalconeBiz, supported by other articles | High |
| `FLC` | See below | High |
| `PLN` | See below | High that it is used; no article defines it |
| `GAP`, `GAT`, `ULL`, `ULT` | Articles, which partly disagree | Medium |

### Where sources disagree

- **FLC.** Many articles say "financial lease company". HeidelbergCement India, a cement maker, has
  `L26942HR1958FLC042301` in a [December 2026 filing](https://nsearchives.nseindia.com/corporate/HEIDELBERG_01122026114342_Intimation_SMPsd.pdf).
  FalconeBiz says public company, subsidiary of a foreign company. We use that.
- **PLN.** Most articles omit it, but real Nidhi companies have it, such as
  [Nischay Nidhi](https://www.tofler.in/nischay-nidhi-limited/company/U65929BR2020PLN045066). Other Nidhi companies have
  `PLC`, so `PLC` does not rule out a Nidhi.
- **GAP and GAT.** Some articles say "general association". We follow FalconeBiz: limited by guarantee.
- **ULT.** One article calls it public. Others say private, which we use.
- **RoC reorganisation.** Articles cite different notification numbers. We did not read the notification, so
  we cite none.

## Checked against real records

`tests/fixtures` holds CINs from MCA's 2016 company data.

- All 798 well-formed CINs are accepted, and the state decoded from each matches the official state.
  Fifteen of them get "check": they are marked listed, but have a private or Section 8 type.
- All 151 malformed CINs are rejected with a specific reason. These are records in the official register, so
  "not valid" means the number is not correctly formed, not that the company is false.
- The data is from 2016, so it says nothing about codes added later, such as `LH`, `DC` or `UW`.
- `LA` is not a known code. The only record found with it is registered in Kerala.

Many malformed records have a 4-digit industry code filled up with a letter, such as `U4223SUP1994PTC016692`. Where that
letter is a look-alike (here `S`), the suggested `5` may be wrong. A suggestion is only ever a suggestion.

## Text that can be read two ways

- `APR-2000` or `Aug 2023` beside another number is read as a date. On its own it is checked as an LLPIN.
- `AND 1234` with only a space is read as the word "and". `AND-1234` is checked as an LLPIN.
- A single digit before a spaced-out CIN (`7 17110 MH ...`) is read as list numbering.

## Not checked on purpose

- **State or type against year.** A company can move or change type and may keep its original year. So an
  old year with a new office code, or with `OPC`, is not marked as unusual.
- **Listing against the stock exchange.** `L` and `U` are reported as written in the number.
- **Foreign LLP numbers.** We found no reliable description of the format, so there is no special message.

## Other identifiers

GSTIN, PAN, TAN, DIN and FCRN are recognised by shape only. Any 8 digits look like a DIN. The FCRN shape
(`F` and five digits) comes from articles, not an official specification.
