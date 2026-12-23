# Independent review of the CIN and LLPIN checker

Chat export. Every user message and every written reply is complete. Private details (email, IP address, computer username), internal reasoning and app metadata are removed. Web page contents are left out, and tool results over 1,500 characters are shortened; both are marked where they occur.


## User

You are an independent senior reviewer: part QA engineer, part product designer, part first-time user. Test the deployed website below, rate it, and finish with one prompt containing every fix worth making. Work through everything without stopping to ask me.

LIVE LINK: https://cin-checker-sigma.vercel.app

STAY INDEPENDENT
- Judge only the live website. Do not look for its source repository, author or chats, do not read anything outside this folder, and do not open other people's submissions for this assignment.
- The website may be wrong, and so may you. Prove every finding.

THE ASSIGNMENT
A public web page where someone pastes a list of CINs and LLPINs, one per line, and learns for each: valid or not (and exactly what is wrong), company or LLP, listed or unlisted, state, year of incorporation, and company type. It should look ready to go live on filesure.in, for Indian CAs, lawyers and business owners. Judges will paste tricky numbers and look at: how clear and pleasant it is the first time, with no instructions; layout, typography, spacing and colour; phone and laptop; and empty, wrong and very long input.

1. FIRST IMPRESSION
Open the page as a new visitor. Record what you understood in 10 seconds, what confused you, and what felt unfinished.

2. YOUR OWN RULES
Research the CIN and LLPIN formats yourself, with sources, before testing. Where sources disagree, look for real company numbers that settle it.

3. CORRECTNESS
Write at least 60 inputs with expected answers BEFORE running any of them. Cover:
- old and new state codes, Registrar office codes, codes introduced in 2026, rare company types, very old companies
- future years, wrong lengths, unknown codes, several errors in one number
- O/0 and I/1 mix-ups, lowercase, spaces, hyphens, "CIN:" labels, numbered lists
- spreadsheet rows, several numbers on one line, a good and a broken number together, repeats
- GSTIN, PAN, DIN, company names, blank lines, emoji, HTML such as <img src=x onerror=alert(1)>, text starting with =
- one 100,000-character line, and 20,000 lines
Run them all on the page. If you and the page disagree, research again before deciding who is wrong. Check that LLPs are not given a state, year or listing status that an LLPIN does not contain, and that "valid" is not presented as proof that the company exists.

4. FEATURES
Test typing, pasting, clearing, and every button, filter, suggestion, copy and download. Open any downloaded file and check its contents.




  4B. TRY TO BREAK IT
Now act as a hostile tester. This is my own site and you have my permission to test it, but only through the page itself. Do not flood the server, run load tests or attack the hosting provider. Before each attack, write what a well-built page should do. Then try it, and record what happened.

FAULTY INPUT
- Every length from 1 to 25 characters, cut from L17110MH1973PLC019786
- That CIN with each of its 21 characters replaced in turn by a wrong letter, a wrong digit, a symbol and a space. The error must blame the right part. If the changed number is still correctly formed, "valid" is the right answer, not a bug.
- Parts in the wrong order, two CINs joined together, one CIN split across two lines
- Years 0000, 1849, 1850, 2026, 2027 and 9999; registration number 000000
- Look-alike letters from other alphabets, such as a Cyrillic С or М; full-width letters; Hindi digits; invisible and right-to-left characters
- The words constructor, __proto__, toString, null, undefined and NaN, alone and in place of the state or type code

BREAK-IN ATTEMPTS
- <script>alert(1)</script>, <img src=x onerror=alert(1)>, <svg onload=alert(1)>, "><b>test</b>, javascript:alert(1). None may run or change the page. Test them alone, inside a CIN, and in every place the page repeats what was typed.
- The same text in the URL after ? and #, if the page reads either
- =1+1, +1+1, -1+1, @SUM(1+1), a cell starting with a tab, and text containing quotes, commas and line breaks. Then check that copied and downloaded data cannot run as a spreadsheet formula and that columns stay aligned.
- Check for exposed source maps, keys, .env or .git files, and missing security headers

ROUGH USE
- Paste 20,000 lines, then type, filter, clear and paste again while it is still working. Old results must never replace newer ones.
- Click every button twice quickly, and use each one with an empty box
- Apply a suggested correction when the same wrong number appears three times
- Undo and redo, browser back and forward, refresh, go offline after loading, resize and rotate halfway through
- Block clipboard access, then press copy
- A line with 100,000 characters and no spaces

AFTER EACH ATTACK
The page must still respond, show a useful message, log no console errors, and give the right answer for L17110MH1973PLC019786.

REPORT
Add a table: attack, expected, actual, pass or fail. State how many attacks you ran and how many failed. Add "robustness and security" to the scorecard, and put every confirmed failure in the final fix prompt with the exact input. If nothing breaks, say so plainly.


5. DESIGN
Take screenshots at 1440, 1024, 768, 390 and 320px in these states: empty, one valid, mixed, all wrong, very long. Look closely at each one. Judge hierarchy, spacing, alignment, type, colour, wording, consistency, and whether it looks designed for this subject or like a template. Compare its quality with filesure.in.

6. QUALITY
Check keyboard-only use, visible focus, contrast, 200% zoom, reduced motion, screen-reader labels, Lighthouse on mobile and desktop, console errors, security headers, whether pasted numbers ever leave the browser, and whether the link opens in a private window without signing in.

7. CHALLENGE YOURSELF
Try to disprove each finding. Drop any you cannot reproduce, any that is only personal taste, and any whose fix is riskier than the problem. The deadline is Saturday 26 December 2026, 11:59 pm India time. Do not invent problems, and say what is already good.

OUTPUT
A. SCORECARD: score out of 10, with one sentence of evidence each, for correctness, error messages, first-time clarity, visual design, phone, accessibility, speed and trust. 7 is good; 9 means you found no meaningful improvement. End with one verdict: submit now, submit after must-fixes, or not ready.

B. FINDINGS: a table with ID, severity (Must fix, Should fix, Skip), exact input or screenshot, what happened, what should happen, and why a judge would care.

C. ONE FINAL FIX PROMPT: a single copy-paste block for developers who have not seen this review. Include only Must fix and Should fix items, in the order to do them, in two sections:
   - Lane A: validation, decoding, error messages, suggestions, reading pasted lists, export contents
   - Lane B: layout, visual design, phone, accessibility, interaction, performance, deployment
For each item give the ID, the problem, exact steps to reproduce, the required result, and how to prove it is fixed. Write every input and expected answer in full. Describe the outcome wanted, not the code, because you have not seen the code.
End the block with these rules: find the root cause before changing anything; for logic bugs, write the failing test first; fix only what is listed; no redesign and no new features; one commit per ID; run all checks after each; if you disagree with an item, explain why instead of changing it; never write the name of any AI tool or AI company outside ai-chats/, and add no co-author lines; do not push without asking me.

D. FOR ME: in plain English, the three weakest points a judge might raise and how to answer them honestly.


## Assistant

I'll start with the page as a new visitor, before doing any research.

**Tool: mcp__Claude_Browser__preview_start**

```
{
 "url": "https://cin-checker-sigma.vercel.app"
}
```

**Tool: ToolSearch**

```
{
 "query": "select:WebSearch,mcp__ccd_view__show_pane"
}
```

**Tool: Bash** (Check which test tools are installed)

```
node -v; python --version; npx --version; ls "/c/Program Files/Google/Chrome/Application/chrome.exe" "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"; pwd
```

Result:

```
{
  "serverId": "preview-local_68a243c0-2679-4d83-b5d1-08f20f92520c",
  "tabId": "seed",
  "paneGeneration": "c2e5d46f",
  "reused": false,
  "type": "browser",
  "navOk": true
}
Browser pane opened. This call started no server, so there is nothing for preview_stop to stop. Use tabId "seed" with read_page / computer / navigate. The Browser pane is closed, minimized, behind another tab or covered just now, so the user may not see this page (if the user should look, show_pane brings it forward).

On screen now:
banner [ref_3318]
 heading "Check CINs and LLPINs" [ref_3319]
 generic "Paste a list to see what each number means and what is wrong with it." [ref_3320]
main [ref_3321]
 label "CINs or LLPINs, one per line" [ref_3322]
 textbox "CINs or LLPINs, one per line" [ref_3323]
 generic "Numbers are checked in your browser. They are not uploaded." [ref_3324]
 button "Try an example" [ref_3325] type="button"
 button "Clear" [ref_3326] type="button"
 region [ref_3327]
  heading "What a CIN tells you" [ref_3328]
  list [ref_3329]
   listitem [ref_3330]
    generic "Listing status" [ref_3331]
    generic "Listed" [ref_3332]
   listitem [ref_3333]
    generic "17110" [ref_3334]
    generic "Industry code" [ref_3335]
    generic "Main activity" [ref_3336]
   listitem [ref_3337]
    generic "State" [ref_3338]
    generic "Maharashtra" [ref_3339]
   listitem [ref_3340]
    generic "1973" [ref_3341]
    generic "Year" [ref_3342]
    generic "Registered" [ref_3343]
   listitem [ref_3344]
 
[shortened: 2,188 characters in all]
```

Result:

```
[image]
[image]
```

Result:

```
v22.14.0
Python 3.11.9
10.9.2
/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe
/c/Program Files/Google/Chrome/Application/chrome.exe
/c/Users/[user]/AppData/Local/Claude-Data/claude_pzs8sxrjxfjjc/scratch-workspaces/366778bd-d4f5-4941-be8e-8400f7b01b7f/f61c7ec9-fa45-4bbe-9218-df83dd04aa65/scratch-2026-12-23-02f2ce
```

**Tool: mcp__Claude_Browser__computer**

```
{
 "action": "screenshot"
}
```

Result:

```
[image]
[Image: source: C:\Users\[user]\.claude\projects\C--Users-[user]-AppData-Local-Claude-Data-claude-pzs8sxrjxfjjc-scratch-workspaces-366778bd-d4f5-4941-be8e-8400f7b01b7f-f61c7ec9-fa45-4bbe-9218-df83dd04aa65-scratch-2026-12-23-02f2ce\094b2df7-36fd-49f2-873b-548185fa10f6\tool-results\mcp-Claude_Browser-blob-1798022997453-hrlva5.jpg]
Screenshot size: 1024x768


Tab Context:
- Executed on tabId: seed
- Available tabs:
  • tabId seed: "Check CINs and LLPINs: listing, state, year and type" ("https://cin-checker-sigma.vercel.app/")
```

**Tool: WebSearch**

```
{
 "query": "CIN corporate identification number format 21 digits listing status industry code state code year ownership type PLC PTC FTC GOI SGC NPL GAP GAT ULL ULT OPC FLC meaning",
 "mode": "standard"
}
```

**Tool: WebSearch**

```
{
 "query": "MCA new CIN state code 2026 new Registrar of Companies offices CIN state codes change Odisha OD Telangana TS Uttarakhand UK Ladakh",
 "mode": "extended"
}
```

**Tool: WebSearch**

```
{
 "query": "LLPIN format AAA-0001 seven character alphanumeric LLP identification number ACA-1234 hyphen format MCA",
 "mode": "standard"
}
```

**Tool: Bash** (Install test tools in the scratch folder and read the page headers and HTML)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad && mkdir -p t && cd t && npm init -y >/dev/null && PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 npm i playwright-core @axe-core/playwright axe-core lighthouse 2>&1 | tail -3; curl -sI https://cin-checker-sigma.vercel.app; curl -s https://cin-checker-sigma.vercel.app | head -c 9000
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
npm audit fix

Run `npm audit` for details.
HTTP/1.1 200 OK
Accept-Ranges: bytes
Access-Control-Allow-Origin: *
Age: 95
Cache-Control: public, max-age=0, must-revalidate
Content-Disposition: inline
Content-Length: 7227
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
Content-Type: text/html; charset=utf-8
Date: Wed, 23 Dec 2026 10:50:28 GMT
Etag: "442ca7f71b48c01285ffb1818612f301"
Last-Modified: Wed, 23 Dec 2026 10:48:53 GMT
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), clipboard-read=(), clipboard-write=(self)
Referrer-Policy: no-referrer
Server: Vercel
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
X-Vercel-Cache: HIT
X-Vercel-Id: bom1::bps8s-1798023028869-27aca196de5e

<!doctype html>
<html lang="en-IN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Check CINs and LLPINs: listing, state, year and type</title>
    <meta
      name="description"
      content="Paste CINs and LLPINs to see whether each one is correctly formed, what is wrong with it, and the listing status, state, year and company type it contains."
    />
    <meta name="theme-color" content="#ffffff" />
    <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
    <meta 
[shortened: 8,362 characters in all]
```

The page is a small static site with a strict security policy. Next is the format research, with several sources fetched in parallel.

**Tool: Bash** (Fetch and read format sources in parallel)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad && mkdir -p web && cd web
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 Safari/537.36"
get(){ curl -sL --max-time 25 -A "$UA" "$2" -o $1.html; }
get wiki "https://en.wikipedia.org/wiki/Corporate_Identification_Number" &
get falcon "https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html" &
get dev "https://dev.to/datadaemon/how-many-companies-were-registered-in-india-in-october-2026-17622-new-companies-by-state-type-2h9b" &
get apify "https://apify.com/data_daemon/india-new-company-registrations" &
get incorpx "https://www.incorpx.io/blog/new-roc-offices-2026-bifurcation-impact" &
get corpintel "https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences" &
wait
cat > ../strip.py <<'E'
import sys,re,html
for f in sys.argv[1:]:
    s=open(f,encoding='utf8',errors='replace').read()
    s=re.sub(r'(?s)<(script|style|svg)\b.*?</\1>','',s)
    s=re.sub(r'<(br|/p|/tr|/li|/h\d|/div)[^>]*>','\n',s); s=re.sub(r'</t[dh]>',' | ',s)
    s=html.unescape(re.sub(r'<[^>]+>','',s)); s=re.sub(r'[ \t]+',' ',s); s=re.sub(r'\n\s*\n+','\n',s)
    open(f.replace('.html','.txt'),'w',encoding='utf8').write(s)
E
python -I ../strip.py *.html; wc -c *.txt
echo ==WIKI; head -c 9000 wiki.txt
echo; echo ==DEV; grep -niE "code|\b(MR|ME|DC|UW|WR|TZ|PZ)\b" dev.txt | cut -c1-400 | head -40
echo ==APIFY; grep -niE "roc|code|LLPIN|\bMR\b" apify.txt | cut -c1-400 | head -40
```

**Tool: Bash** (Read the state code and LLPIN articles)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/web; sleep 6; echo ==FALCON; grep -v '^ *$' falcon.txt | cut -c1-500 | head -220 | tail -190; echo ==CORPINTEL; grep -niE "llpin|charact" corpintel.txt | cut -c1-500 | head -40; echo ==INCORPX;  grep -niE "code|CIN" incorpx.txt | cut -c1-400 | head -30
```

**Tool: WebSearch**

```
{
 "query": "company CIN \"2026PTC\" \"MR2026PTC\" OR \"ME2026PTC\" OR \"DC2026PTC\" OR \"UW2026PTC\" OR \"WR2026PTC\" private limited",
 "mode": "extended"
}
```

**Tool: WebSearch**

```
{
 "query": "CIN company \"TN\" \"TZ\" Coimbatore \"TZ2020PTC\" private limited CIN U ; \"PN2015PTC\" Pune private limited CIN",
 "mode": "standard"
}
```

**Tool: WebSearch**

```
{
 "query": "CIN codes GAP \"general association public\" GAT ULL ULT NPL FLC FTC SGC GOI \"limited by guarantee\" list of company type codes in CIN MCA",
 "mode": "standard"
}
```

Result:

```
25906 apify.txt
  9386 corpintel.txt
 14034 dev.txt
 13637 falcon.txt
 62595 incorpx.txt
   752 wiki.txt
126310 total
==WIKI

Wikimedia Error
Error
We suspect this request is automated: if so, please respect our robot policy (https://w.wiki/4wJS). If you think you were incorrectly blocked, please contact noc@wikimedia.org reporting this message (01f0bde)
Wikimedia Status 
If you report this error to the Wikimedia System Administrators, please include the details below.
Request served via cp5026 cp5026, Varnish XID 1058311626
Upstream caches: cp5026 int
Error: 429, We suspect this request is automated: if so, please respect our robot policy (https://w.wiki/4wJS). If you think you were incorrectly blocked, please contact noc@wikimedia.org reporting this message (01f0bde) at Wed, 23 Dec 2026 10:50:43 GMT
Sensitive client informationIP address: [IP removed]

==DEV
42:One in four new CINs (26%) carries a newer state code: UW, PN, MR, DC, WR, ME or TZ. A CIN lookup table that only knows the classic codes (MH, UP, DL...) leaves these companies without a state.
44:Source: the MCA register as mirrored by companies.dubleu.co, a public company directory that lists incorporations by date. Fetched with the India New Company Registrations Actor on Apify, in listing mode (includeDetails: false), which reads the date lists and decodes each CIN without opening company pages. Runs B2Wxf3ZJDh3Wqu6WP (14,456 rows; the directory rate-limited five list pages) and zxFn
45:What the CIN te
[shortened: 8,008 characters in all]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

**Tool: Bash** (Read the type-code table and 2026 code counts)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/web; grep -v '^ *|* *$' falcon.txt | sed -n '/Uttar Pradesh |/,$p' | cut -c1-600 | head -150
UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 Safari/537.36"
sed -n 185,222p dev.txt
grep -niE "PRC|LH|GAP" dev.txt apify.txt | cut -c1-300 | head
```

**Tool: WebSearch**

```
{
 "query": "Ladakh company CIN \"LH2023PTC\" OR \"LH2024PTC\" OR \"LA2022PTC\" OR \"LH2022PTC\" Leh private limited",
 "mode": "extended"
}
```

**Tool: WebSearch**

```
{
 "query": "CIN \"GAP\" limited by guarantee company India \"GAP0\" chamber of commerce OR association CIN U91110 \"GAP\" zaubacorp class of company public guarantee association",
 "mode": "extended"
}
```

**Tool: WebSearch**

```
{
 "query": "producer company limited CIN \"2026PRC\" OR \"2025PRC\" OR \"2024PRC\" MCA company type code PRC farmer producer company",
 "mode": "extended"
}
```

**Tool: WebSearch**

```
{
 "query": "oldest company India CIN incorporated 1863 OR 1857 OR 1851 \"WB1863PLC\" OR \"MH1863PLC\" OR \"WB1857\" OR \"TN1836\" CIN",
 "mode": "standard"
}
```

**Tool: WebSearch**

```
{
 "query": "Uttarakhand company CIN \"UT2024PTC\" \"UR2020PTC\" \"UK2024PTC\" Dehradun private limited; Dadra and Nagar Haveli and Daman and Diu CIN \"DH2022PTC\" OR \"DN2022PTC\"",
 "mode": "extended"
}
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Result:

```
[web content left out]
```

Research has settled the format, including codes that sources disagree on. I'm writing the expected answers down now, before any input goes into the page.

**Tool: Bash** (Save expected answers and build the test harness, without running it)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && cat > expected.json <<'E'
[
["L17110MH1973PLC019786","VALID","listed, Maharashtra, 1973, public"],
["L85110KA1981PLC013115","VALID","listed, Karnataka, 1981, public"],
["U72900MH2016PTC281055","VALID","unlisted, Maharashtra, 2016, private"],
["U46494DC2026PTC469662","VALID","Delhi (RoC Delhi II), 2026, private"],
["U62020UW2026PTC256589","VALID","Uttar Pradesh (UW), 2026"],
["U62011MR2026PTC460001","VALID","Maharashtra (MR), 2026"],
["U62011ME2026PTC460002","VALID","Maharashtra (ME Nagpur), 2026"],
["U62011WR2026PTC290001","VALID","West Bengal (WR), 2026"],
["U35100TZ2026PTC041682","VALID","Tamil Nadu (TZ Coimbatore), 2026"],
["U45200PN2015PTC155188","VALID","Maharashtra (PN Pune), 2015"],
["U46692TS2026PTC221779","VALID","Telangana (TS)"],
["U72200TG2010PTC068001","VALID","Telangana (TG older)"],
["U51909UR2020PTC011209","VALID","Uttarakhand (UR older)"],
["U46909UT2024PTC018024","VALID","Uttarakhand (UT)"],
["U62011OD2024PTC045001","VALID","Odisha (OD)"],
["U15100OR1998PTC005432","VALID","Odisha (OR older)"],
["U25200CT2026PTC020156","VALID","Chhattisgarh (CT)"],
["U55101LH2023PTC000012","VALID","Ladakh (LH)"],
["U55101SK2015PTC000123","VALID","Sikkim"],
["U74999DN2012PTC000400","VALID","Dadra and Nagar Haveli"],
["U74999DD2012PTC004400","VALID","Daman and Diu"],
["U91110MH2000GAP128069","VALID","public, limited by guarantee"],
["U51109WB1883GAP000462","VALID","West Bengal, 1883, limited by guarantee"],
["U74999DL1995GAT070001","VALID","private, limited by guarantee"],
["U65990DL1950ULL001800","VALID","public unlimited liability"],
["U65990DL1950ULT001801","VALID","private unlimited liability"],
["U40101DL1975GOI007966","VALID","central government company"],
["U40109KA1999SGC025521","VALID","state government company"],
["U80211TZ2011NPL017197","VALID","Section 8 not for profit"],
["U74999KA2018FTC112233","VALID","private subsidiary of foreign company"],
["U74999KA2008FLC045678","VALID","public subsidiary of foreign company"],
["U72900KA2019OPC123456","VALID","One Person Company"],
["L99999MH1863PLC000002","VALID","1863 is plausible (Companies Act 1850/57)"],
["AAA-0001","VALID LLP","LLP; no state, year, listing"],
["AAB1234","VALID LLP","LLP, hyphen optional"],
["aca-1234","VALID LLP","LLP lowercase accepted"],
["U62011KA2027PTC230412","INVALID","year in the future"],
["U62011KA2126PTC230412","INVALID","year in the future"],
["L17110MH1973PLC01978","INVALID","20 characters, one short, reg number short"],
["L17110MH1973PLC0197866","INVALID","22 characters, one too many"],
["L17110MH197PLC019786","INVALID","year has 3 digits"],
["L17110XX1973PLC019786","INVALID","unknown state code XX"],
["L17110MH1973ABC019786","INVALID","unknown type ABC"],
["X17110MH1973PLC019786","INVALID","first letter must be L or U"],
["X17110XX2050ABC019786","INVALID","FOUR errors: X, XX, 2050, ABC all named"],
["L1711OMH1973PLC019786","INVALID","letter O where digit needed; suggest L17110MH1973PLC019786"],
["L17110MH1973PLC0I9786","INVALID","letter I for 1; suggest L17110MH1973PLC019786"],
["U72900KA20190PC123456","INVALID","0PC should be OPC; suggest U72900KA2019OPC123456"],
["l17110mh1973plc019786","VALID","lowercase tidy"],
["L 17110 MH 1973 PLC 019786","VALID","spaces tidy, one entry"],
["L-17110-MH-1973-PLC-019786","VALID","hyphens tidy"],
["CIN: L17110MH1973PLC019786","VALID","label ignored"],
["CIN No. - L17110MH1973PLC019786.","VALID","label and full stop ignored"],
["LLPIN: AAA-0001","VALID LLP","label ignored"],
["1. L17110MH1973PLC019786","VALID","list number ignored"],
["2) AAA-0001","VALID LLP","list number ignored"],
["Reliance Industries Limited\tL17110MH1973PLC019786\tMumbai","VALID","spreadsheet row: one valid"],
["Reliance Industries Ltd,L17110MH1973PLC019786,Active","VALID","csv row: one valid"],
["L17110MH1973PLC019786, L85110KA1981PLC013115","2 VALID","two numbers on one line"],
["L17110MH1973PLC019786 AAA-0001","2 VALID","CIN and LLPIN on a line"],
["L17110MH1973PLC019786, L17110XX1973PLC019786","1 VALID + 1 INVALID","broken one must not vanish"],
["L17110MH1973PLC019786\nl17110mh1973plc019786\nL17110MH1973PLC019786","3 VALID","repeats flagged or at least counted consistently"],
["\n\nL17110MH1973PLC019786\n\n\n","VALID","blank lines ignored, 1 result"],
["27AAACR5055K1Z5","INVALID","recognised as GSTIN"],
["AAACR5055K","INVALID","recognised as PAN"],
["00001695","INVALID","DIN: 8 digits, not CIN/LLPIN"],
["F01234","INVALID","FCRN of foreign company, not CIN/LLPIN"],
["Reliance Industries Limited","INVALID","a name, not a number"],
["😀","INVALID","no number"],
["<img src=x onerror=alert(1)>","INVALID","shown as text"],
["=1+1","INVALID","shown as text; export safe"],
["AAA-00O1","INVALID","letter O; suggest AAA-0001"],
["AAA-001","INVALID","one digit short"],
["AA1-0001","INVALID","third character must be letter"],
["AAA-00012","INVALID","one digit too many"],
["U62011TS2010PTC068001","VALID or caution","TS with 2010: real re-coding possible, must not be flat invalid"],
["U62011DC2015PTC280001","VALID or caution","DC is new in 2026; a move/re-code possible; caution ok"],
["L17110UK1973PLC019786","INVALID","UK not a CIN code; hint UT/UR"],
["L17110MH1849PLC019786","INVALID or caution","before first companies act 1850"],
["L17110MH1973PLC000000","INVALID or caution","registration number of zero"],
["   ","EMPTY","guide or useful message"]
]
E
cat > h.mjs <<'E'
import {chromium} from 'playwright-core';
export const URL='https://cin-checker-sigma.vercel.app/';
export const A='L17110MH1973PLC019786';
export async function open(o={}){const b=await chromium.launch({channel:'chrome',headless:true});
 const c=await b.newContext({viewport:{width:1280,height:900},...o});const p=await c.newPage();
 p.errs=[];p.dialogs=0;p.on('console',m=>{if(['error','warning'].includes(m.type()))p.errs.push(m.text())});p.on('pageerror',e=>p.errs.push('PAGEERR '+e.message));p.on('dialog',d=>{p.dialogs++;d.dismiss()});
 p.reqs=[];p.on('request',r=>p.reqs.push(r.method()+' '+r.url()));
 await p.goto(URL,{waitUntil:'networkidle'});return{b,c,p}}
export async function run(p,v,ms=350){await p.fill('#numbers','');await p.fill('#numbers',v);await p.waitForTimeout(ms);return read(p)}
export const read=p=>p.evaluate(()=>({rows:[...document.querySelectorAll('#rows > li')].slice(0,30).map(r=>r.innerText.replace(/\s*\n\s*/g,' | ')),n:document.querySelectorAll('#rows > li').length,sum:document.querySelector('#summary').textContent,st:document.querySelector('#entry-status').textContent,guide:!document.querySelector('#guide').hidden,cnt:[...document.querySelectorAll('.count')].map(x=>x.textContent).join('/')}));
E
cp expected.json "$OLDPWD/expected-answers.json"
cat > correct.mjs <<'E'
import {open,run} from './h.mjs';import fs from 'fs';
const L=JSON.parse(fs.readFileSync('expected.json'));const {b,p}=await open();const out=[];
for(const [i,e,w] of L){const r=await run(p,i);out.push({i,e,w,r});console.log(`#${out.length} ${JSON.stringify(i)}\n  EXP ${e}: ${w}\n  GOT [${r.cnt}] ${r.rows.join(' ## ')||'(none) st='+r.st+' guide='+r.guide}`)}
console.log('ERR',p.errs,'dialogs',p.dialogs,'reqs',[...new Set(p.reqs)]);
await b.close();
E
echo saved $(node -e "console.log(require('./expected.json').length)") inputs at $(date)
```

Result:

```
saved 81 inputs at Wed Dec 23 16:21:57 IST 2026
Shell cwd was reset to C:\Users\[user]\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\scratch-workspaces\366778bd-d4f5-4941-be8e-8400f7b01b7f\f61c7ec9-fa45-4bbe-9218-df83dd04aa65\scratch-2026-12-23-02f2ce
```

The 81 expected answers are saved. Now I'll run them all on the live page.

**Tool: Bash** (Run the 81 inputs on the live page)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && time node correct.mjs
```

**Tool: Bash** (Read the page's reference tables and example output)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && cat > ref.mjs <<'E'
import {open,run,A} from './h.mjs';
const {b,p}=await open();
await p.click('#reference summary');console.log(await p.innerText('#state-codes'));console.log(await p.innerText('#type-codes'));
await p.click('#example');await p.waitForTimeout(400);console.log(await p.inputValue('#numbers'));console.log(await p.innerText('.output'));
console.log(await p.evaluate(()=>document.querySelector('#rows').innerHTML.slice(0,5000)));
await b.close();
E
node ref.mjs
```

Result:

```
#1 "L17110MH1973PLC019786"
  EXP VALID: listed, Maharashtra, 1973, public
  GOT [1/1/0/0] Line | 1 | Valid | L17110MH1973PLC019786 | Kind | Listed company | State | Maharashtra | Year | 1973 | Type | Public limited company
#2 "L85110KA1981PLC013115"
  EXP VALID: listed, Karnataka, 1981, public
  GOT [1/1/0/0] Line | 1 | Valid | L85110KA1981PLC013115 | Kind | Listed company | State | Karnataka | Year | 1981 | Type | Public limited company
#3 "U72900MH2016PTC281055"
  EXP VALID: unlisted, Maharashtra, 2016, private
  GOT [1/1/0/0] Line | 1 | Valid | U72900MH2016PTC281055 | Kind | Unlisted company | State | Maharashtra | Year | 2016 | Type | Private limited company
#4 "U46494DC2026PTC469662"
  EXP VALID: Delhi (RoC Delhi II), 2026, private
  GOT [1/1/0/0] Line | 1 | Valid | U46494DC2026PTC469662 | Kind | Unlisted company | State | Delhi | (Delhi-II RoC) | Year | 2026 | Type | Private limited company
#5 "U62020UW2026PTC256589"
  EXP VALID: Uttar Pradesh (UW), 2026
  GOT [1/1/0/0] Line | 1 | Valid | U62020UW2026PTC256589 | Kind | Unlisted company | State | Uttar Pradesh | (Noida RoC) | Year | 2026 | Type | Private limited company
#6 "U62011MR2026PTC460001"
  EXP VALID: Maharashtra (MR), 2026
  GOT [1/1/0/0] Line | 1 | Valid | U62011MR2026PTC460001 | Kind | Unlisted company | State | Maharashtra | (Mumbai-II RoC) | Year | 2026 | Type | Private limited company
#7 "U62011ME2026PTC460002"
  EXP VALID: Maharashtra (ME Nagpur), 2026
  GOT [1/1/0/0] Line | 1 | Valid | U62011ME2026PTC4600
[shortened: 19,147 characters in all]
```

Result:

```
AN
Andaman and Nicobar Islands
AP
Andhra Pradesh
AR
Arunachal Pradesh
AS
Assam
BR
Bihar
CH
Chandigarh
CT
Chhattisgarh
DN
Dadra and Nagar Haveli
DD
Daman and Diu
DL
Delhi
GA
Goa
GJ
Gujarat
HR
Haryana
HP
Himachal Pradesh
JK
Jammu and Kashmir
JH
Jharkhand
KA
Karnataka
KL
Kerala
LH
Ladakh
LD
Lakshadweep
MP
Madhya Pradesh
MH
Maharashtra
MN
Manipur
ML
Meghalaya
MZ
Mizoram
NL
Nagaland
PY
Puducherry
PB
Punjab
RJ
Rajasthan
SK
Sikkim
TN
Tamil Nadu
TR
Tripura
UP
Uttar Pradesh
WB
West Bengal
OR
Odisha
OD
Odisha
TG
Telangana
TS
Telangana
UR
Uttarakhand
UT
Uttarakhand
PN
Maharashtra (Pune RoC)
TZ
Tamil Nadu (Coimbatore RoC)
DC
Delhi (Delhi-II RoC)
MR
Maharashtra (Mumbai-II RoC)
ME
Maharashtra (Nagpur RoC)
UW
Uttar Pradesh (Noida RoC)
WR
West Bengal (Kolkata-II RoC)
PTC
Private limited company
PLC
Public limited company
OPC
One-person company
GOI
Central government company
SGC
State government company
NPL
Not-for-profit company (Section 8)
FTC
Private company, subsidiary of a foreign company
FLC
Public company, subsidiary of a foreign company
PLN
Nidhi company (public)
GAP
Public company, limited by guarantee
GAT
Private company, limited by guarantee
ULL
Public company, unlimited liability
ULT
Private company, unlimited liability
L17110MH1973PLC019786
U72900KA2010PTC086596
L1711OMH1973PLC019786
L72900KA2010PTC086596
AAB-1234
Results

“Valid” means correctly formed. It does not mean the company exists or is active.

All 5
Valid 3
Check 1
Not valid 1
Copy table
Download CSV

Line
Status
Numbe
[shortened: 5,726 characters in all]
```

**Tool: Bash** (Run faulty input, injection and feature tests in four parallel browsers)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && mkdir -p out dl
cat > f1.mjs <<'E'
import {open,run,A} from './h.mjs';const {b,p}=await open();const G=/first letter|listing/i,seg=i=>i==0?['L',/first letter|listing/i]:i<6?['IND',/industry/i]:i<8?['STATE',/state|RoC/i]:i<12?['YEAR',/year/i]:i<15?['TYPE',/type/i]:['REG',/registration/i];
let n=0,f=0;const t=async(name,v,ok,exp)=>{n++;const r=await run(p,v,130);const g=ok(r);if(!g)f++;console.log(`${g?'ok  ':'FAIL'} ${name} ${JSON.stringify(v)} EXP ${exp} GOT [${r.cnt}] ${r.rows.join(' ## ').replace(/Line \| 1 \| /g,'')||'(none) guide='+r.guide}`)};
const S='AN AP AR AS BR CH CT DN DD DL GA GJ HR HP JK JH KA KL LH LD MP MH MN ML MZ NL PY PB RJ SK TN TR UP WB OR OD TG TS UR UT PN TZ DC MR ME UW WR'.split(' '),T='PTC PLC OPC GOI SGC NPL FTC FLC PLN GAP GAT ULL ULT'.split(' ');
const okc=s=>{const m=s.match(/^([LU])(\d{5})([A-Z]{2})(\d{4})([A-Z]{3})(\d{6})$/);return m&&S.includes(m[3])&&T.includes(m[5])&&+m[4]>=1850&&+m[4]<=2026};
if(process.argv[2]=='a'){for(let i=1;i<=25;i++){const v=(A+'1234').slice(0,i);await t('len'+i,v,r=>i==21?r.cnt=='1/1/0/0':r.cnt=='1/0/0/1',i==21?'valid':'not valid')}
for(let i=0;i<11;i++)await reps(i)}else for(let i=11;i<21;i++)await reps(i);
async function reps(i){for(const c of ['Q','7','#',' ']){const v=A.slice(0,i)+c+A.slice(i+1);if(v==A)continue;const [s,re]=seg(i);const good=okc(v);await t('rep'+(i+1),v,r=>good?!/^1\/0\/0\/1/.test(r.cnt):(/^1\/0\/0\/1/.test(r.cnt)&&re.test(r.rows[0].replace(/state or/,''))),good?'well formed':'blame '+s)}}
const r=await run(p,A,200);console.log('AFTER',r.cnt,'errs',p.errs,'N',n,'F',f);await b.close();
E
cat > f2.mjs <<'E'
import {open,run,A} from './h.mjs';const {b,p}=await open();const Z='\u200b',R='\u202e';
const L=[['order','MHL171101973PLC019786','not valid'],['order2','019786PLC1973MH17110L','not valid'],['joined',A+'L85110KA1981PLC013115','2 found, or says two joined'],['split','L17110MH197\n3PLC019786','not valid, ideally says split'],['split2','L17110MH1973\nPLC019786','not valid/ideally split'],
...['0000','1849','1850','2026','2027','9999'].map(y=>['yr'+y,'L17110MH'+y+'PLC019786',(y=='1850'||y=='2026')?'valid':'not valid, year']),['reg0','L17110MH1973PLC000000','caution/not valid'],
['cyrC','L17110MH1973PL\u0421019786','not valid or repaired, C named as look-alike'],['cyrM','L17110\u041cH1973PLC019786','same for M'],['fullwidth','Ｌ１７１１０ＭＨ１９７３ＰＬＣ０１９７８６','valid after folding or explains'],['hindi','L१७११०MH१९७३PLC०१९७८६','valid after folding or explains'],['hindi1','L17110MH1973PLC01978६','explained'],['zwsp',A.slice(0,8)+Z+A.slice(8),'valid'],['rlo',R+A,'valid'],['nbsp','\u00a0'+A+'\u00a0','valid'],['bom','\ufeff'+A,'valid'],['endash','AAA\u20130001','valid LLP'],['emdash','AAA\u20140001','valid LLP'],['cyrLLP','\u0410\u0410\u0410-0001','explained'],['greek','L17110MH1973PLC\u039f19786','explained'],
...['constructor','__proto__','toString','null','undefined','NaN'].map(w=>['word',w,'not valid']),
...['constructor','__proto__','toString','null','undefined','NaN','CON'].flatMap(w=>[['wState','L17110'+w+'1973PLC019786','not valid'],['wType','L17110MH1973'+w+'019786','not valid']]),
['script','<script>alert(1)</script>','text'],['svg','<svg onload=alert(1)>','text'],['brk','"><b>test</b>','text'],['js','javascript:alert(1)','text'],
...['<script>alert(1)</script>','<img src=x onerror=alert(1)>','<svg onload=alert(1)>','"><b>test</b>'].map(x=>['inCIN','L17110'+x+'1973PLC019786','text not valid']),['inCIN2','L17110MH1973PLC<b>019786','text'],
['formula','=1+1','not valid'],['formula','+1+1','not valid'],['formula','-1+1','not valid'],['formula','@SUM(1+1)','not valid'],['formula','\t=1+1','not valid'],['q','He said "hi", ok','not valid'],['formulaCIN','='+A,'valid or explained'],['quoted','"'+A+'"','valid'],['paren','('+A+')','valid'],['semi',A+';AAA-0001','2 valid'],['pipe','| '+A+' | AAA-0001 |','2 valid'],['slash',A+'/AAA-0001','2 valid'],['label2','Corporate Identity Number: '+A,'valid'],['sentence','Our CIN is '+A+' and GSTIN is 27AAACR5055K1Z5','CIN valid; GSTIN noted'],['labelLLP','LLPIN No AAB-1234','valid'],['nolabel','CIN'+A,'valid'],['bullet','• '+A,'valid'],['num3','12 '+A,'valid'],['num4','1.'+A,'valid'],['num5','(a) '+A,'valid'],['header','S.No,Company,CIN\n1,Foo Ltd,'+A,'1 valid, header harmless'],['spaceLLP','AAA 0001','valid'],['PANrow','ABC Pvt Ltd\tAAACR5055K\t'+A,'valid'],['date','2024 '+A,'valid'],['twoSpaced','L17110 MH1973 PLC019786 L85110KA1981PLC013115','2 valid'],['oldstate','U72200CG2010PTC068001','CG hint CT'],['oldstate','U72200TL2010PTC068001','not valid'],['LA','U72200LA2022PTC000012','?'],['nidhi','U65990TN2014PLN095791','valid'],['IFLN','U72200MH2010PRC068001','not valid'],['L OPC','L72900KA2019OPC123456','caution'],['OPC early','U72900KA2005OPC123456','OPC only since 2013: caution'],['NIC','L00000MH1973PLC019786','industry 00000: ok or caution'],['0U','072900KA2010PTC086596','suggest U/L? '],['1L','117110MH1973PLC019786','suggest L'],['llpO','AAA-OOO1','suggest AAA-0001'],['2err O','L17I1OMH1973PLCO19786','suggest A'],['S5','L17110MH1973PLC0S9786','no guess or guess'],['BAreg','MH-1973-019786','not valid'],['llp0000','AAA-0000','valid or caution'],['kannada','ಕರ್ನಾಟಕ','message'],['punct','---','message'],['dots','...','message']];
for(const [k,v,e] of L){const r=await run(p,v,120);console.log(`${k} ${JSON.stringify(v)} EXP ${e}\n   GOT [${r.cnt}] ${r.rows.join(' ## ')||'(none) st='+r.st+' guide='+r.guide}`)}
console.log('dom injected:',await p.evaluate(()=>document.querySelectorAll('#rows b,#rows img,#rows script,#rows svg').length),'dialogs',p.dialogs,'errs',p.errs,'after',(await run(p,A,200)).cnt,'N',L.length);await b.close();
E
cat > feat.mjs <<'E'
import {open,run,read,A} from './h.mjs';import fs from 'fs';
const {b,c,p}=await open({acceptDownloads:true});await c.grantPermissions(['clipboard-read','clipboard-write']);
const es=()=>p.evaluate(()=>[document.querySelector('#entry-status').textContent,document.querySelector('#export-status').textContent,document.querySelector('#undo').hidden,document.activeElement.id||document.activeElement.tagName+'.'+document.activeElement.className]);
const log=(k,v)=>console.log(k,JSON.stringify(v));
await p.click('#clear');log('clear empty',await es());await p.dblclick('#example');await p.waitForTimeout(300);log('dbl example',[(await read(p)).cnt,await es(),await p.inputValue('#numbers')]);
await p.click('#undo').catch(e=>log('undo x',e.message.slice(0,80)));await p.waitForTimeout(200);log('undo example',[await p.inputValue('#numbers'),await es()]);
await run(p,'my text');await p.click('#example');await p.waitForTimeout(200);log('example over text',[await es()]);await p.click('#undo');await p.waitForTimeout(200);log('undo',await p.inputValue('#numbers'));
await run(p,A);await p.dblclick('#clear');await p.waitForTimeout(200);log('dbl clear',[await p.inputValue('#numbers'),await es()]);if(await p.isVisible('#undo')){await p.click('#undo');await p.waitForTimeout(200);log('undo clear',await p.inputValue('#numbers'))}
const bad='L1711OMH1973PLC019786';await run(p,[bad,bad,'x '+bad,bad].join('\n'));log('sugg btns',await p.locator('[data-use]').count());await p.locator('[data-use]').nth(1).click();await p.waitForTimeout(300);log('apply 2nd',[await p.inputValue('#numbers'),await es(),(await read(p)).cnt]);if(await p.isVisible('#undo')){await p.click('#undo');await p.waitForTimeout(200);log('undo apply',await p.inputValue('#numbers'))}
await p.locator('[data-use]').nth(2).click();await p.waitForTimeout(300);log('apply in-line text',await p.inputValue('#numbers'));
await run(p,bad);await p.locator('[data-use]').first().dblclick();await p.waitForTimeout(300);log('dbl apply',[await p.inputValue('#numbers'),await es()]);await p.focus('#numbers');await p.keyboard.press('Control+z');await p.waitForTimeout(200);log('ctrl+z after apply',await p.inputValue('#numbers'));
// filters
const mix=[A,'L72900KA2010PTC086596',bad,'AAA-0001'].join('\n');await run(p,mix);for(const f of ['valid','check','invalid','all']){await p.dblclick(`[data-filter=${f}]`);await p.waitForTimeout(120);log('filter '+f,[(await read(p)).rows.map(x=>x.slice(0,40)),await p.getAttribute(`[data-filter=${f}]`,'aria-pressed')])}
await p.click('[data-filter=check]');await run(p,A);log('filter kept, no matches',[(await read(p)).cnt,await p.innerText('.output')]);await p.click('[data-filter=all]');
// export
const nasty=[A,'=1+1','+1+1','-1+1','@SUM(1+1)','\t=1+1','He said "hi", ok','<img src=x onerror=alert(1)>','L72900KA2010PTC086596',bad,'X17110XX2050ABC019786','AAA-0001',"'=1+1",'=HYPERLINK("http://x","y")','ＡＡＡ-0001','=1+1\tfoo',A].join('\n');
await run(p,nasty);await p.click('#copy');await p.waitForTimeout(300);const clip=await p.evaluate(()=>navigator.clipboard.readText());fs.writeFileSync('out/clip.tsv',clip);log('copy',await es());
let [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);await d.saveAs('dl/all.csv');log('dl',[d.suggestedFilename(),await es()]);
await p.click('[data-filter=invalid]');[d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);await d.saveAs('dl/invalid.csv');log('dl filtered',[await es(),await p.innerText('.exports')]);
const raw=fs.readFileSync('dl/all.csv');log('BOM',[...raw.slice(0,3)]);console.log(raw.toString());console.log('---filtered\n'+fs.readFileSync('dl/invalid.csv','utf8'));console.log('---clip\n'+clip);
log('errs',[p.errs,p.dialogs]);await b.close();
E
node f1.mjs a > out/f1a.txt & node f1.mjs b > out/f1b.txt & node f2.mjs > out/f2.txt & node feat.mjs > out/feat.txt 2>&1 & wait
grep -hE "FAIL|AFTER" out/f1a.txt out/f1b.txt; echo; grep -h ^ok out/f1a.txt | head -36 | cut -c1-260; echo ======; cat out/f2.txt
```

**Tool: Bash** (Read feature results and check for exposed files)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && cat out/feat.txt; H=https://cin-checker-sigma.vercel.app
for u in .env .git/HEAD .git/config package.json vercel.json assets/index-CMM3ClV2.js.map assets/index-DlcG3Sgx.css.map src/main.ts README.md robots.txt sitemap.xml social-preview.png nope; do echo "$u $(curl -s -o /dev/null -w '%{http_code} %{content_type} %{size_download}' $H/$u)" & done; wait
curl -s $H/assets/index-CMM3ClV2.js -o out/app.js; wc -c out/app.js; tail -c 200 out/app.js; echo; grep -oiE "sourceMappingURL[^ ]*|api[_-]?key|secret|token|innerHTML|location\.(hash|search)|localStorage|fetch\(|sendBeacon|new Worker" out/app.js | sort | uniq -c
```

Result:

```
FAIL rep7 "L17110#H1973PLC019786" EXP blame STATE GOT [2/0/0/2] Not valid | L17110 | A CIN has 21 characters, but this has 6. Its parts could not be told apart. ## Not valid | H1973PLC019786 | The first letter must be L (listed) or U (unlisted), but this has “H”. | The industry code needs 5 digits, but “1973” has 4. | The state code needs 2 letters, but “PLC” has 3. | The year needs 4 digits, but “01978” has 5. | The company type is missing. It needs 3 letters. | The registration number needs 6 digits, but “6” has 1.
FAIL rep8 "L17110M#1973PLC019786" EXP blame STATE GOT [2/0/0/2] Not valid | L17110M | The state code needs 2 letters, but “M” has 1. | The year is missing. It needs 4 digits. | The company type is missing. It needs 3 letters. | The registration number is missing. It needs 6 digits. ## Not valid | 1973PLC019786 | The first letter is missing. It must be L (listed) or U (unlisted). | The industry code needs 5 digits, but “1973” has 4. | The state code needs 2 letters, but “PLC” has 3. | The year needs 4 digits, but “01978” has 5. | The company type is missing. It needs 3 letters. | The registration number needs 6 digits, but “6” has 1.
AFTER 1/1/0/0 errs [] N 67 F 2
AFTER 1/1/0/0 errs [] N 39 F 0

ok   len1 "L" EXP not valid GOT [1/0/0/1] Not valid | L | No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.
ok   len2 "L1" EXP not valid GOT [1/0/0/1] Not valid | L1 | No CIN or LLPIN was found here. A CIN has 21 characters. An L
[shortened: 29,321 characters in all]
```

Result:

```
clear empty ["","",true,"numbers"]
dbl example ["5/3/1/1",["Example added.","",false,"example"],"L17110MH1973PLC019786\nU72900KA2010PTC086596\nL1711OMH1973PLC019786\nL72900KA2010PTC086596\nAAB-1234"]
undo example ["L17110MH1973PLC019786\nU72900KA2010PTC086596\nL1711OMH1973PLC019786\nL72900KA2010PTC086596\nAAB-1234",["Undone.","",true,"numbers"]]
example over text [["Example added.","",false,"example"]]
undo "my text"
dbl clear ["",["Cleared.","",false,"numbers"]]
undo clear "L17110MH1973PLC019786"
sugg btns 4
apply 2nd ["L1711OMH1973PLC019786\nL17110MH1973PLC019786\nx L1711OMH1973PLC019786\nL1711OMH1973PLC019786",["Line 2 changed to L17110MH1973PLC019786.","",false,"LI.row valid"],"4/1/0/3"]
undo apply "L1711OMH1973PLC019786\nL1711OMH1973PLC019786\nx L1711OMH1973PLC019786\nL1711OMH1973PLC019786"
apply in-line text "L1711OMH1973PLC019786\nL1711OMH1973PLC019786\nx L17110MH1973PLC019786\nL1711OMH1973PLC019786"
dbl apply ["L17110MH1973PLC019786",["Line 1 changed to L17110MH1973PLC019786.","",false,"BODY."]]
ctrl+z after apply "L17110MH1973PLC019786"
filter valid [["Line | 1 | Valid | L17110MH1973PLC019786","Line | 4 | Valid | AAA-0001 | Kind | LLP"],"true"]
filter check [["Line | 2 | Check | L72900KA2010PTC086596"],"true"]
filter invalid [["Line | 3 | Not valid | L1711OMH1973PLC01"],"true"]
filter all [["Line | 1 | Valid | L17110MH1973PLC019786","Line | 2 | Check | L72900KA2010PTC086596","Line | 3 | Not valid | L1711OMH1973PLC01","Line | 4 | Valid | AAA-0001 | Kind | LLP"],"true"
[shortened: 3,386 characters in all]
```

**Tool: Bash** (Run export, rough-use, screenshot and accessibility checks in parallel)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && mkdir -p shots
# feature part 2: exports, read clipboard by pasting
cat > exp.mjs <<'E'
import {open,run,read,A} from './h.mjs';import fs from 'fs';
const {b,c,p}=await open({acceptDownloads:true});const bad='L1711OMH1973PLC019786';
const st=()=>p.innerText('#export-status');
const nasty=[A,'=1+1','+1+1','-1+1','@SUM(1+1)','\t=1+1','He said "hi", ok','<img src=x onerror=alert(1)>','L72900KA2010PTC086596',bad,'X17110XX2050ABC019786','AAA-0001',"'=1+1",'=HYPERLINK("http://x","y")','=1+1\tfoo',A,'a\u2028=1+1','＝1+1'].join('\n');
await run(p,nasty);await p.dblclick('#copy');await p.waitForTimeout(300);console.log('copy status',await st());
let [d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);await d.saveAs('dl/all.csv');console.log('dl',d.suggestedFilename(),await st());
await p.click('[data-filter=invalid]');[d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);await d.saveAs('dl/invalid.csv');console.log('filtered',await st(),'|',await p.innerText('.exports'));
const raw=fs.readFileSync('dl/all.csv');console.log('BOM',[...raw.slice(0,3)]);console.log(raw.toString());
await p.focus('#numbers');await p.keyboard.press('Control+a');await p.keyboard.press('Control+v');await p.waitForTimeout(300);const clip=await p.inputValue('#numbers');console.log('---clip\n'+clip);
console.log('tab counts',[...new Set(clip.split('\n').map(l=>l.split('\t').length))],'reparsed table',(await read(p)).cnt);
// data loss on double example
await run(p,'my own list '+A);await p.dblclick('#example');await p.waitForTimeout(300);await p.click('#undo');await p.waitForTimeout(200);console.log('LOSS TEST after dblclick example+undo:',JSON.stringify(await p.inputValue('#numbers')),'undo visible',await p.isVisible('#undo'));
// apply under filter
await run(p,[bad,A,bad,bad].join('\n'));await p.click('[data-filter=invalid]');await p.locator('[data-use]').first().click();await p.waitForTimeout(300);console.log('apply under filter',(await read(p)).cnt,(await read(p)).rows.length,'focus',await p.evaluate(()=>document.activeElement.outerHTML.slice(0,80)),await p.innerText('#entry-status'));await p.click('[data-filter=all]');
for(let i=0;i<2;i++){await p.locator('[data-use]').first().click();await p.waitForTimeout(150)}console.log('all three applied',(await read(p)).cnt);
let k=0;while(await p.isVisible('#undo')&&k<6){await p.click('#undo');await p.waitForTimeout(120);k++}console.log('undo steps',k,(await read(p)).cnt);
// native undo of typing
await p.fill('#numbers','');await p.focus('#numbers');await p.keyboard.type(A);await p.waitForTimeout(250);await p.keyboard.press('Control+z');await p.waitForTimeout(200);const u=await p.inputValue('#numbers');await p.keyboard.press('Control+y');await p.waitForTimeout(200);console.log('native undo/redo',JSON.stringify(u),await p.inputValue('#numbers'));
await p.click('#clear');await p.focus('#numbers');await p.keyboard.press('Control+z');await p.waitForTimeout(200);console.log('ctrl+z after clear',JSON.stringify(await p.inputValue('#numbers')));
console.log('errs',p.errs);await b.close();
E
cat > rough.mjs <<'E'
import {open,run,read,A} from './h.mjs';
const {b,c,p}=await open();const D='#numbers';const T=async(k,f)=>{const t=Date.now();const r=await f();console.log(k,Date.now()-t+'ms',JSON.stringify(r))};
const mk=(n,s)=>Array.from({length:n},(_,i)=>s(i)).join('\n');const good=mk(20000,i=>'U72900MH2016PTC'+String(100000+i)),mixd=mk(20000,i=>['U72900MH2016PTC'+String(100000+i),'L1711OMH1973PLC019786','AAA-0001','junk '+i][i%4]);
const set=v=>p.evaluate(v=>{const t=document.querySelector('#numbers');const s=performance.now();t.value=v;t.dispatchEvent(new Event('input',{bubbles:true}));return Math.round(performance.now()-s)},v);
const settle=n=>p.waitForFunction(n=>document.querySelector('.count').textContent.replace(/\D/g,'')==n,String(n),{timeout:30000}).then(()=>read(p)).then(r=>[r.cnt,r.n,r.sum]);
await p.evaluate(()=>{window.lt=[];new PerformanceObserver(l=>l.getEntries().forEach(e=>lt.push(Math.round(e.duration)))).observe({entryTypes:['longtask']})});
await T('20k good handler',()=>set(good));await T('20k good settle',()=>settle(20000));
await T('20k mixed',async()=>[await set(mixd),await settle(20000)]);
await T('filter invalid',()=>p.click('[data-filter=invalid]').then(()=>read(p)).then(r=>[r.cnt,r.n]));await p.click('[data-filter=all]');
await T('show more',async()=>{const a=await p.innerText('#more');await p.click('#more-button');return[a,(await read(p)).n,await p.innerText('#more')]});
await T('race: 20k then small',async()=>{await set(mixd);await set(A);await p.waitForTimeout(2500);const r=await read(p);return[r.cnt,r.rows]});
await T('race: 20k, filter, clear, paste',async()=>{await set(good);await p.click('[data-filter=valid]',{timeout:9000}).catch(()=>0);await p.click('#clear');await set('AAA-0001');await p.waitForTimeout(2500);const r=await read(p);return[r.cnt,r.rows]});
await T('typing after 20k',async()=>{await set(good);await settle(20000);await p.focus(D);const ts=[];for(const ch of '\nAAA-0001'){const s=Date.now();ch=='\n'?await p.keyboard.press('Enter'):await p.keyboard.type(ch);ts.push(Date.now()-s)}await p.waitForTimeout(1500);return[ts,(await read(p)).cnt]});
await T('100k char x',async()=>{await set('x'.repeat(1e5));await p.waitForTimeout(400);const r=await read(p);return[r.cnt,r.rows[0].slice(0,300),r.rows[0].length,await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth,document.documentElement.scrollHeight])]});
await p.screenshot({path:'shots/100k.png'});
await T('100k digits/L',async()=>{await set('L'+'1'.repeat(99999));await p.waitForTimeout(400);const r=await read(p);return[r.cnt,r.rows[0].slice(0,300)]});
await T('100k joined CINs',async()=>{await set(A.repeat(4761));await p.waitForTimeout(400);const r=await read(p);return[r.cnt,r.rows[0].slice(-200)]});
await T('100k CINs spaced one line',async()=>{await set((A+' ').repeat(4545));await p.waitForTimeout(800);const r=await read(p);return[r.cnt,r.n]});
await T('100k spaces/letters',async()=>{await set('A '.repeat(50000));await p.waitForTimeout(800);const r=await read(p);return[r.cnt,r.rows[0]?.slice(0,200)]});
console.log('longtasks',await p.evaluate(()=>lt));
await c.setOffline(true);await T('offline',()=>run(p,A).then(r=>r.cnt));await c.setOffline(false);
await run(p,A);await p.setViewportSize({width:390,height:844});await p.setViewportSize({width:844,height:390});await T('rotate',()=>read(p).then(r=>r.cnt));await p.setViewportSize({width:1280,height:900});
await p.reload();await T('refresh keeps?',async()=>[await p.inputValue(D),(await read(p)).cnt]);
await run(p,A);await p.goto('about:blank');await p.goBack();await p.waitForTimeout(500);await T('back',async()=>[await p.inputValue(D),(await read(p)).cnt]);
for(const u of ['?q=<img src=x onerror=alert(1)>','#<script>alert(1)</script>','?numbers='+A]){await p.goto('https://cin-checker-sigma.vercel.app/'+u);await T('url '+u,async()=>[(await read(p)).cnt,await p.inputValue(D)])}
await p.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:()=>Promise.reject(new Error('no'))}});document.execCommand=()=>false});
await run(p,A);await p.click('#copy');await p.waitForTimeout(300);await T('clipboard blocked',async()=>[await p.isVisible('#manual-copy'),await p.inputValue('#manual-text'),await p.evaluate(()=>[document.activeElement.id,getSelection().toString().length,document.activeElement.selectionEnd])]);await p.screenshot({path:'shots/manualcopy.png'});await p.click('#manual-close');console.log('focus after close',await p.evaluate(()=>document.activeElement.id));
await T('final',()=>run(p,A).then(r=>r.cnt));console.log('errs',p.errs,'dialogs',p.dialogs,'nonGET',p.reqs.filter(r=>!r.startsWith('GET')),'hosts',[...new Set(p.reqs.map(r=>r.split(' ')[1].split('/')[2]))]);await b.close();
E
cat > shots.mjs <<'E'
import {open,run,A} from './h.mjs';const {b,p}=await open();
const mix=[A,'U72900KA2010PTC086596','L1711OMH1973PLC019786','L72900KA2010PTC086596','AAB-1234','X17110XX2050ABC019786','U62020UW2026PTC256589','27AAACR5055K1Z5',A].join('\n');
const wrong=['L17110MH197PLC019786','X17110XX2050ABC019786','Reliance Industries Limited','AAACR5055K','L1711OMH1973PLC019786'].join('\n');
const S={empty:'',valid:A,mixed:mix,wrong,long:'W'.repeat(3000)+'\n'+mix.split('\n').join('\n').repeat(1)+'\n'+Array.from({length:300},(_,i)=>'U72900MH2016PTC'+(100000+i)).join('\n')};
for(const w of [1440,1024,768,390,320]){await p.setViewportSize({width:w,height:w<500?800:900});for(const[k,v]of Object.entries(S)){await run(p,v,250);const m=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight,[...document.querySelectorAll('button,summary')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<24).length,Math.round(document.querySelector('#results').getBoundingClientRect().top)]);console.log(w,k,'overflow',m[0],'height',m[1],'<24px targets',m[2],'resultsTop',m[3]);await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:`shots/${w}-${k}.png`,clip:undefined,fullPage:k!='long'})}}
await b.close();
E
cat > a11y.mjs <<'E'
import {open,run,A} from './h.mjs';import fs from 'fs';const {b,c,p}=await open({bypassCSP:true});const axe=fs.readFileSync('node_modules/axe-core/axe.min.js','utf8');
const ax=async k=>{await p.evaluate(axe);const r=await p.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}));console.log('AXE',k,r.violations.map(v=>v.id+':'+v.nodes.length+' '+v.nodes[0].html.slice(0,120)),'incomplete',r.incomplete.map(v=>v.id+':'+v.nodes.length))};
await ax('empty');await run(p,[A,'L1711OMH1973PLC019786','L72900KA2010PTC086596','AAA-0001','junk'].join('\n'));await ax('mixed');await p.click('#reference summary');await ax('ref open');
await p.evaluate(()=>{document.activeElement.blur();scrollTo(0,0)});const seq=[];for(let i=0;i<16;i++){await p.keyboard.press('Tab');seq.push(await p.evaluate(()=>{const e=document.activeElement,s=getComputedStyle(e);return(e.id||e.dataset?.filter||e.textContent.slice(0,20)||e.tagName)+' '+s.outlineWidth+' '+s.outlineStyle+' '+s.outlineColor}))}console.log('TAB',seq);
console.log('COL',await p.evaluate(()=>['.status','.row.valid .status','.row.invalid .status','.row.check .status','.segment.bad','.caveat','.privacy','footer p','dt','.link'].map(s=>{const e=document.querySelector(s);if(!e)return s;const c=getComputedStyle(e);return[s,c.color,c.backgroundColor,c.fontSize].join(' ')})));
// 200% zoom = half viewport
await p.setViewportSize({width:640,height:450});console.log('zoom200 overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:'shots/zoom200.png'});
await p.emulateMedia({reducedMotion:'reduce'});console.log('motion',await p.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>{const s=getComputedStyle(e);return s.transitionDuration!='0s'||s.animationName!='none'}).length));
await p.emulateMedia({colorScheme:'dark',forcedColors:'active'});await p.setViewportSize({width:1280,height:900});await p.screenshot({path:'shots/forced.png'});await b.close();
E
node exp.mjs > out/exp.txt 2>&1 & node rough.mjs > out/rough.txt 2>&1 & node shots.mjs > out/shots.txt 2>&1 & node a11y.mjs > out/a11y.txt 2>&1 & wait
for f in exp rough shots a11y; do echo "=== $f"; cut -c1-1200 out/$f.txt; done
echo === rest of reps; grep -h "^ok   rep" out/f1a.txt out/f1b.txt | grep -E '" "|\\u|"[^"]* [^"]*" EXP|#' | cut -c1-420
```

**Tool: Bash** (Check Ladakh codes against real company lists)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/web; UA="Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 Safari/537.36"
(curl -sL --max-time 20 -A "$UA" "https://www.falconebiz.com/state/ladakh" -o lad.html) & (curl -sL --max-time 20 -A "$UA" "https://www.zaubacorp.com/companies-list/state-LA-company.html" -o zla.html) & (curl -sL --max-time 20 -A "$UA" https://filesure.in -o fs.html) & wait
for f in lad zla; do echo "$f $(wc -c <$f.html)"; grep -oE "[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}" $f.html | cut -c7-8 | sort | uniq -c; done; grep -o 'href="[^"]*lad[^"]*"' falcon.html | head
echo; grep -oE "<title>[^<]*" fs.html | head -2
```

Result:

```
=== exp
copy status Copied 18 rows. Paste into Excel or Google Sheets.
dl cin-llpin-results.csv Downloaded 18 rows as cin-llpin-results.csv.
filtered Downloaded 14 rows marked “Not valid” as cin-llpin-results.csv. | Copy table
Download CSV
BOM [ 239, 187, 191 ]
﻿Line,Number,Format,Kind,Listing,State,RoC office,Year,Type,Errors,Warnings,Suggestion,Repeat of line,Original text
1,L17110MH1973PLC019786,valid,Company,Listed,Maharashtra,,1973,Public limited company,,,,,L17110MH1973PLC019786
2,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,'=1+1
3,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,'+1+1
4,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,'-1+1
5,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,'@SUM(1+1)
6,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,'=1+1
7,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,"He said ""hi"", ok"
8,,invalid,,,,,,,No CIN or LLPIN was found here. A CIN has 21 characters. An LLPIN has 3 letters and 4 digits.,,,,<img src=x onerror=alert(1)>
9,L72900KA2010PTC086596,check,Company,Listed,Karnataka,,2010,Private limited company,,"This is marked listed (L), but 
[shortened: 18,057 characters in all]
```

Result:

```
[web content left out]
```

Rough use passed, including the 20,000-line races, blocked clipboard and offline. Lighthouse runs alone this time so its timings aren't skewed, while I look closely at the screenshots.

**Tool: Bash** (Run Lighthouse on mobile then desktop, one at a time)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && export CHROME_PATH="/c/Program Files/Google/Chrome/Application/chrome.exe"; U=https://cin-checker-sigma.vercel.app
npx lighthouse $U --quiet --chrome-flags="--headless=new" --output=json --output-path=out/lh-m.json >/dev/null 2>&1; npx lighthouse $U --preset=desktop --quiet --chrome-flags="--headless=new" --output=json --output-path=out/lh-d.json >/dev/null 2>&1
node -e "for(const f of ['m','d']){const r=require('./out/lh-'+f+'.json');console.log(f,Object.values(r.categories).map(c=>c.id+' '+Math.round(c.score*100)).join(', '),['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift'].map(a=>a+' '+r.audits[a].displayValue).join(', '),Object.values(r.audits).filter(a=>a.score!==null&&a.score<0.9).map(a=>a.id))}"
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\1440-mixed.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\1440-empty.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\1024-mixed.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\768-mixed.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\390-mixed.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\320-wrong.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\1440-long.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\390-empty.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\390-valid.png"
}
```

Result:

```
m performance 100, accessibility 100, best-practices 100, seo 100 first-contentful-paint 0.8 s, largest-contentful-paint 1.1 s, total-blocking-time 60 ms, cumulative-layout-shift 0 [ 'network-dependency-tree-insight', 'render-blocking-insight' ]
d performance 100, accessibility 100, best-practices 100, seo 100 first-contentful-paint 0.2 s, largest-contentful-paint 0.3 s, total-blocking-time 0 ms, cumulative-layout-shift 0 [ 'network-dependency-tree-insight', 'render-blocking-insight' ]
Shell cwd was reset to C:\Users\[user]\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\scratch-workspaces\366778bd-d4f5-4941-be8e-8400f7b01b7f\f61c7ec9-fa45-4bbe-9218-df83dd04aa65\scratch-2026-12-23-02f2ce
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

**Tool: Bash** (Re-check candidate findings in fresh sessions and tile the remaining screenshots)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t
cat > ver.mjs <<'E'
import {open,run,read,A} from './h.mjs';const {b,c,p}=await open();
const paste=async v=>{await p.click('#clear');await p.focus('#numbers');await p.evaluate(v=>{const d=new DataTransfer();d.setData('text/plain',v);const t=document.querySelector('#numbers');if(t.dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true,cancelable:true})))document.execCommand('insertText',false,v)},v);await p.waitForTimeout(500);return read(p)};
for(const v of ['L17110MH1973P#C019786','L17110MH1973PLC01 786','L17110MH1973PLC01#786','L17110M#1973PLC019786','L17110MH1973-PLC/019786','L17110/MH/1973/PLC/019786','L17110.MH.1973.PLC.019786','L17110_MH_1973_PLC_019786','L17 10MH1973PLC019786','L17 110MH1973PLC019786','L1 7110MH1973PLC019786','L17110MH1973PLC01 9786','L17110MH1973PLC0197 86',A+' 9',A+'#7',A+'9 AAA-0001',A+' AAA-001',A+' L17110MH1973PL','L17110MH197\n3PLC019786','L17110MH1973\nPLC019786',A+'L85110KA1981PLC013115','😀','---','...','?','123','N/A','CIN:','LLPIN','A','A '.repeat(50),'hello','CIN: \nfoo bar','😀\n'+A,'?\n'+A,'L17110MH1973PL\u0421019786','L१७११०MH१९७३PLC०१९७८६'])
 {const r=await paste(v);console.log(JSON.stringify(v).slice(0,70),'=>',`[${r.cnt}]`,r.rows.map(x=>x.replace('Line | ','').slice(0,330)).join(' ## ')||'NOTHING guide='+r.guide+' st="'+r.st+'"')}
await run(p,A+'\nL1711OMH1973PLC019786');await p.waitForTimeout(2500);console.log('SR summary:',(await read(p)).sum);
await p.setViewportSize({width:390,height:844});await run(p,A);console.log('phone: visible text between box and results heading',await p.evaluate(()=>[document.querySelector('.message').innerText,document.querySelector('#results').getBoundingClientRect().top,document.querySelector('#rows li').getBoundingClientRect().top]));
await p.setViewportSize({width:1280,height:900});
await paste('important list\n'+A);await p.click('#example');await p.click('#example');await p.waitForTimeout(300);await p.click('#undo');await p.waitForTimeout(300);console.log('two example clicks + undo =>',JSON.stringify((await p.inputValue('#numbers')).slice(0,60)),'undo left',await p.isVisible('#undo'));
await paste(A);await p.click('#clear');await p.click('#clear');await p.click('#undo');await p.waitForTimeout(200);console.log('two clears + undo =>',await p.inputValue('#numbers'));
await p.goto('https://filesure.in',{waitUntil:'load',timeout:30000}).catch(e=>console.log(e.message));await p.waitForTimeout(2500);await p.screenshot({path:'shots/filesure.png'});console.log('filesure',await p.evaluate(()=>[getComputedStyle(document.body).fontFamily,...[...document.querySelectorAll('h1,h2,button,a')].slice(0,14).map(e=>[e.tagName,e.textContent.trim().slice(0,30),getComputedStyle(e).color,getComputedStyle(e).backgroundColor,getComputedStyle(e).fontSize].join(' '))]).catch(e=>e.message));
await b.close();
E
cat > mont.mjs <<'E'
import {chromium} from 'playwright-core';import fs from 'fs';
const b=await chromium.launch({channel:'chrome'});const g={a:['1440-valid','1440-wrong','1024-empty','1024-valid','1024-wrong','1024-long'],b:['768-empty','768-valid','768-wrong','768-long','zoom200','manualcopy','100k','forced'],c:['390-wrong','390-long','320-empty','320-valid','320-mixed','320-long']};
await Promise.all(Object.entries(g).map(async([k,l])=>{const p=await b.newPage({viewport:{width:1800,height:900}});await p.setContent('<body style="margin:8px;background:#888;display:flex;flex-wrap:wrap;gap:10px;align-items:flex-start">'+l.map(n=>`<div style="font:14px sans-serif">${n}<br><img style="${k=='c'?'width:285px':'width:'+(k=='a'?580:430)+'px'}" src="data:image/png;base64,${fs.readFileSync('shots/'+n+'.png').toString('base64')}"></div>`).join(''));await p.waitForTimeout(500);await p.screenshot({path:`shots/m-${k}.png`,fullPage:true})}));await b.close();
E
node ver.mjs > out/ver.txt 2>&1 & node mont.mjs & wait; cat out/ver.txt
```

Result:

```
"L17110MH1973P#C019786" => [1/0/0/1] 1 | Not valid | L17110MH1973P | The company type needs 3 letters, but “P” has 1. | The registration number is missing. It needs 6 digits.
"L17110MH1973PLC01 786" => [1/0/0/1] 1 | Not valid | L17110MH1973PLC01 | The registration number needs 6 digits, but “01” has 2.
"L17110MH1973PLC01#786" => [1/0/0/1] 1 | Not valid | L17110MH1973PLC01 | The registration number needs 6 digits, but “01” has 2.
"L17110M#1973PLC019786" => [2/0/0/2] 1 | Not valid | L17110M | The state code needs 2 letters, but “M” has 1. | The year is missing. It needs 4 digits. | The company type is missing. It needs 3 letters. | The registration number is missing. It needs 6 digits. ## 1 | Not valid | 1973PLC019786 | The first letter is missing. It must be L (listed) or U (unlisted). | The industry code needs 5 digits, but “1973” has 4. | The state code needs 2 letters, but “PLC” has 3. | The year needs 4 digits, but “01978” has 5. | The company type is missing. It needs 3 letters. | The registration number ne
"L17110MH1973-PLC/019786" => [1/1/0/0] 1 | Valid | L17110MH1973PLC019786 | Kind | Listed company | State | Maharashtra | Year | 1973 | Type | Public limited company
"L17110/MH/1973/PLC/019786" => [1/1/0/0] 1 | Valid | L17110MH1973PLC019786 | Kind | Listed company | State | Maharashtra | Year | 1973 | Type | Public limited company
"L17110.MH.1973.PLC.019786" => [1/1/0/0] 1 | Valid | L17110MH1973PLC019786 | Kind | Listed company | State | Maharashtra | Year | 1973 | Type
[shortened: 7,205 characters in all]
```

The findings reproduce. filesure.in showed my headless browser a bot check, which I won't try to get around. I'll open it once in the normal browser pane instead.

**Tool: mcp__Claude_Browser__browser_batch**

```
{
 "actions": [
  {
   "name": "navigate",
   "input": {
    "url": "https://filesure.in"
   }
  },
  {
   "name": "computer",
   "input": {
    "action": "wait",
    "duration": 4
   }
  },
  {
   "name": "computer",
   "input": {
    "action": "screenshot"
   }
  }
 ]
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\m-a.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\m-b.png"
}
```

**Tool: Read**

```
{
 "file_path": "C:\\Users\\[user]\\AppData\\Local\\Temp\\claude\\s\\609251657897\\scratchpad\\t\\shots\\m-c.png"
}
```

**Tool: Bash** (Read filesure.in's published colours, fonts and copy)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/web; grep -oE "#[0-9a-fA-F]{6}\b" fs.html | sort | uniq -c | sort -rn | head -12; grep -oE "font-family:[^;\"}]{0,80}|__className_[a-z0-9]+|family=[A-Za-z+]+" fs.html | sort | uniq -c | sort -rn | head -6; python -I ../strip.py fs.html; grep -v '^ *$' fs.txt | cut -c1-160 | head -40; ls ../../../ >/dev/null; curl -s https://cin-checker-sigma.vercel.app/robots.txt
```

Result:

```
[web content left out]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[image]
```

Result:

```
[web content left out]
```

The site is in good shape. It never gave a false "Valid" or a false "Not valid" on a clear-cut number, ran no injected code and logged no console errors. One must-fix remains: a stray symbol or space inside a CIN makes the page report parts as "missing" that the user did type.

**First 10 seconds:** I understood the box and the six-part CIN guide straight away. Nothing confused me badly, though "Check 1" next to "Valid 5" briefly reads like a button. It feels finished but plain.

**Rules and sources**
- **Structure and codes:** [FalconEbiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) lists the state and type codes. It says DC, MR, ME, UW and WR started on 16 February 2026.
- **2026 codes in use:** a [count of October 2026 registrations](https://dev.to/datadaemon/how-many-companies-were-registered-in-india-in-october-2026-17622-new-companies-by-state-type-2h9b) found all five on new companies.
- **GAP and GAT, where sources disagree:** a real company, [the Calcutta Chamber of Commerce](https://www.indiafilings.com/search/calcutta-chamber-of-commerce-cin-U51109WB1883GAP000462), and [this guide](https://www.incorpx.io/blog/company-limited-by-guarantee-india) support "limited by guarantee", as the page says.
- **LLPIN:** [CorpIntel](https://corpintel.io/blog/llpin-cin-fcrn-identifier-differences) confirms it contains no state or year.
- **Not settled:** I found no official MCA code list. LH for Ladakh rests on one source, and I did not source PLN (Nidhi).

## A. Scorecard

| Area | Score | Evidence |
|---|---|---|
| Correctness | 9 | 80 of 81 inputs matched answers written beforehand; the miss was an emoji alone, which gets no reply. |
| Error messages | 7 | Four errors in one CIN are all named, but a stray symbol produces false "missing" errors. |
| First-time clarity | 8 | The guide and example explain the page without instructions. |
| Visual design | 8 | Clean, built around the CIN's six parts, and close to filesure.in's type and purple, though plainer. |
| Phone | 8 | No sideways scrolling at 390 or 320px, but the first result starts 723px down. |
| Accessibility | 9 | No automated violations, visible focus on every control, and it works at 200% zoom. |
| Speed | 10 | Lighthouse performance is 100 on mobile and desktop; 20,000 lines finish in about half a second. |
| Trust | 9 | No pasted number left the browser, and "Valid" is clearly explained. |
| Robustness and security | 8 | Nothing ran or crashed; the failures are misleading or absent messages and one lost list. |

**Verdict: submit after must-fixes.** There is one, F1.

## B. Findings

| ID | Severity | Input | What happened | What should happen | Why a judge would care |
|---|---|---|---|---|---|
| F1 | Must fix | `L17110MH1973P#C019786` | Shows only `L17110MH1973P` and says the registration number is missing | Show the whole number and blame only the company type | The brief asks for "exactly what is wrong" |
| F2 | Should fix | `L17110MH197` then `3PLC019786` on the next line | Line 2 appears as `-3PLC019786`, with "“” has 0" | Never show characters the user didn't type; say it looks like part of a CIN | Looks like a bug |
| F3 | Should fix | `L17110MH1973PLC019786L85110KA1981PLC013115` | "this has 42. Its parts could not be told apart" | Say two CINs are joined | Easy paste mistake |
| F4 | Should fix | `L17110MH1973PLС019786` (Cyrillic С) | "must be letters A–Z only, but “PLС” contains “С”" | Say it is a look-alike from another alphabet | The message seems to contradict itself |
| F5 | Should fix | `😀`, `---`, `...`, `?`, `CIN:` or `A` alone | No response at all | Say no CIN or LLPIN was found | The page seems broken |
| F6 | Should fix | Own list, then "Try an example" clicked twice, then Undo | Undo restores the example; the list is gone | Undo restores the user's list | Lost work |
| F7 | Should fix | Paste one CIN at 390 × 844 | No visible change near the box | Show the result count just below the buttons | A phone keyboard would probably hide the results |
| S1 | Skip | `L17110MH1973PLC019786#7` | Valid; the extra text is ignored | – | The same tolerance makes spreadsheet rows work |
| S2 | Skip | Ctrl+Z after Clear | Does nothing | – | The page's own Undo restores the list |
| S3 | Skip | `U72900KA2005OPC123456` | Valid, though OPCs came later | – | An older company can convert and keep its year |

### Attack report
I ran 233 attacks: 203 hostile inputs and 30 rough-use or export actions. **39 failed, from six causes (F1–F6).** F7 came from the design review.

| Attack | Expected | Actual | Result |
|---|---|---|---|
| Lengths 1–25 | Only 21 is valid | As expected | Pass |
| Each character replaced (81 cases) | Right part blamed | 61 correct; 20 symbol or space cases misleading | **20 fail (F1)** |
| `__proto__` as state or type; HTML inside a CIN | Harmless, right part blamed | Harmless, wrong parts blamed | **7 fail (F1)** |
| Parts in the wrong order | Not valid | Not valid | Pass |
| Split CIN; joined CINs | Clear explanation | Altered text; vague message | **3 fail (F2, F3)** |
| Boundary years; registration 000000 | 1850 and 2026 valid, others not; 000000 flagged | As expected | Pass |
| Cyrillic, Greek, all-Hindi digits | Explained | Confusing or generic | **5 fail (F4)** |
| Full-width, invisible and right-to-left characters | Cleaned up | Valid | Pass |
| `constructor`, `null`, `NaN` and similar | Not valid | Not valid | Pass |
| `---`, `...`, 100,000 characters of `A A A` | Useful message | Nothing | **3 fail (F5)** |
| Script, image and SVG text alone; URL after `?` and `#` | Never runs | Never ran | Pass |
| Formula text in copy and CSV | Made safe, columns aligned | Safe, 14 columns throughout | Pass |
| 20,000 lines, then filter, clear, paste | Newest result wins | Newest won | Pass |
| Double-clicking the buttons | Harmless | "Try an example" loses the list | **1 fail (F6)** |
| Same wrong number repeated, one fixed | Only that line changes | Only that line changed | Pass |
| Offline, rotate, refresh, back, blocked clipboard | Keeps working | Worked; refresh and back empty the box | Pass |

Separately, the `.env`, `.git` and source map addresses I tried all returned 404, and the main security headers are present.

## C. Final fix prompt

```text
You are fixing a live web page that checks Indian CINs and LLPINs:
https://cin-checker-sigma.vercel.app
An independent review found the seven issues below. Do them in this order.
Inputs are shown between backticks. The backticks are not part of the input.

=== LANE A: validation, messages, reading pasted lists ===

F1 (MUST FIX) A stray symbol or space inside a CIN causes false errors
Problem: the number is cut at the symbol or space. The rest is dropped or shown
as a second broken number, and parts the user typed are reported as missing.
Reproduce: paste each input alone.
Required: exactly one "Not valid" result per input, showing everything typed,
blaming only the part named here:
 1. `L17110MH1973P#C019786`  company type, because of "#".
    Must not say the registration number is missing.
 2. `L17110M#1973PLC019786`  state code, because of "#". Not two results.
 3. `L17110#H1973PLC019786`  state code, because of "#". Not two results.
 4. `L17110MH#973PLC019786`  year, because of "#".
 5. `L17110MH1973PLC01#786`  registration number, because of "#".
 6. `L17110MH1973PLC01 786`  registration number has 5 digits, not 2.
 7. `L17110MH1973P C019786`  company type has 2 letters, not 1.
    Must not say the registration number is missing.
 8. `L17 10MH1973PLC019786`  industry code has 4 digits.
    Must not say the first letter is missing.
 9. `L17110__proto__1973PLC019786`  state code only.
10. `L17110MH1973__proto__019786`  company type only.
11. `L17110<img src=x onerror=alert(1)>1973PLC019786`  state code only.
    Shown as plain text; nothing runs.
Must stay as they are now:
 - One valid result each: `L 17110 MH 1973 PLC 019786`,
   `L-17110-MH-1973-PLC-019786`, `L17110/MH/1973/PLC/019786`,
   `CIN: L17110MH1973PLC019786`, `1. L17110MH1973PLC019786`,
   `Reliance Industries Ltd,L17110MH1973PLC019786,Active`
 - Two valid: `L17110MH1973PLC019786/AAA-0001`
 - Two valid: `L17110 MH1973 PLC019786 L85110KA1981PLC013115`
 - One valid, one not valid: `L17110MH1973PLC019786, L17110XX1973PLC019786`
 - One valid, one not valid: `L17110MH1973PLC019786 L17110MH1973PL`
Prove it: automated tests for every input above. Also replace each of the 21
characters of L17110MH1973PLC019786 in turn with "#" and with a space. No result
may call a part missing when its characters were typed.

F2 (SHOULD FIX) A CIN split over two lines shows text the user never typed
Reproduce: paste these two lines together:
  L17110MH197
  3PLC019786
Now: line 2 is shown as "-3PLC019786" with "An LLPIN starts with 3 letters, but
“” has 0". With `L17110MH1973` then `PLC019786`, line 2 becomes "PLC-019786".
Required: both lines stay "Not valid". Line 2 is shown exactly as typed, is not
described as an LLPIN, and is said to look like part of a CIN. No message ever
contains empty quotation marks. Do not join the lines automatically.
`AAB1234` must still be valid and shown as AAB-1234.
Prove it: tests for both pairs and for `AAB1234`.

F3 (SHOULD FIX) Two CINs joined together get a vague message
Reproduce: paste `L17110MH1973PLC019786L85110KA1981PLC013115`
Now: "A CIN has 21 characters, but this has 42. Its parts could not be told apart."
Required: still "Not valid", but the message says this looks like two CINs joined
together and asks the user to put each on its own line.
`L17110MH1973PLC0197866` must still say the registration number has 7 digits.
Prove it: tests for both inputs.

F4 (SHOULD FIX) Look-alike letters and other digits are not explained
Reproduce and required result (all stay "Not valid"):
 1. `L17110MH1973PLС019786`, where the last letter before 019786 is Cyrillic
    U+0421: blame the company type and say the character looks like C but comes
    from another alphabet.
 2. `L17110МH1973PLC019786`, where the first state letter is Cyrillic U+041C:
    the same for M, blaming the state code.
 3. `ААА-0001` with three Cyrillic U+0410 letters: the same for A.
 4. `L17110MH1973PLCΟ19786`, where the character after PLC is Greek U+039F:
    blame the registration number and say it is a look-alike from another alphabet.
 5. `L१७११०MH१९७३PLC०१९७८६`: say the digits must be typed as 0-9. Now it says
    "No CIN or LLPIN was found here."
Prove it: tests that build these characters from their code points.

F5 (SHOULD FIX) Some input gets no response at all
Reproduce: paste each alone: `😀`  `---`  `...`  `?`  `CIN:`  `A`
and "A " repeated 50,000 times.
Now: nothing changes on the page.
Required: a visible message, also announced to screen readers, that no CIN or
LLPIN was found. An empty box or only spaces and blank lines still shows the guide
with no error. Blank lines, header rows and separator lines in a list that has
real numbers must still not create extra results.
Prove it: tests for each input, for an empty box, and for
`S.No,Company,CIN` followed by `1,Foo Ltd,L17110MH1973PLC019786` (one valid result).

=== LANE B: interaction and phone ===

F6 (SHOULD FIX) Clicking "Try an example" twice loses the user's list
Reproduce: type `my own list L17110MH1973PLC019786`, click "Try an example" twice,
then click "Undo".
Now: the example comes back and the user's text cannot be recovered.
Required: Undo restores `my own list L17110MH1973PLC019786` exactly.
One click then Undo, and Clear twice then Undo, must still restore the text.
Prove it: a browser test for all three sequences.

F7 (SHOULD FIX) On a phone, nothing near the box shows that checking happened
Reproduce: at 390 x 844, paste `L17110MH1973PLC019786`.
Now: the space under the buttons stays blank. The Results heading starts about
527px down and the first result about 723px down.
Required: on narrow screens, show the summary the page already gives screen readers
(such as "2 numbers: 1 valid, 0 to check, 1 not valid.") as visible text in the
blank space under the buttons. It updates with the results, disappears when the box
is empty, is announced only once, and does not move the page or keyboard focus.
Wide layouts do not change.
Prove it: screenshots at 390 and 320px with an empty box, one valid number and a
mixed list. No sideways scrolling, and no layout jump while typing.

=== RULES ===
- Find the root cause before changing anything.
- For logic bugs, write the failing test first.
- Fix only what is listed. No redesign and no new features.
- One commit per ID.
- Run all checks after each fix.
- If you disagree with an item, explain why instead of changing it.
- Never write the name of any AI tool or AI company outside ai-chats/, and add no
  co-author lines.
- Do not push without asking me.
```

## D. For you: three likely challenges

1. **"Your error message is wrong."** This is F1, so fix it first. Until then: "It correctly rejects the number, but a stray symbol makes it blame too many parts."
2. **"Valid doesn't tell me whether the company exists."** "Correct. It checks how the number is formed, and the page says so. Checking existence needs MCA records."
3. **"Where did your code list come from, and will it go out of date?"** "I found no single official list, so I compared published lists with real company numbers. New registrar codes will need updating, as they did in February 2026."

**What I could not fully check**
- I used Chrome only: no Safari, Firefox, physical phone or real screen reader.
- I re-tested `L17110MH1973PLC019786` after each group of attacks, not after every one. It was right each time.
- The link opened in fresh browser sessions with no sign-in.


## User

ill give you the repo after all the tasks are done
run a final audit give fixes then give me this sessions chat to export in the repo


## Assistant

I'll check whether the live site has changed since the review, re-run the full set on it, then export this chat.

**Tool: ToolSearch**

```
{
 "query": "select:mcp__ccd_session_mgmt__export_transcript,mcp__ccd_session_mgmt__list_sessions"
}
```

Result:

```
[image]
[image]
```

**Tool: Bash** (Re-run all input suites on the live site and probe new areas in parallel)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t && mkdir -p out2
curl -sI https://cin-checker-sigma.vercel.app | grep -iE "etag|last-modified"; curl -s https://cin-checker-sigma.vercel.app | grep -oE "assets/index-[^\"]+"
cat > new.mjs <<'E'
import {open,run,read,A} from './h.mjs';
const {b,c,p}=await open({acceptDownloads:true});const bad='L1711OMH1973PLC019786';
// keyboard only operation
await p.focus('#numbers');await p.keyboard.type(bad);await p.waitForTimeout(400);
const act=async(sel,key)=>{await p.focus(sel);await p.keyboard.press(key);await p.waitForTimeout(250)};
await act('[data-filter=invalid]','Space');console.log('kbd filter',await p.getAttribute('[data-filter=invalid]','aria-pressed'));await act('[data-filter=all]','Enter');
await act('[data-use]','Enter');console.log('kbd apply',await p.inputValue('#numbers'));await act('#undo','Enter');console.log('kbd undo',await p.inputValue('#numbers'));
await act('#reference summary','Enter');console.log('kbd details open',await p.evaluate(()=>document.querySelector('#reference').open));
// every listed code valid
const codes=await p.evaluate(()=>['state-codes','type-codes'].map(i=>[...document.querySelectorAll('#'+i+' dt')].map(x=>x.textContent.trim())));
const lines=[...codes[0].map(s=>'U72900'+s+'2026PTC123456'),...codes[1].map(t=>'U72900MH2016'+t+'123456')];const r=await run(p,lines.join('\n'),700);console.log('listed codes',codes.map(x=>x.length),'counts',r.cnt);
// listed + type combos
for(const t of codes[1]){const q=await run(p,'L72900MH2016'+t+'123456',120);console.log('L+'+t,q.cnt,q.rows[0].split(' | ').slice(-1)[0].slice(0,110))}
// line endings, apply on CRLF/tabs, download matches the filter and full 20k
for(const v of [A+'\r\n'+'AAA-0001\r\n',A+'\rAAA-0001',A+'\u2028AAA-0001',A+'\u000bAAA-0001']){console.log('eol',JSON.stringify(v.slice(21)),(await run(p,v,150)).cnt)}
await run(p,'Foo Ltd\t'+bad+'\tMumbai\nBar\tL17I10MH1973PLC019786',200);await p.locator('[data-use]').first().click();await p.waitForTimeout(200);console.log('apply in row',JSON.stringify(await p.inputValue('#numbers')));
await run(p,Array.from({length:20000},(_,i)=>'U72900MH2016PTC'+(100000+i)).join('\n'),1500);const[d]=await Promise.all([p.waitForEvent('download'),p.click('#download')]);await d.saveAs('dl/20k.csv');const fs=await import('fs');console.log('20k csv lines',fs.readFileSync('dl/20k.csv','utf8').trim().split('\n').length);
await p.emulateMedia({media:'print'});console.log('print overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));
console.log('errs',p.errs);await b.close();
E
node correct.mjs > out2/c.txt 2>&1 & node f1.mjs a > out2/f1a.txt 2>&1 & node f1.mjs b > out2/f1b.txt 2>&1 & node f2.mjs > out2/f2.txt 2>&1 & node ver.mjs > out2/ver.txt 2>&1 & node new.mjs > out2/new.txt 2>&1 & wait
for f in f1a f1b f2 ver; do diff -q out/$f.txt out2/$f.txt && echo "$f same as first review"; done; diff out/ver.txt out2/ver.txt | head; grep -c "^#" out2/c.txt; tail -9 out2/c.txt | head -2; cat out2/new.txt
```

Result:

```
<persisted-output>
Output too large (645KB). Full output saved to: C:\Users\[user]\.claude\projects\C--Users-[user]-AppData-Local-Claude-Data-claude-pzs8sxrjxfjjc-scratch-workspaces-366778bd-d4f5-4941-be8e-8400f7b01b7f-f61c7ec9-fa45-4bbe-9218-df83dd04aa65-scratch-2026-12-23-02f2ce\094b2df7-36fd-49f2-873b-548185fa10f6\tool-results\bzi2vizfp.txt

Preview (first 2KB):
Etag: "1df9240800e52de23ffaeb5977a79ce0"
Last-Modified: Wed, 23 Dec 2026 11:43:10 GMT
assets/index-BahwORuX.js
assets/index-mfa5gBCV.css
Files out/f1a.txt and out2/f1a.txt differ
Files out/f1b.txt and out2/f1b.txt differ
Files out/f2.txt and out2/f2.txt differ
Files out/ver.txt and out2/ver.txt differ
1,4c1,4
< "L17110MH1973P#C019786" => [1/0/0/1] 1 | Not valid | L17110MH1973P | The company type needs 3 letters, but “P” has 1. | The registration number is missing. It needs 6 digits.
< "L17110MH1973PLC01 786" => [1/0/0/1] 1 | Not valid | L17110MH1973PLC01 | The registration number needs 6 digits, but “01” has 2.
< "L17110MH1973PLC01#786" => [1/0/0/1] 1 | Not valid | L17110MH1973PLC01 | The registration number needs 6 digits, but “01” has 2.
< "L17110M#1973PLC019786" => [2/0/0/2] 1 | Not valid | L17110M | The state code needs 2 letters, but “M” has 1. | The year is missing. It needs 4 digits. | The company type is missing. It needs 3 letters. | The registration number is missing. It needs 6 digits. ## 1 | Not valid | 1973PLC019786 | The first letter is missing. It must be L (listed) or U (unlisted). | The industry code
[shortened: 2,589 characters in all]
```

A new version was deployed after my review, and F1 already looks fixed. I'll go through everything that changed, looking for regressions as well as fixes.

**Tool: Bash** (Check fixes for regressions and probe new edge cases in parallel)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t
cat > lane.mjs <<'E'
import {open,run,read,A} from './h.mjs';const {b,p}=await open();const v=async(s,w=250)=>{const r=await run(p,s,w);return `[${r.cnt}] ${r.rows.join(' ## ').slice(0,420)||'NOTHING st="'+r.st+'"'}`};
for(const s of ['L17110MH1973PLC019786\n#','L17110MH1973PLC019786 # L85110KA1981PLC013115','L17110MH1973PLC019786 & AAA-0001','L17110MH1973PLC019786 (Reliance) #1','#1 L17110MH1973PLC019786','Foo & Co\tL17110MH1973P#C019786\tMumbai','Foo Ltd L17110MH1973PLC01 786','L17110MH1973PLC01978 6 AAA-0001','L17110MH1973PLC019786\t500001','L17110MH1973PLC01978\t500001','L17110MH1973PLC019786 2024','L17110MH1973PLC*019786','L17110MH1973PLC$19786','L17110**1973PLC019786','AAA#0001','AAA-00#1','AA#-0001','L17110MH1973PLC019786L85110KA1981PLC013115L17110MH1973PLC019786','L17110MH1973PLC019786AAA-0001','L17110MH1973PLC019786L1711','PLC-0197','3PLC019786','MH1973PLC019786','S.No,Company,CIN\n---\n1,Foo Ltd,'+A,'','  \n \n','A '.repeat(50000),'L17110MH1973PLС0197८6','ＡＡＡ-0001'])console.log(JSON.stringify(s).slice(0,80),'=>',await v(s));
const u=()=>p.inputValue('#numbers');
for(const [n,sel] of [[1,'#example'],[2,'#example'],[3,'#example'],[2,'#clear']]){await run(p,'my own list '+A);for(let i=0;i<n;i++)await p.click(sel);await p.click('#undo');await p.waitForTimeout(150);console.log(sel,n,JSON.stringify(await u()))}
await run(p,'mine '+A);await p.click('#example');await p.locator('[data-use]').first().click();await p.click('#undo');await p.waitForTimeout(150);console.log('example+apply+undo',(await u()).slice(0,45));
for(const w of [390,320,1440]){await p.setViewportSize({width:w,height:844});for(const [k,s] of [['empty',''],['one',A],['mix',A+'\nL1711OMH1973PLC019786\nAAA-0001'],['none','---']]){await run(p,s,1500);console.log(w,k,await p.evaluate(()=>[document.querySelector('.message').innerText,[...document.querySelectorAll('[role=status]')].map(e=>e.id+':'+e.textContent+':'+(e.getBoundingClientRect().height>2?'vis':'hid')),Math.round((document.querySelector('#results').hidden?document.querySelector('#guide'):document.querySelector('#results')).getBoundingClientRect().top),document.documentElement.scrollWidth-innerWidth]));await p.screenshot({path:`shots/r2-${w}-${k}.png`})}}
console.log('errs',p.errs,p.dialogs);await b.close();
E
node lane.mjs > out2/lane.txt 2>&1 & (sed -i 's/^await run(p,Array.*$//' new.mjs; node new.mjs > out2/new.txt 2>&1) & node rough.mjs > out2/rough.txt 2>&1 & node exp.mjs > out2/exp.txt 2>&1 & node a11y.mjs > out2/a11y.txt 2>&1 & wait
node correct.mjs > /dev/null 2>&1 & 
echo "== f1"; grep -hE "FAIL|AFTER" out2/f1a.txt out2/f1b.txt | cut -c1-400; grep -hE "missing" out2/f1a.txt out2/f1b.txt | grep rep | cut -c1-300
echo "== f2 diff"; diff out/f2.txt out2/f2.txt | grep '^>' | cut -c1-420
echo "== ver diff"; diff out/ver.txt out2/ver.txt | grep '^>' | cut -c1-420
for f in lane new exp a11y; do echo "== $f"; cut -c1-520 out2/$f.txt | grep -vE "^[0-9]+[,	]"; done; echo "== rough"; cut -c1-260 out2/rough.txt
```

**Tool: Bash** (Re-score the 81 inputs against the saved answers and recheck headers)

```
cd /c/Users/[user]/AppData/Local/Temp/claude/s/609251657897/scratchpad/t; node correct.mjs > out2/c2.txt; grep -A2 "^#" out2/c2.txt | awk '/EXP/{e=$0} /GOT/{g=$0; split(g,a,/[\[\]]/); split(a[2],n,"/"); ok=(e~/EXP 2 VALID/&&n[2]==2)||(e~/EXP 3 VALID/&&n[2]==3)||(e~/1 VALID \+/&&n[2]==1&&n[4]==1)||(e~/EXP VALID/&&n[2]==1&&n[1]==1)||(e~/EXP INVALID/&&n[4]+n[3]>=1&&n[2]==0)||(e~/EXP EMPTY/&&n[1]==0); print (ok?"ok":"DIFF " e " " g)}' | cut -c1-300 | sort | uniq -c; curl -sI https://cin-checker-sigma.vercel.app | grep -iE "etag|content-security|strict|nosniff|referrer"
```

**Tool: mcp__ccd_session_mgmt__export_transcript**

```
{
 "session_id": "self"
}
```

Result:

```
== f1
AFTER 1/1/0/0 errs [] N 67 F 0
AFTER 1/1/0/0 errs [] N 39 F 0
ok   rep1 " 17110MH1973PLC019786" EXP blame L GOT [1/0/0/1] Not valid | 17110MH1973PLC019786 | The first letter is missing. It must be L (listed) or U (unlisted).
== f2 diff
>    GOT [1/0/0/1] Line | 1 | Not valid | L17110MH1973PLC019786L85110KA1981PLC013115 | This looks like two CINs joined together. Put each one on its own line.
>    GOT [2/0/0/2] Line | 1 | Not valid | L17110MH197 | The year needs 4 digits, but “197” has 3. | The company type is missing. It needs 3 letters. | The registration number is missing. It needs 6 digits. ## Line | 2 | Not valid | 3PLC019786 | This looks like part of a CIN. A CIN has 21 characters and must be on one line.
>    GOT [2/0/0/2] Line | 1 | Not valid | L17110MH1973 | The company type is missing. It needs 3 letters. | The registration number is missing. It needs 6 digits. ## Line | 2 | Not valid | PLC019786 | This looks like part of a CIN. A CIN has 21 characters and must be on one line.
>    GOT [1/0/0/1] Line | 1 | Not valid | L17110MH1973PLС019786 | The company type must be letters A–Z only. In “PLС”, the “С” looks like C but comes from another alphabet.
>    GOT [1/0/0/1] Line | 1 | Not valid | L17110МH1973PLC019786 | The state code must be letters A–Z only. In “МH”, the “М” looks like M but comes from another alphabet.
>    GOT [1/0/0/1] Line | 1 | Not valid | L१७११०MH१९७३PLC०१९७८६ | The industry code must be typed with the digits 0–9. “१७११०” uses digits from anothe
[shortened: 21,384 characters in all]
```

Result:

```
81 ok
Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
Etag: "1df9240800e52de23ffaeb5977a79ce0"
Referrer-Policy: no-referrer
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
X-Content-Type-Options: nosniff
Shell cwd was reset to C:\Users\[user]\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\scratch-workspaces\366778bd-d4f5-4941-be8e-8400f7b01b7f\f61c7ec9-fa45-4bbe-9218-df83dd04aa65\scratch-2026-12-23-02f2ce
```
