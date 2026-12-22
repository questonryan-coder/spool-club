// SPOOL CLUB — car database. Specs are factory figures; auction notes are notable public sales, rounded.
const CARS = [
 // ===== THE PIONEERS (pre-1990 + the bridge) =====
 {id:"biturbo", num:1, sideArt:"art/side/biturbo.webp?v=9876", val:12, art:"art/biturbo.jpg", name:"Twinheart", years:"1981–1988", set:"pioneers", rarity:"Rare",
  engine:"2.0L twin-turbo V6", hp:180, tq:186, zero:6.3, top:134,
  story:"The first production twin-turbo car ever sold. Two tiny turbos on a V6 in 1981 — one Italian firm bet the company on boost, and the whole industry followed.",
  auction:{q:"What does a clean Twinheart coupe change hands for today?", options:["Under $25k","$60–90k","$150k+"], correct:0, note:"Still one of the cheapest ways into twin-turbo history — good coupes trade under $25k."}},
 {id:"gto288", num:5, sideArt:"art/side/gto288.webp?v=9876", val:3400, art:"art/gto288.jpg", name:"Gruppo", years:"1984–1987", set:"pioneers", rarity:"Legendary",
  engine:"2.9L twin-turbo V8", hp:395, tq:366, zero:4.7, top:189,
  story:"Built to go Group B racing that never happened. 272 cars, twin turbos, and the direct ancestor of the Addio — the car that started the modern supercar line.",
  auction:{q:"Top public sale for a Gruppo?", options:["$1–1.5M","$2–2.5M","$3.5M+"], correct:2, note:"One sold for $3.7M at auction in 2022 — the Addio's father now out-earns most Addios."}},
 {id:"p959", num:4, sideArt:"art/side/p959.webp?v=9876", val:1700, name:"Allrad", years:"1986–1993", set:"pioneers", rarity:"Legendary",
  engine:"2.85L twin-turbo flat-6", hp:444, tq:369, zero:3.5, top:197,
  story:"Sequential twin turbos, all-wheel drive, tire-pressure monitoring — in 1986. The Allrad was a computer with a crest, and it rewrote what a supercar was.",
  auction:{q:"What did the record Allrad sale reach?", options:["$800k–1M","$1.5–1.9M","$2.5M+"], correct:1, note:"A Sport example brought about $1.7M — rare air for a car built just 337 times."}, art:"art/p959.jpg"},
 {id:"f40", num:6, sideArt:"art/side/f40.webp?v=9876", val:3400, art:"art/f40.jpg", name:"Addio", years:"1987–1992", set:"pioneers", rarity:"Legendary",
  engine:"2.9L twin-turbo V8", hp:478, tq:426, zero:3.8, top:201,
  story:"The last car the founder signed off. No ABS, no power steering, no mercy — two turbos, a wing, and the loudest goodbye in automotive history.",
  auction:{q:"Top public sale for an Addio?", options:["$1–1.5M","$1.8–2.4M","$3M+"], correct:2, note:"Low-mile F40s have cleared $3.3M. The poster car became a blue-chip asset."}},
 {id:"callaway", num:2, sideArt:"art/side/callaway.webp?v=9876", val:550, name:"Ohio Maul", years:"1988 (one-off)", set:"pioneers", rarity:"Legendary",
  engine:"5.7L twin-turbo V8", hp:880, tq:772, zero:3.9, top:255,
  story:"In October 1988 this twin-turbo coupe ran 254.76 mph at Ohio's TRC and drove home. America's answer to the Europeans — built in Connecticut, faster than all of them.",
  auction:{q:"What did the Ohio Maul sell for at auction in 2021?", options:["$180–280k","$450–600k","$900k+"], correct:1, note:"It brought $550,000 — a bargain per mph, and a one-of-one piece of American speed history."}, art:"art/callaway.jpg"},
 {id:"xj220", num:3, sideArt:"art/side/xj220.webp?v=9876", val:550, name:"Absolution", years:"1992–1994", set:"pioneers", rarity:"Legendary",
  engine:"3.5L twin-turbo V6", hp:542, tq:475, zero:3.6, top:212,
  story:"Promised a V12, delivered a twin-turbo V6 — buyers sued, then the car ran 212 mph and held the production speed record. The most dramatic redemption arc of the 90s.",
  auction:{q:"What do top Absolution sales reach now?", options:["$400–550k","$700–900k","$1.2M+"], correct:1, note:"The market forgave it: top cars now bring around $800k, double their price a decade ago."}, art:"art/xj220.jpg"},
 // ===== JDM GOLDEN AGE =====
 {id:"r32", num:11, sideArt:"art/side/r32.webp?v=9876", val:55, name:"Kaiju", years:"1989–1994", set:"jdm", rarity:"Epic",
  engine:"2.6L twin-turbo I6", hp:276, tq:260, zero:5.4, top:155,
  story:"'Kaiju' — named by an Australian magazine after it destroyed their local touring car scene. Its twin-turbo six and all-wheel drive made it unbeatable, then banned-from-winning good.",
  auction:{q:"Top public sale for a Kaiju?", options:["$40–60k","$80–110k","$150k+"], correct:2, note:"A limited-run Kaiju brought over $300k; the finest standard cars clear $150k as US legality lifted the whole market."}, art:"art/r32.jpg"},
 {id:"r33", num:10, sideArt:"art/side/r33.webp?v=9876", val:45, name:"Ringrunner", years:"1995–1998", set:"jdm", rarity:"Rare",
  engine:"2.6L twin-turbo I6", hp:276, tq:271, zero:5.2, top:160,
  story:"The middle child — first production car to lap the big German ring under 8 minutes, forever in the Screenstar's shadow, and quietly the connoisseur's pick of the trilogy.",
  auction:{q:"What do the best Ringrunners bring today?", options:["$35–50k","$70–100k","$160k+"], correct:1, note:"Top-spec cars have pushed toward six figures — still the 'cheap' one of the three, and not for long."}, art:"art/r33.jpg"},
 {id:"r34", num:13, sideArt:"art/side/r34.webp?v=9876", val:250, name:"Screenstar", years:"1999–2002", set:"jdm", rarity:"Legendary",
  engine:"2.6L twin-turbo I6", hp:276, tq:289, zero:4.8, top:165,
  story:"The poster car of a generation — a dashboard screen showing boost and g-force in 1999, a starring role in pop culture, and prices that defy gravity.",
  auction:{q:"Top public sale for a Screenstar?", options:["$120–180k","$250–350k","$500k+"], correct:2, note:"A famous screen example in the signature blue sold for about $577k. Even mortal top-spec cars clear $250k."}, art:"art/r34.jpg"},
 {id:"supra", num:12, sideArt:"art/side/supra.webp?v=9876", val:150, name:"Ironblock", years:"1993–1998", set:"jdm", rarity:"Legendary",
  engine:"3.0L twin-turbo I6", hp:320, tq:315, zero:4.6, top:155,
  story:"An iron block so overbuilt that tuners doubled its power on stock internals for two decades. 'Is that an Ironblock?!' is now a complete sentence in car culture.",
  auction:{q:"Best public sale for a stock low-mile Ironblock?", options:["$90–120k","$150–190k","$230k+"], correct:2, note:"A 7k-mile 1994 targa brought $232,000 at public auction. A famous screen example sold for $550k."}, art:"art/supra.jpg"},
 {id:"rx7", num:9, sideArt:"art/side/rx7.webp?v=9876", val:38, name:"Twinrotor", years:"1992–2002", set:"jdm", rarity:"Epic",
  engine:"1.3L sequential twin-turbo rotary", hp:255, tq:217, zero:4.9, top:156,
  story:"Sequential turbos on a twin-rotor that revs like a motorcycle and weighs 2,800 lbs. The most beautiful Japanese car of its era — and the most temperamental.",
  auction:{q:"What do top Twinrotors bring now?", options:["$40–55k","$70–95k","$130k+"], correct:1, note:"The best US cars have cleared $90k. Limited editions back home in Japan trade far above that."}, art:"art/rx7.jpg"},
 {id:"z32", num:8, sideArt:"art/side/z32.webp?v=9876", val:22, name:"Mainframe", years:"1990–1996", set:"jdm", rarity:"Rare",
  engine:"3.0L twin-turbo V6", hp:300, tq:283, zero:5.5, top:155,
  story:"Designed on a supercomputer, styled like nothing else on the road, and the press's Import Car of the Year. The one that went hunting for the American flagships.",
  auction:{q:"Top public sale for a Mainframe twin turbo?", options:["$25–40k","$55–80k","$110k+"], correct:1, note:"A delivery-mile special edition brought about $78k. Clean 5-speeds are climbing out of bargain territory."}, art:"art/z32.jpg"},
 {id:"gto3000", num:7, sideArt:"art/side/gto3000.webp?v=9876", val:20, name:"Showcase", years:"1991–1999", set:"jdm", rarity:"Rare",
  engine:"3.0L twin-turbo V6", hp:320, tq:315, zero:4.9, top:155,
  story:"All-wheel drive, all-wheel steering, active aero, an exhaust with two personalities — its makers threw every technology they had at one car. A rolling 1991 tech expo.",
  auction:{q:"What do the best Showcases bring today?", options:["$20–35k","$45–65k","$90k+"], correct:1, note:"Low-mile late cars have reached the $50–60k range — the last of the golden-age bargains is ending."}, art:"art/gto3000.jpg"},
 // ===== EURO LEGENDS =====
 {id:"p993", num:25, sideArt:"art/side/p993.webp?v=9876", val:210, name:"Aircooled", years:"1995–1998", set:"euro", rarity:"Legendary",
  engine:"3.6L twin-turbo flat-6", hp:400, tq:398, zero:4.3, top:180,
  story:"The last air-cooled Turbo. Twin turbos finally tamed the widowmaker formula with all-wheel drive — the end of an era that collectors treat like a religious artifact.",
  auction:{q:"Top public sale for an Aircooled Turbo?", options:["$150–200k","$280–360k","$500k+"], correct:1, note:"Top-trim cars pass $500k; the best standard Turbos have brought around $350k."}, art:"art/p993.jpg"},
 {id:"p996", num:15, sideArt:"art/side/p996.webp?v=9876", val:55, name:"Fried Egg", years:"2001–2005", set:"euro", rarity:"Rare",
  engine:"3.6L twin-turbo flat-6", hp:415, tq:415, zero:4, top:189,
  story:"The 'fried egg' headlights made it the unloved one — with a race-bred engine and 415 hp for used-sedan money a decade ago. The market woke up.",
  auction:{q:"What do clean Fried Eggs bring now?", options:["$35–50k","$60–85k","$110k+"], correct:1, note:"Good 6-speeds now trade $65–85k, roughly double their 2015 floor."}, art:"art/p996.jpg"},
 {id:"f488", num:26, sideArt:"art/side/f488.webp?v=9876", val:245, name:"Zero Lag", years:"2015–2019", set:"euro", rarity:"Epic",
  engine:"3.9L twin-turbo V8", hp:661, tq:568, zero:2.8, top:205,
  story:"The turbo era, perfected: 661 hp, zero perceptible lag, and side-slip control that makes heroes of ordinary drivers. Won International Engine of the Year four straight years.",
  auction:{q:"Where do Zero Lags trade today?", options:["$160–190k","$210–260k","$320k+"], correct:1, note:"Most cars sit in the low-to-mid $200ks — supercar pace for half the price of its successor."}, art:"art/f488.jpg"},
 {id:"amggt", num:19, sideArt:"art/side/amggt.webp?v=9876", val:65, name:"Longhood", years:"2015–2021", set:"euro", rarity:"Rare",
  engine:"4.0L twin-turbo V8", hp:503, tq:479, zero:3.7, top:193,
  story:"A hot-V twin-turbo V8 behind a hood long enough to land planes on. A home-built sports car from the performance division, and the last of the front-engine thunder before hybrids took over.",
  auction:{q:"What do Longhood coupes bring today?", options:["$55–75k","$90–115k","$150k+"], correct:0, note:"Coupes are a performance bargain in the $60–70ks. The hardcore track edition is another universe entirely."}, art:"art/amggt.jpg"},
 {id:"rs6", num:20, sideArt:"art/side/rs6.webp?v=9876", val:75, name:"Storm Wagon", years:"2013–2018", set:"euro", rarity:"Epic",
  engine:"4.0L twin-turbo V8", hp:560, tq:516, zero:3.7, top:155,
  story:"A station wagon that outruns supercars, in the rain, carrying a dog. The RS6 is the answer to every 'you can't have both' argument ever made.",
  auction:{q:"What did the Storm Wagon's US arrival do to values of its generation?", options:["Dropped them","Held $50–70k","Pushed past $100k"], correct:1, note:"Clean ones hold $50–70k — strong for a decade-old wagon, and the US never got this generation new."}, art:"art/rs6.jpg"},
 {id:"m4", num:17, sideArt:"art/side/m4.webp?v=9876", val:62, name:"Big Grille", years:"2021–present", set:"euro", rarity:"Common",
  engine:"3.0L twin-turbo I6", hp:503, tq:479, zero:3.4, top:155,
  story:"The grille divided the internet; the twin-turbo six united it. It takes tuning like a spiritual successor to the Ironblock — 700+ hp is a weekend project now.",
  auction:{q:"What does a used Big Grille cost today?", options:["$45–55k","$60–75k","$90k+"], correct:1, note:"Early cars trade in the $60ks — the cheapest 500hp twin-turbo ticket from a major maker."}, art:"art/m4.jpg"},
 {id:"bentley", num:22, sideArt:"art/side/bentley.webp?v=9876", val:175, name:"Clubroom", years:"2021–2024", set:"euro", rarity:"Epic",
  engine:"6.0L twin-turbo W12", hp:641, tq:664, zero:3.5, top:208,
  story:"Twelve cylinders, two turbos, 208 mph, and a cabin like a London club. The W12 is extinct now — this was its loudest, fastest farewell.",
  auction:{q:"What do Clubrooms bring on the used market?", options:["$120–150k","$175–220k","$280k+"], correct:1, note:"Most trade under $200k — a 208-mph W12 for half its sticker price."}, art:"art/bentley.jpg"},
 // ===== MODERN MONSTERS =====
 {id:"r35", num:33, sideArt:"art/side/r35.webp?v=9876", val:175, name:"Takumi", years:"2020–2024", set:"modern", rarity:"Epic",
  engine:"3.8L twin-turbo V6", hp:600, tq:481, zero:2.9, top:196,
  story:"The Kaiju grew up: hand-built engines, carbon everything, and a lap time at the big German ring that embarrassed cars costing three times more. It ran for 17 years and never stopped evolving.",
  auction:{q:"What did low-mile Takumi top-trims list for at peak?", options:["$150–180k","$210–260k","$320k+"], correct:1, note:"Top trims have asked well past $250k — collector money for the final, fastest of the line."}, art:"art/r35.jpg"},
 {id:"turbos992", num:36, sideArt:"art/side/turbos992.webp?v=9876", val:240, name:"Daily Rocket", years:"2020–present", set:"modern", rarity:"Epic",
  engine:"3.8L twin-turbo flat-6", hp:640, tq:590, zero:2.6, top:205,
  story:"2.6 seconds to 60, every day, in the rain, with a warranty. The Turbo S is the fastest real-world car money can buy because it never has an off day.",
  auction:{q:"What do used Daily Rocket coupes bring?", options:["$170–195k","$215–250k","$300k+"], correct:1, note:"Most trade in the $220–240k band — holding value like almost nothing else with a turbo."}, art:"art/turbos992.jpg"},
 {id:"m720", num:34, sideArt:"art/side/m720.webp?v=9876", val:195, name:"Polite Violence", years:"2017–2022", set:"modern", rarity:"Epic",
  engine:"4.0L twin-turbo V8", hp:710, tq:568, zero:2.9, top:212,
  story:"The car that reset the supercar class: 710 hp, a carbon tub, and acceleration that owners describe as 'violent, politely.' Famously faster than its own spec sheet.",
  auction:{q:"Where do Polite Violence coupes trade today?", options:["$165–195k","$220–260k","$300k+"], correct:0, note:"Depreciation made it the supercar bargain — clean coupes under $200k, for now."}, art:"art/m720.jpg"},
 {id:"fordgt", num:39, sideArt:"art/side/fordgt.webp?v=9876", val:1200, name:"The Grudge", years:"2017–2022", set:"modern", rarity:"Legendary",
  engine:"3.5L twin-turbo V6", hp:660, tq:550, zero:2.9, top:216,
  story:"Built in secret to settle a 50-year-old grudge at the world's greatest endurance race — and settled it, first try. A truck-derived twin-turbo V6 in the greatest American race car of its era.",
  auction:{q:"Top public sale for a Grudge?", options:["$800k–1M","$1.2–1.5M","$1.8M+"], correct:1, note:"Heritage editions have brought around $1.4M — triple the sticker, and the application process to buy one was an essay contest."}, art:"art/fordgt.jpg"},
 {id:"zr1", num:35, sideArt:"art/side/zr1.webp?v=9876", val:210, name:"Kilohorse", years:"2025–present", set:"modern", rarity:"Legendary",
  engine:"5.5L twin-turbo flat-plane V8", hp:1064, tq:828, zero:2.3, top:233,
  story:"1,064 horsepower. From a showroom. Its flat-plane twin-turbo V8 is the most powerful V8 ever put in an American production car — revving to 8,000 with the turbos doing the shouting.",
  auction:{q:"What did the first Kilohorse sell for at charity auction?", options:["$1M","$2.2M","$3.7M"], correct:2, note:"The first one brought $3.7M for charity. Retail starts around $175k — if you can get one."}, art:"art/zr1.jpg"},
 {id:"nissanz", num:28, sideArt:"art/side/nissanz.webp?v=9876", val:42, name:"Love Letter", years:"2023–present", set:"modern", rarity:"Common",
  engine:"3.0L twin-turbo V6", hp:400, tq:350, zero:4.3, top:155,
  story:"Retro skin, modern boost: 400 twin-turbo horsepower and a manual gearbox, styled as a love letter to every Z since 1969. The everyman's twin-turbo coupe, kept alive.",
  auction:{q:"What does a new Love Letter cost?", options:["$43–53k","$58–68k","$75k+"], correct:0, note:"It starts in the low $40ks — the cheapest 400hp twin-turbo coupe in America."}, art:"art/nissanz.jpg"},
 {id:"raptor", num:31, sideArt:"art/side/raptor.webp?v=9876", val:68, name:"Trophy Truck", years:"2021–present", set:"modern", rarity:"Common",
  engine:"3.5L twin-turbo V6", hp:450, tq:510, zero:5.2, top:120,
  story:"A trophy truck with a license plate: long-travel suspension, 37-inch tires, and a twin-turbo V6. It jumps dunes at 80 mph and idles in school lines at 8 am.",
  auction:{q:"What do used Trophy Trucks bring?", options:["$45–55k","$60–75k","$90k+"], correct:1, note:"Most trade in the $60ks — desert-running capability holds value like a sports car."}, art:"art/raptor.jpg"},
 {id:"sf90", num:37, sideArt:"art/side/sf90.webp?v=9876", val:480, name:"Tri-Motor", years:"2020–2024", set:"modern", rarity:"Legendary",
  engine:"4.0L twin-turbo V8 + 3 motors", hp:986, tq:590, zero:2.3, top:211,
  story:"The first series-production hybrid from its house: a twin-turbo V8 plus three electric motors making 986 hp — and the first of its line where the electric bits make it faster, not softer.",
  auction:{q:"Where do Tri-Motors trade today?", options:["$400–480k","$520–620k","$750k+"], correct:1, note:"Most sit in the mid-$500ks, down from wild pandemic asks — 986 hp on sale."}, art:"art/sf90.jpg"},
 {id:"m5g90", num:32, sideArt:"art/side/m5g90.webp?v=9876", val:115, name:"Heavyweight", years:"2025–present", set:"modern", rarity:"Rare",
  engine:"4.4L twin-turbo V8 + motor (hybrid)", hp:717, tq:738, zero:3.4, top:155,
  story:"The M5 went hybrid and gained 1,000 lbs of controversy — and 717 hp of rebuttal. A twin-turbo V8 executive express that runs 11s and commutes in silence.",
  auction:{q:"What does the Heavyweight start at?", options:["$105k","$120k","$140k+"], correct:1, note:"Around $120k before options — heavy, hybrid, and still unmistakably the flagship."}, art:"art/m5g90.jpg"},
 {id:"p1", num:40, sideArt:"art/side/p1.webp?v=9873", val:2000, name:"Torquefill", years:"2013–2015", set:"modern", rarity:"Legendary",
  engine:"3.8L twin-turbo V8 + motor", hp:903, tq:664, zero:2.8, top:217,
  story:"One third of the Holy Trinity. A twin-turbo V8 and an electric motor that fills every gap in the torque curve — in 2013, it felt like time travel. 375 cars, all spoken for instantly.",
  auction:{q:"Top public sale for a Torquefill?", options:["$1.2–1.6M","$1.9–2.4M","$3M+"], correct:1, note:"The best P1s bring around $2M+ — the Holy Trinity's 'entry ticket' is not an entry price."}, art:"art/p1.jpg"},
 // ===== DEEP CUTS =====
 {id:"cosmo", num:47, sideArt:"art/side/cosmo.webp?v=9876", val:32, name:"Moonshot", years:"1990–1995", set:"deep", rarity:"Epic",
  engine:"2.0L 3-rotor sequential twin-turbo", hp:276, tq:297, zero:5.8, top:112,
  story:"The only production three-rotor car ever made, with sequential twin turbos and the first-ever factory GPS navigation — in 1990. A luxury moonshot from Japan, unknown almost everywhere else.",
  auction:{q:"What do imported Moonshots bring in the US now?", options:["$25–40k","$50–75k","$100k+"], correct:1, note:"Good three-rotor cars have climbed past $60k as the rotary faithful hunt the holy grail."}, art:"art/cosmo.jpg"},
 {id:"stagea", num:46, sideArt:"art/side/stagea.webp?v=9876", val:28, name:"Cardigan", years:"1996–2001", set:"deep", rarity:"Epic",
  engine:"2.6L twin-turbo I6", hp:276, tq:271, zero:5.7, top:112,
  story:"A station wagon with the Kaiju's engine and all-wheel drive, built in tiny numbers by the factory's special-works division. The ultimate sleeper — a monster in a cardigan.",
  auction:{q:"What do Cardigan wagons bring today?", options:["$30–45k","$55–80k","$110k+"], correct:1, note:"Clean cars have brought $60k+ — wagon tax plus giant-killer tax, compounded."}, art:"art/stagea.jpg"},
 {id:"legacyb4", num:45, sideArt:"art/side/legacyb4.webp?v=9876", val:18, name:"Valley", years:"1998–2003", set:"deep", rarity:"Rare",
  engine:"2.0L sequential twin-turbo flat-4", hp:276, tq:253, zero:5.3, top:112,
  story:"A gentleman express: sequential twin turbos on a flat-four, sold only in Japan, with the famous 'valley of death' between the two turbos kicking in. Charmingly flawed, deeply loved.",
  auction:{q:"What do imported Valleys cost in the US?", options:["$10–16k","$20–30k","$45k+"], correct:1, note:"Fresh imports land in the $20ks — the cheapest sequential-twin entry in this whole garage."}, art:"art/legacyb4.jpg"},
 {id:"alpina", num:48, sideArt:"art/side/alpina.webp?v=9876", val:45, name:"Boost Dial", years:"1989–1994", set:"deep", rarity:"Epic",
  engine:"3.5L twin-turbo I6", hp:355, tq:384, zero:5.4, top:181,
  story:"The fastest production sedan in the world in 1989 — 181 mph from a hand-built twin-turbo six with boost you could adjust from the driver's seat. 507 cars, each numbered.",
  auction:{q:"What do Boost Dials bring today?", options:["$40–60k","$80–120k","$180k+"], correct:1, note:"Top cars have cleared $100k. A masterpiece finally priced like one."}, art:"art/alpina.jpg"},
 {id:"vector", num:50, sideArt:"art/side/vector.webp?v=9876", val:500, name:"Cockpit", years:"1989–1993", set:"deep", rarity:"Legendary",
  engine:"6.0L twin-turbo V8", hp:625, tq:649, zero:4.2, top:218,
  story:"Built like a fighter jet by a man who refused to compromise: aircraft switches, a big American V8, two turbos, 218 mph claimed. Seventeen cars and a corporate coup ended the dream.",
  auction:{q:"Top public sale for a Cockpit?", options:["$200–300k","$400–550k","$800k+"], correct:1, note:"One brought around $500k — American excess, properly valued at last."}, art:"art/vector.jpg"},
 {id:"soarer", num:44, sideArt:"art/side/soarer.webp?v=9876", val:16, name:"Off Radar", years:"1991–2000", set:"deep", rarity:"Rare",
  engine:"2.5L twin-turbo I6", hp:276, tq:279, zero:5.6, top:112,
  story:"The tuner six's first home: this luxury coupe got the twin-turbo six before the Ironblock did. A grand tourer with a tuner heart, still under the radar in the US.",
  auction:{q:"What do clean imported Off Radars cost?", options:["$12–20k","$25–38k","$55k+"], correct:1, note:"Good ones land in the high $20ks — tuner credibility at half the price of its famous cousins."}, art:"art/soarer.jpg"},
 // ===== WAVE 2 (added Dec 7, 2026 — rotation extended to 48) =====
 {id:"sl65", num:16, sideArt:"art/side/sl65.webp?v=9876", val:55, name:"Silk Hammer", years:"2005–2011", set:"euro", rarity:"Epic",
  engine:"6.0L twin-turbo V12", hp:604, tq:738, zero:4.2, top:155,
  story:"738 lb-ft of torque in a convertible with massaging seats. The Silk Hammer was a sledgehammer in a silk glove — the biggest hammer of its era, limited only by its tires and your courage.",
  auction:{q:"What do the best Silk Hammer roadsters bring today?", options:["$25–40k","$45–65k","$90k+"], correct:1, note:"Low-mile cars top the $45–65k range. The hardcore coupe edition is a different planet at $300k+."}, art:"art/sl65.jpg"},
 {id:"f8", num:27, sideArt:"art/side/f8.webp?v=9876", val:305, name:"Encore", years:"2020–2023", set:"euro", rarity:"Epic",
  engine:"3.9L twin-turbo V8", hp:710, tq:568, zero:2.7, top:211,
  story:"The last pure-combustion mid-engine V8 flagship of its line: 710 hp, the Zero Lag's engine turned up to masterpiece. A tribute, it turns out, to the end of an era.",
  auction:{q:"Where do Encores trade today?", options:["$230–270k","$285–330k","$380k+"], correct:1, note:"Most coupes sit around $300k — the final V8 flagship premium is real."}, art:"art/f8.jpg"},
 {id:"mc20", num:23, val:180, name:"Comeback", years:"2021–present", set:"euro", rarity:"Epic",
  engine:"3.0L twin-turbo V6", hp:621, tq:538, zero:2.9, top:202,
  story:"A comeback supercar, with a Formula-One-derived pre-chamber ignition system in a twin-turbo V6 its makers designed themselves. Butterfly doors, carbon tub, 202 mph — the old house is back.",
  auction:{q:"Where do used Comebacks trade today?", options:["$165–195k","$215–245k","$280k+"], correct:0, note:"Depreciation hit hard: clean coupes under $200k make it the exotic bargain of the moment."}, art:"art/mc20.jpg", sideArt:"art/side/mc20.webp?v=9876"},
 {id:"giulia", num:14, sideArt:"art/side/giulia.webp?v=9876", val:43, name:"Clover", years:"2017–2024", set:"euro", rarity:"Rare",
  engine:"2.9L twin-turbo V6", hp:505, tq:443, zero:3.8, top:191,
  story:"A supercar-derived twin-turbo V6 in a family sedan — a V8 flagship's engine with two cylinders lopped off. 191 mph, four doors, endless Italian drama.",
  auction:{q:"What do used Clovers cost today?", options:["$38–48k","$54–66k","$82k+"], correct:0, note:"Most trade in the low-to-mid $40ks — 505hp of supercar DNA at family-sedan money."}, art:"art/giulia.jpg"},
 {id:"dbs", num:24, sideArt:"art/side/dbs.webp?v=9876", val:200, name:"Impolite", years:"2019–2024", set:"euro", rarity:"Epic",
  engine:"5.2L twin-turbo V12", hp:715, tq:664, zero:3.2, top:211,
  story:"A twin-turbo V12 grand tourer with 715 hp and the best silhouette in the business. The Impolite is what happens when the polite house stops being polite.",
  auction:{q:"Where do Impolites trade today?", options:["$180–220k","$240–280k","$330k+"], correct:0, note:"Most coupes sit under $220k — 211 mph of V12 theatre at half price."}, art:"art/dbs.jpg"},
 {id:"p997", num:21, sideArt:"art/side/p997.webp?v=9876", val:168, name:"Strip Bully", years:"2011–2013", set:"euro", rarity:"Epic",
  engine:"3.8L twin-turbo flat-6", hp:530, tq:516, zero:3.1, top:195,
  story:"PDK launch control made this the drag-strip bully of its day: 3.1 seconds to 60, repeatable all afternoon. The last Turbo with a handbrake and hydraulic steering feel.",
  auction:{q:"What do Strip Bully coupes bring today?", options:["$105–135k","$155–185k","$225k+"], correct:1, note:"Good cars have climbed into the $160–180k band — the modern-classic market found it."}, art:"art/p997.jpg"},
 {id:"s8", num:18, sideArt:"art/side/s8.webp?v=9876", val:62, name:"Boardroom", years:"2020–present", set:"euro", rarity:"Rare",
  engine:"4.0L twin-turbo V8 + mild hybrid", hp:563, tq:590, zero:3.8, top:155,
  story:"A limousine that launches like a sports car: predictive suspension reads the road ahead, and the twin-turbo V8 does the rest. The boardroom express, perfected.",
  auction:{q:"What do used Boardrooms bring today?", options:["$55–70k","$80–95k","$118k+"], correct:0, note:"Most trade in the $60ks — flagship sedans depreciate like it's their job."}, art:"art/s8.jpg"},
 {id:"jesko", num:42, sideArt:"art/side/jesko.webp?v=9876", val:3500, name:"Gearjumper", years:"2021–present", set:"modern", rarity:"Legendary",
  engine:"5.0L twin-turbo V8 (pump fuel; 1,600 hp on E85; 300 mph theoretical)", hp:1280, tq:738, zero:2.5, top:300,
  story:"Named for its creator's father, with a 9-speed gearbox that can jump any number of gears at once and 1,600 hp on E85. A Swedish moonshot, aimed at 300 mph.",
  auction:{q:"What do Gearjumpers change hands for?", options:["$2.5–3M","$3.2–3.8M","$4.6M+"], correct:1, note:"The few public moves sit in the mid-$3Ms — most trade privately, all trade dearly."}, art:"art/jesko.jpg"},
 {id:"venomf5", num:41, sideArt:"art/side/venomf5.webp?v=9876", val:2600, name:"Twister", years:"2021–present", set:"modern", rarity:"Legendary",
  engine:"6.6L twin-turbo V8 (311 mph claimed)", hp:1817, tq:1193, zero:2.5, top:311,
  story:"Texas-built, 1,817 hp, and named after the most violent tornado category. The Twister exists for one reason: to be the fastest production car on Earth.",
  auction:{q:"What was the Twister's price when new?", options:["$1.6M","$2.1M","$2.9M"], correct:1, note:"It launched at $2.1M and sold out its 24-car coupe run. Roadsters followed at $3M."}, art:"art/venomf5.jpg"},
 {id:"wagoneer", num:30, sideArt:"art/side/wagoneer.webp?v=9876", val:62, name:"School Run", years:"2023–present", set:"modern", rarity:"Common",
  engine:"3.0L twin-turbo I6", hp:510, tq:500, zero:5.0, top:118,
  story:"The V8 is dead in the big family hauler — long live the twin-turbo straight six making 510 hp in a three-row luxury barge. Proof the twin-turbo era now includes the school run.",
  auction:{q:"What do used School Runs bring today?", options:["$55–70k","$78–92k","$105k+"], correct:0, note:"Most trade in the $60ks — big sticker, bigger depreciation, serious hardware."}, art:"art/wagoneer.jpg"},
 {id:"ct6v", num:49, sideArt:"art/side/ct6v.webp?v=9876", val:85, name:"One-Off", years:"2019–2020", set:"deep", rarity:"Epic",
  engine:"4.2L twin-turbo V8", hp:550, tq:627, zero:3.8, top:200,
  story:"The factory hand-built a twin-turbo V8 for exactly one car, killed the car two years later, and never used the engine again. A 550-hp flagship sedan as a factory one-off.",
  auction:{q:"What do One-Offs bring today?", options:["$52–68k","$75–95k","$125k+"], correct:1, note:"Rarity holds them high — clean cars ask $80k+ for an engine made for two model years only."}, art:"art/ct6v.jpg"},
 {id:"sho", num:43, sideArt:"art/side/sho.webp?v=9876", val:11, name:"Accountant", years:"2010–2019", set:"deep", rarity:"Rare",
  engine:"3.5L twin-turbo V6", hp:365, tq:350, zero:5.2, top:133,
  story:"The sleeper sedan of its era: 365 twin-turbo horsepower in a car your accountant would approve of. Police departments bought the same hardware with a badge.",
  auction:{q:"What do clean Accountants cost today?", options:["$8–13k","$17–23k","$32k+"], correct:0, note:"Good cars sit around $10–12k — the cheapest twin-turbo sleeper in this entire garage."}, art:"art/sho.jpg"},
 // ===== WAVE 3 (added Dec 15, 2026 — the 2027 Grandkid unveiled Dec 14; stats EXPECTED, labeled) =====
 {id:"skyline2027", num:29, sideArt:"art/side/skyline2027.webp?v=9876", val:55, name:"Grandkid", years:"2027– (expected)", set:"modern", rarity:"Epic",
  engine:"3.0L twin-turbo V6 · 6MT (expected)", hp:410, tq:350, zero:4.7, top:155,
  story:"The grandkid arrives: unveiled Dec 14, 2026 — a rear-drive twin-turbo V6 sedan with a six-speed manual, four-ring taillights and a surf line over the rear fender. The Screenstar's bloodline, grown up and rowing its own gears. Specs expected (~400–420 hp) until the factory publishes finals.",
  auction:{q:"What gearbox does the 2027 Grandkid offer?", options:["CVT only","6-speed manual","8-speed DCT only"], correct:1, note:"A real 6-speed manual alongside a 9-speed auto — pricing and final specs expected spring 2027. Original club art, no badges."}, art:"art/skyline2027.jpg"} ,
 // ===== WAVE 4 (added Dec 16, 2026 — owner request) =====
 {id:"saleens7tt", num:38, sideArt:"art/side/saleens7tt.webp?v=9876", val:650, name:"Centurion", years:"2005–2009", set:"modern", rarity:"Legendary", wt:2865,
  engine:"7.0L twin-turbo V8 · 6MT", hp:750, tq:700, zero:2.8, top:248,
  story:"America's mid-engine answer to Europe: a carbon-bodied 7.0L V8 with twin turbos at just 5.5 psi — 750 hp, 700 lb-ft, a six-speed manual and no driver aids worth mentioning. Fewer than 100 were built in all forms, and the Twin Turbo was the wildest of them. Original club art, no badges.",
  auction:{q:"How much boost do the Centurion Twin Turbo's turbos run?", options:["5.5 psi","14 psi","22 psi"], correct:0, note:"Just 5.5 psi on a 7.0L V8 — displacement does the heavy lifting, the turbos finish the argument."}, art:"art/saleens7tt.jpg"}
];
const SETS = {
 pioneers:{name:"The Pioneers", blurb:"Where twin-turbo began — the 80s originals and the bridge to the 90s."},
 jdm:{name:"JDM Golden Age", blurb:"Japan's bubble-era arms race. Gentlemen's-agreement horsepower, unlimited ambition."},
 euro:{name:"Euro Legends", blurb:"Stuttgart, Maranello and friends — boost with a passport stamp."},
 modern:{name:"Modern Monsters", blurb:"Four-figure horsepower, hybrid assist, and turbos the size of dinner plates."},
 deep:{name:"Deep Cuts", blurb:"The ones only real ones know. Wagons, rotors, and fighter-jet Americana."}
};
const LAUNCH_DATE = "2026-12-07"; // Day 0 of Spool Club
const FOUNDING_DAYS = 30; // collect in the first 30 days = Founding Season stamp

// ===== Paddock Quiz + daily facts (added Dec 7, 2026) =====
const QUIZ = [
 {q:"Which car was the first production car ever sold with twin turbochargers?", options:["Allrad","Twinheart","Mainframe"], correct:1, why:"The 1981 Twinheart beat everyone to it — two tiny turbos on a 2.0L V6. It is literally Day 1 of this club."},
 {q:"What does a wastegate actually do?", options:["Cools the intake air","Vents exhaust around the turbine to control boost","Adds fuel at high rpm"], correct:1, why:"It bleeds exhaust past the turbine once target boost is reached — the turbo's own pressure regulator."},
 {q:"Which of these makes the most horsepower?", options:["Addio","Allrad","Twister"], correct:2, why:"The Twister's twin-turbo V8 makes 1,817 hp. The Addio makes 478 and the Allrad makes 444 — legends, but outgunned."},
 {q:"In turbo slang, what is a BOV?", options:["Boost output valve","Blow-off valve","Backpressure overflow vent"], correct:1, why:"The blow-off valve vents pressure when the throttle snaps shut — that 'psshh' between shifts."},
 {q:"The Takumi's engines are…", options:["Cast on a factory line","Hand-assembled by master craftsmen","Built by robots only"], correct:1, why:"Each Takumi engine is hand-assembled start to finish by a single master craftsman. The Kaiju generation before it was the mass-produced monster."},
 {q:"Which car is famous for its sequential twin-turbo rotary engine?", options:["Ironblock","Twinrotor","Mainframe"], correct:1, why:"The Twinrotor staged two turbos on a rotary — one at low rpm, both up top. Nothing else sounds like it."},
 {q:"A turbocharger at full boost can spin faster than…", options:["20,000 rpm","60,000 rpm","150,000 rpm"], correct:2, why:"Modern turbos live beyond 150,000 rpm — some pass 250,000. Your engine redlines at 7,000. Different world."},
 {q:"What exactly is turbo lag?", options:["A slow wastegate","The delay while turbos spool up into boost","Heat soak in the intercooler"], correct:1, why:"The pause between flooring it and the boost arriving — the thing twin turbos and small turbos were invented to kill."},
 {q:"Which car did the Australian press nickname after a movie monster?", options:["Allrad","Kaiju","Ironblock"], correct:1, why:"The Kaiju destroyed the local touring-car scene so completely that the press named it after the monster from Japan."},
 {q:"Why do turbo cars have intercoolers?", options:["To quiet the exhaust","Compressed air gets hot — cooling it adds density and power","To cool the turbo oil"], correct:1, why:"Squeezing air heats it. Cool it back down and it carries more oxygen per lungful — more power, less knock."},
 {q:"The Addio's turbos came from…", options:["A truck division","A Japanese turbo specialist","In-house, all of it"], correct:1, why:"A Japanese turbo specialist supplied the Addio's pair — small turbos, huge consequences."},
 {q:"How many turbochargers does the famous French quad-turbo hypercar run?", options:["Two","Three","Four"], correct:2, why:"Four — the famous rule-breaker. This club stays loyal to two, but respect where due."},
 {q:"The Ohio Maul's 1988 top-speed record was…", options:["198 mph","255 mph","301 mph"], correct:1, why:"254.76 mph at Ohio's TRC in 1988 — a twin-turbo coupe, street legal, driven there and back."},
 {q:"Boost is often measured in 'bar'. One bar is roughly…", options:["1 psi","Normal atmospheric pressure","100 psi"], correct:1, why:"1 bar ≈ 14.5 psi ≈ the air pressure around you. A car running 1 bar of boost is breathing twice as hard as nature intended."},
 {q:"Which of these is a twin-turbo HYBRID?", options:["Tri-Motor","Addio","Screenstar"], correct:0, why:"The Tri-Motor pairs a twin-turbo V8 with three electric motors — the template for the next era of this club."},
 {q:"What does it mean when a turbo 'spools'?", options:["It is overheating","It spins up until it makes real boost","The wastegate opens"], correct:1, why:"Spool is the climb — exhaust energy spinning the turbine until pressure builds. This whole club is named after that climb."}
];

// v230 quiz expansion: generated from the audited roster so answers can never drift from specs.
// 2 questions per car (power + engine) + hand-written above = 100+ accurate questions.
(function(){
 function opts(correct,alts){ var o=[correct].concat(alts); return o; }
 CARS.forEach(function(c,i){
  var hp=c.hp, lo=Math.max(60,Math.round(hp*0.72/5)*5), hi=Math.round(hp*1.38/5)*5;
  if(lo===hp)lo=hp-40; if(hi===hp)hi=hp+60;
  QUIZ.push({q:"How much power does the "+c.name+" make?",options:opts(hp+" hp",[lo+" hp",hi+" hp"]),correct:0,
   why:c.name+": "+hp+" hp, "+c.tq+" lb-ft, 0–60 in "+c.zero+"s, top speed "+c.top+" mph ("+c.years+")."});
  var others=CARS.filter(function(x){return x.engine!==c.engine;});
  var a=others[(i*7+3)%others.length].engine, b=others[(i*11+9)%others.length].engine;
  if(a===b)b=others[(i*13+17)%others.length].engine;
  QUIZ.push({q:"What powers the "+c.name+"?",options:opts(c.engine,[a,b]),correct:0,
   why:"The "+c.name+" ("+c.years+") runs a "+c.engine+" — "+hp+" hp and "+c.tq+" lb-ft."});
 });
})();
const FACTS = [
 "The word 'turbocharger' was shortened from 'turbosupercharger' — Alfred Büchi patented the idea in 1905, for ships and locomotives first.",
 "Aircraft got turbos before cars did: the tech proved itself keeping bombers breathing at 30,000 feet in WWII.",
 "The first turbo production car of 1962 drank a water-methanol mix called 'Turbo-Rocket Fluid'.",
 "A 1973 Can-Am twin-turbo flat-12 made around 1,500 hp. It was so dominant it killed its own series.",
 "F1's turbo era peaked with qualifying engines around 1,400 hp from just 1.5 liters — grenades with a steering wheel.",
 "One 90s flagship's dash had a boost gauge and a multi-function display showing turbo pressure — a game-console screen before game-console culture.",
 "Two turbos can be smaller than one big one: they spool faster, which is the entire reason the twin setup won.",
 "Sequential turbos (Ironblock, Twinrotor) use a small turbo first, then bring a bigger one in — boost with no waiting.",
 "The great hybrid hypercar's twin-turbo V8 is paired with an electric motor that fills the torque gap while the turbos spool. Lag, deleted by software.",
 "Diesel trucks run turbos at insane duty cycles — a modern semi's turbo can outlive the truck around it.",
 "The whistle you hear is the compressor wheel moving air faster than sound at its tips. Literally a tiny sonic boom factory.",
 "Group B rally cars ran anti-lag that kept turbos spooled by firing fuel into the exhaust — the pops and flames were a feature, not a fault."
];
// ===== MONSTER CLASS (v38): CONCEPT / fantasy builds — NOT factory cars, NOT part of the real roster or its sets.
// The 50 cars above keep factory-true specs. Monsters live apart: stated numbers are concept claims, always labeled.
const MONSTERS = [
 {id:"zr1xv4e", num:95, awd:true, sideArt:"art/side/zr1xv4e.webp?v=9874", monster:true, rarity:"Monster", role:"king", name:"Kingvolt V4-E", art:"art/monster-zr1x.jpg", years:"2026 concept", engine:"5.5L twin-turbo V8 + dual axial-flux hub arrays (concept)", hp:2000, tq:1650, zero:1.42, top:250, et:7.85, trap:182, val:5000, story:"The Monster King. A concept flagship pairing a fortified 5.5L twin-turbo V8 with electric hub motors at all four corners — 2,000 fantasy horsepower and a leaderboard quarter of 7.85s no factory will ever sign. It does not exist. It does not care. Slay the Drag King, then come take its crown — win, and this card is yours."},
 {id:"jeskov4e", num:94, awd:true, sideArt:"art/side/jeskov4e.webp?v=9874", monster:true, rarity:"Monster", role:"chase", name:"Goldchaser V4-E", art:"art/monster-jesko.jpg", years:"2026 concept", engine:"5.0L twin-turbo V8 endurance-hybrid AWD (concept)", hp:1600, tq:1106, zero:1.35, top:315, et:7.42, trap:198, val:4200, story:"The apex chase car: a concept endurance-hybrid hypercar claiming 0-60 in 1.35s and a 7.42s quarter at 198 mph, with a projected top speed of 315. Pure fantasy — and the one car in the club quicker than the Monster King. It surfaces only on Golden Drops. When the gold day comes, be there."},
 {id:"hazardcrx", num:59, awd:true, sideArt:"art/side/hazardcrx.webp?v=9876", monster:true, rarity:"Monster", role:"exhibition", name:"Hazard", art:"art/monster-hazard.jpg", years:"Concept build", engine:"Turbo inline-4 + electric wheel motors, AWD, hood-exit everything (concept)", hp:2000, tq:1400, zero:1.9, top:205, et:8.1, trap:172, val:900, story:"An AWD pocket hatch with electric wheel motors at all four corners and a turbo where its hood used to be, flames for exhaust tips and DANGER: 2000+ HP painted on the door. A special-event monster that rolls into Spec Showdown exhibitions uninvited. Concept build — the humble hatch it started from made about 150 hp and minded its manners."},
 {id:"phantom", num:67, sideArt:"art/side/phantom.webp?v=9876", monster:true, rarity:"Monster", role:"exhibition", name:"Phantom Strike", art:"art/monster-phantom.jpg", years:"Concept build", engine:"4.0L twin-turbo hybrid V8 (concept)", hp:1350, tq:885, zero:1.8, top:280, et:8.3, trap:168, val:1500, story:"An original night-city custom-build showcase car: stealth aero, hybrid nitrous, maximum wanted heat, and a claimed 280+ mph. A concept monster that haunts Spec Showdown exhibitions. No factory ever built it — that is the point of the Monster class."},
 {id:"crxdrag", num:55, awd:true, sideArt:"art/side/crxdrag.webp?v=9876", monster:true, rarity:"Monster", role:"exhibition", name:"Carbon Drag", art:"art/monster-crx.jpg", years:"Concept build", engine:"Methanol turbo inline-4 + electric wheel motors, AWD + twin rear jet engines, full carbon shell (concept)", hp:1150, tq:980, zero:2.0, top:198, et:8.4, trap:165, val:750, story:"A full-carbon AWD drag hatch with electric wheel motors at all four corners at the strip — parachute packed, methanol in the tank, and twin jet engines in huge pods flanking the rear, purple cores flaring to orange flame. A concept exhibition monster. The commuter it started from got 62 mpg; this one commutes to 165 mph traps."},
 {id:"stormarc", num:74, sideArt:"art/side/stormarc.webp?v=9876", monster:true, rarity:"Monster", role:"vault", name:"Stormarc Concept", art:"art/monster-storm.jpg", years:"2026 concept", engine:"Twin-arc plasma hybrid (concept)", hp:1450, tq:1200, zero:1.7, top:260, et:8.0, trap:175, val:1800, story:"An unnamed energy hypercar wreathed in its own lightning — orange fire on one flank, blue plasma on the other. A concept one-off from the Monster Vault. Nobody knows who built it. The club just keeps it charged."},
 {id:"carbonwraith", num:68, sideArt:"art/side/carbonwraith.webp?v=9876", monster:true, rarity:"Monster", role:"vault", name:"Carbon Wraith Concept", art:"art/monster-wraith.jpg", years:"2026 concept", engine:"Twin-turbo V12 hybrid (concept)", hp:1280, tq:1050, zero:1.9, top:245, et:8.5, trap:162, val:1600, story:"A studio-shot carbon hypercar with red pinstripes and a wing like a guillotine. A concept one-off from the Monster Vault — all menace, no manufacturer."},
 {id:"nightforge", num:81, sideArt:"art/side/nightforge.webp?v=9876", monster:true, rarity:"Monster", role:"vault", name:"Nightforge Concept", art:"art/monster-nightforge.jpg", years:"2026 concept", engine:"Plasma-reactor hybrid, unknown origin (concept)", hp:1700, tq:1350, zero:1.6, top:290, et:7.8, trap:180, val:2200, story:"A moonlit sci-fi machine with lightning crawling across its armor and a reactor where a rear hub should be. The strangest concept in the Monster Vault. It only comes out at night, obviously."},
 // ===== TWO-WHEEL TWIN MONSTERS (v121): record-mold twin-turbo machines.
 // Original club names/interpretations; art is original. Game 0-60/ET are balance figures
 // (streamliners launch-poor, top-end kings) — labeled in dossier. TwinFang is fantasy.
 {id:"bandit1216", num:60, sideArt:"art/side/bandit1216.webp?v=7701", monster:true, bike:true, rarity:"Monster", role:"bike", price:150, name:"Twin-Turbo 1216 Naked-Bike Monster", art:"art/bikes/bandit1216.jpg", years:"Custom build", engine:"1216cc inline-4, twin turbos", hp:240, tq:170, wt:480, zero:2.3, top:175, et:9.2, trap:152, val:900, story:"A big-bore naked bike wearing two turbos where one would already be plenty — 240 bhp with drag manners. The entry ticket to the Two-Wheel class: real boost, wheelie included. Original club interpretation; original art."},
 {id:"salvanoscbx", num:62, sideArt:"art/side/salvanoscbx.webp?v=7725", monster:true, bike:true, rarity:"Monster", role:"bike", price:200, name:"Inline-Six Twin-Turbo Monster", art:"art/bikes/salvanoscbx.jpg", years:"1978 base · modern build", engine:"Inline-6, twin turbos", hp:310, tq:159, wt:529, zero:2.1, top:185, et:8.9, trap:158, val:1200, story:"A 310-hp twin-turbo inline-six build — 159 lb-ft and 529 lb wet, with two turbos feeding one legendary-sounding six. Original club interpretation; original art."},
 {id:"hassserafini", num:78, sideArt:"art/side/hassserafini.webp?v=7725", monster:true, bike:true, rarity:"Monster", role:"bike", price:350, name:"Compound Twin-Turbo Standing-Mile Monster", art:"art/bikes/hassserafini.jpg", years:"Standing-mile build", engine:"Inline-4, compound twin-turbo, methanol", hp:564, tq:285, wt:560, zero:1.8, top:260, et:8.3, trap:178, val:2000, story:"Compound twin-turbo standing-mile build: 564 hp and 285 lb-ft at just 18 psi on methanol, built to chase 1,000 hp at 60-70 psi and 300+ mph in the standing mile. The boost has boost. Homage entry; original art."},
 {id:"twinfang", num:89, sideArt:"art/side/twinfang.webp?v=7749", monster:true, bike:true, rarity:"Monster", role:"bike", price:450, name:"TwinFang V4-E", art:"art/bikes/twinfang.jpg", years:"2026 concept", engine:"Twin-turbo V4 drag concept (fantasy)", hp:720, tq:430, wt:430, zero:1.55, top:245, et:7.9, trap:186, val:2800, story:"The fantasy apex of the Two-Wheel class: a stretched twin-turbo V4 drag bike that exists only here. It out-launches streamliners and out-runs most Monsters — if you can keep the front wheel down. Pure concept, labeled as such."},
 {id:"podroller", num:69, sideArt:"art/side/podroller.webp?v=7749", monster:true, bike:true, pod:true, rarity:"Monster", role:"bike", price:300, name:"Podroller V4-E", art:"art/bikes/podroller.jpg", years:"2026 concept", engine:"Twin-turbo flat-twin, hub-drive pod concept (fantasy)", hp:420, tq:390, wt:780, zero:2.2, top:190, et:8.8, trap:160, val:1600, story:"A fat-tire escape-pod bike with engines in its wheels and a sideways-roll swagger. Concept build: it launches like a dropped safe and corners like a rumor. Original fantasy machine."},
 {id:"crimsoncapsule", num:82, sideArt:"art/side/crimsoncapsule.webp?v=7749", monster:true, bike:true, awd:true, rarity:"Monster", role:"bike", price:400, name:"Crimson Capsule V4-E", art:"art/bikes/crimsoncapsule.jpg", years:"2026 concept", engine:"Twin-turbo V4, two-wheel-drive capsule concept (fantasy)", hp:560, tq:410, wt:620, zero:1.9, top:255, et:8.4, trap:176, val:2200, story:"A low red capsule powerbike with drive to BOTH wheels — the one bike in the class that launches with car-like grip instead of wheelie roulette. Concept build, original fantasy machine."},
 {id:"lumentrail", num:86, sideArt:"art/side/lumentrail.webp?v=9045", monster:true, bike:true, trail:true, rarity:"Monster", role:"bike", price:450, name:"Lumen Trail V4-E", art:"art/bikes/lumentrail.jpg", years:"2026 concept", engine:"Twin-turbo inline-4 light-cycle concept (fantasy)", hp:640, tq:380, wt:460, zero:1.75, top:275, et:8.1, trap:184, val:2600, story:"A black light-cycle that paints a glowing ribbon behind it at full boost. Concept build: twin turbos, neon arteries, and a trail rivals can read like a signature. Original fantasy machine."},
 {id:"sonicpursuit", num:92, sideArt:"art/side/sonicpursuit.webp?v=7773", monster:true, bike:true, hyper:true, rarity:"Monster", role:"bike", price:500, name:"Sonic Pursuit V4-E", art:"art/bikes/sonicpursuit.jpg", years:"2026 concept", engine:"Twin-turbo V4 hyperthrust pursuit concept (fantasy)", hp:780, tq:460, wt:520, zero:1.65, top:300, et:7.95, trap:192, val:3200, story:"An armored hyperthrust pursuit bike: twin turbos for the chase, thruster exhausts for the moment the chase ends. Its nitrous burn hits harder than anything on two wheels. Concept build, original fantasy machine."},
 {id:"lightningbolt", num:87, sideArt:"art/side/lightningbolt.webp?v=9876", monster:true, bike:true, rarity:"Monster", role:"bike", price:400, name:"Twin-Engine Streamliner ’78", art:"art/bikes/lightningbolt.jpg", years:"1978 record holder", engine:"Twin turbocharged 1016cc inline-4s, 2032cc total", hp:600, tq:520, wt:1100, zero:2.5, top:333, stream:true, et:9.0, trap:205, val:2600, story:"A twin-engine streamliner in the 1978 record mold: two turbocharged 1016cc inline-4 engines, 2,032cc, 318.598 mph two-way record in 1978 and 333 mph one-way. Twenty-one feet of streamliner — hopeless off the line, untouchable at the mile. Homage entry; original art."},
 {id:"ackattack", num:93, sideArt:"art/side/ackattack.webp?v=9876", monster:true, bike:true, rarity:"Monster", role:"bike", price:500, name:"Twin-Engine Streamliner 2010", art:"art/bikes/ackattack.jpg", years:"2010 record holder", engine:"Twin turbocharged 1299cc inline-4 engines", hp:1000, tq:760, wt:1617, zero:2.3, top:394, stream:true, et:8.6, trap:232, val:3400, story:"A fastest-motorcycle-class streamliner: twin turbocharged 1,299cc inline-4 engines, over 1,000 hp, 376.363 mph two-way record in 2010, 394 mph one-way. Twelve feet of wheelbase means the quarter mile is its warm-up lap. Homage entry; original art."},
 {id:"stackrig", num:70, sideArt:"art/side/stackrig.webp?v=9876", monster:true, cls:"rig", rig:true, rarity:"Monster", role:"class", price:400, name:"Stackrig Wasteland Rig", art:"art/bikes/stackrig.jpg", years:"Monster class", engine:"Stacked twin-turbo V8s, double-decker cab (fantasy)", hp:1600, tq:2400, wt:12000, zero:4.2, top:165, et:11.5, trap:130, val:1600, story:"A stacked-body twin-engine rig with unstoppable momentum: slow launch, then physics gives up arguing. Shift stumbles barely register. Original fantasy machine."},
 {id:"chromerig", num:75, sideArt:"art/side/chromerig.webp?v=7797", monster:true, cls:"rig", rig:true, rarity:"Monster", role:"class", price:450, name:"Chromerig Wasteland Rig", art:"art/bikes/chromerig.jpg", years:"Monster class", engine:"Stacked twin-turbo V8s, chrome trim (fantasy)", hp:1750, tq:2600, wt:12500, zero:4.0, top:175, et:11.2, trap:136, val:1800, story:"Chrome-trim wasteland rig. Same momentum law, slightly less patience. Original fantasy machine."},
 {id:"nightscanner", num:64, sideArt:"art/side/nightscanner.webp?v=9876", monster:true, cls:"legend", jump:true, rarity:"Monster", role:"class", price:350, name:"Night Wedge Boost Legend", art:"art/bikes/nightscanner.jpg", years:"Monster class", engine:"Twin-turbo V8, boost-jump system (fantasy)", hp:650, tq:520, wt:3200, zero:2.6, top:220, et:9.4, trap:150, val:1400, story:"A black wedge legend with a pulsing light bar and a boost-jump button. Hit nitrous clean and it leaps. Original fantasy machine."},
 {id:"dawnscanner", num:71, sideArt:"art/side/dawnscanner.webp?v=9876", monster:true, cls:"legend", jump:true, rarity:"Monster", role:"class", price:400, name:"Dawn Wedge Boost Legend", art:"art/bikes/dawnscanner.jpg", years:"Monster class", engine:"Twin-turbo V8, boost-jump system (fantasy)", hp:720, tq:560, wt:3150, zero:2.5, top:235, et:9.2, trap:156, val:1600, story:"Dawn-patrol sibling of the Night Wedge: greener light bar, stronger jump. Original fantasy machine."},
 {id:"superkart", num:56, sideArt:"art/side/superkart.webp?v=7821", monster:true, cls:"kart", kart:true, rarity:"Monster", role:"class", price:200, name:"250cc Superkart Twin-Turbo Monster", art:"art/bikes/superkart.jpg", years:"Monster class", engine:"250cc twin-turbo single (homage spec)", hp:100, tq:55, wt:452, zero:2.7, top:155, et:10.4, trap:128, val:800, story:"The fastest kart class on Earth: 100 hp, 205 kg with driver, 0-100 km/h under 3s, ~155 mph, ~3g cornering. Twin-turbo Monster version of the 250cc Superkart formula. Homage entry; original art."},
 {id:"blendzall", num:53, sideArt:"art/side/blendzall.webp?v=7821", monster:true, cls:"kart", kart:true, rarity:"Monster", role:"class", price:150, name:"1961 Outboard-Kart Twin-Turbo Monster", art:"art/bikes/blendzall.jpg", years:"Monster class", engine:"Outboard-powered twin-turbo kart (1961 mold)", hp:60, tq:48, wt:380, zero:3.4, top:152, et:11.0, trap:122, val:600, story:"A 1961-mold, 60 hp outboard-powered kart concept in the spirit of a 152 mph era when karts were toys. Twin-turbo Monster version. Original club interpretation; original art."},
 {id:"jetkart", num:61, sideArt:"art/side/jetkart.webp?v=7821", monster:true, cls:"kart", kart:true, rarity:"Monster", role:"class", price:250, name:"Jet Kart Twin-Turbo Monster", art:"art/bikes/jetkart.jpg", years:"Monster class", engine:"Jet + twin-turbo kart (record homage)", hp:180, tq:90, wt:420, zero:2.9, top:165, et:10.8, trap:126, val:1000, story:"Jet kart concept: the public jet-kart record mark sits at 121.3 mph — this twin-turbo Monster version goes hunting beyond it. Homage entry; original art."},
 {id:"voltkart", num:57, sideArt:"art/side/voltkart.webp?v=7845", monster:true, cls:"kart", kart:true, rarity:"Monster", role:"class", price:200, name:"Volt Kart Twin-Turbo Monster", art:"art/bikes/voltkart.jpg", years:"Monster class", engine:"Electric record kart + twin-turbo range extender (homage)", hp:140, tq:120, wt:460, zero:2.8, top:145, et:11.38, trap:120, val:800, story:"Electric record kart homage (101.3 mph record) with a twin-turbo range extender because this is Spool Club. Instant torque, tiny top end. Homage entry; original art."},
 {id:"nitromonster", num:85, sideArt:"art/side/nitromonster.webp?v=9876", monster:true, cls:"topfuel",  rarity:"Monster", role:"class", price:600, name:"Nitro Monster Top Fuel Dragster", art:"art/bikes/nitromonster.jpg", years:"Monster class", engine:"Twin-turbo nitro V8 dragster (homage spec)", hp:11000, tq:8000, wt:2320, zero:0.9, top:338, et:5.9, trap:300, val:2400, story:"Top Fuel homage: ~11,000 hp, 338 mph, 3.6s to 1,000 ft in the real class. Exhibition monster — it does not race cars, it deletes them. Twin-turbo Monster version; original art."},
 {id:"nitroqueen", num:88, sideArt:"art/side/nitroqueen.webp?v=9876", monster:true, cls:"topfuel",  rarity:"Monster", role:"class", price:650, name:"Nitro Queen Top Fuel Dragster", art:"art/bikes/nitroqueen.jpg", years:"Monster class", engine:"Twin-turbo nitro V8 dragster (homage spec)", hp:11200, tq:8200, wt:2350, zero:0.88, top:342, et:5.85, trap:304, val:2600, story:"The Queen runs a hair quicker and a hair faster. Exhibition class only. Twin-turbo Monster version; original art."},
 {id:"crushking", num:63, sideArt:"art/side/crushking.webp?v=7893", monster:true, cls:"truck", rig:true, rarity:"Monster", role:"class", price:300, name:"Crush King Monster Truck", art:"art/bikes/crushking.jpg", years:"Monster class", engine:"Twin-turbo V8 monster truck, 66in tires (homage spec)", hp:1500, tq:1400, wt:12000, zero:3.6, top:110, et:12.5, trap:105, val:1200, story:"Monster truck homage: 1,500 hp on 66-inch tires. It launches like a building falling over — slowly, then all at once. Twin-turbo Monster version; original art."},
 {id:"mudking", num:65, sideArt:"art/side/mudking.webp?v=7893", monster:true, cls:"truck", rig:true, rarity:"Monster", role:"class", price:350, name:"Mud King Monster Truck", art:"art/bikes/mudking.jpg", years:"Monster class", engine:"Twin-turbo V8 monster truck, 66in tires (homage spec)", hp:1600, tq:1500, wt:12200, zero:3.5, top:115, et:12.3, trap:108, val:1400, story:"Mud-trim monster truck. Same 66s, same momentum, more mud. Twin-turbo Monster version; original art."},
 {id:"apexformula", num:72, sideArt:"art/side/apexformula.webp?v=9876", monster:true, cls:"formula", awd:true, rarity:"Monster", role:"class", price:400, name:"Apex Formula Twin-Turbo Monster", art:"art/bikes/apexformula.jpg", years:"Monster class", engine:"Twin-turbo hybrid V6 formula car (homage spec)", hp:1000, tq:520, wt:1740, zero:2.4, top:220, et:9.3, trap:152, val:1600, story:"Formula homage: ~1,000 hp hybrid, cornering grip that bends necks. On a drag strip it is merely very fast; in corners it is physics with a lawyer. Twin-turbo Monster version; original art."},
 {id:"indyapex", num:66, sideArt:"art/side/indyapex.webp?v=9876", monster:true, cls:"formula", awd:true, rarity:"Monster", role:"class", price:350, name:"Indy Apex Twin-Turbo Monster", art:"art/bikes/indyapex.jpg", years:"Monster class", engine:"Twin-turbo V6 oval racer (homage spec)", hp:750, tq:430, wt:1700, zero:2.5, top:240, et:9.5, trap:155, val:1400, story:"Oval-racer concept: twin-turbo V6, 240 mph oval trim. Launch grip for days. Twin-turbo Monster version; original art."},
 {id:"snowkart", num:58, sideArt:"art/side/snowkart.webp?v=9876", monster:true, cls:"absurd", kart:true, rarity:"Monster", role:"class", price:200, name:"Snow Monster Snowmobile", art:"art/bikes/snowkart.jpg", years:"Monster class", engine:"Twin-turbo snowmobile (record homage)", hp:320, tq:220, wt:650, zero:2.6, top:193, et:10.6, trap:132, val:800, story:"Snowmobile record homage: 193 mph class on ice. On asphalt it is violently quick and deeply confused. Twin-turbo Monster version; original art."},
 {id:"mowmonster", num:54, sideArt:"art/side/mowmonster.webp?v=9849", monster:true, cls:"absurd", kart:true, rarity:"Monster", role:"class", price:150, name:"Mow Monster Lawnmower", art:"art/bikes/mowmonster.jpg", years:"Monster class", engine:"Twin-turbo lawnmower (record homage)", hp:190, tq:160, wt:700, zero:3.8, top:143, et:12.8, trap:104, val:600, story:"Fastest-lawnmower concept: 143.193 mph class mark (2021). It cuts grass at speeds grass was never meant to experience. Twin-turbo Monster version; original art."},
 {id:"stoolracer", num:52, sideArt:"art/side/stoolracer.webp?v=9849", monster:true, cls:"absurd", kart:true, rarity:"Monster", role:"class", price:100, name:"Stool Racer Bar Stool Monster", art:"art/bikes/stoolracer.jpg", years:"Monster class", engine:"Twin-turbo bar stool racer (record homage)", hp:40, tq:35, wt:320, zero:5.5, top:54, et:16.5, trap:52, val:400, story:"Bar stool record homage: 53.557 mph USFRA class record on a real 31-inch stool. Twin-turbo Monster version — the slowest, bravest machine in the club. Homage entry; original art."},
 // ===== LAND-SPEED CLASS (v9855 — THE NEEDLE RETURN: owner rulings Dec 19, 2026 —
 // "Bring the Needle back" + "whatever could be driven on a dragstrip can return":
 // the twin-jet chariots, the rocket cars and the Maglev Needle rejoin MONSTERS.
 {id:"dunereins", num:79, sideArt:"art/side/dunereins.webp?v=9876", monster:true, cls:"chariot", stream:true,sway:true, rarity:"Monster", role:"class", price:500, name:"Dune Reins Twin-Jet Chariot", art:"art/bikes/dunereins.jpg", years:"Monster class", engine:"Twin jet engines on cables + twin-turbo V8 pod (fantasy)", hp:1400, tq:900, wt:1400, zero:3.4, top:500, et:9.6, trap:240, val:2000, story:"Two jet engines on cables drag an open chariot pod. Cable sway makes launch control a rumor; 500 mph class top end makes the mile a coronation. Original fantasy machine."},
 {id:"saltreins", num:83, sideArt:"art/side/saltreins.webp?v=9876", monster:true, cls:"chariot", stream:true,sway:true, rarity:"Monster", role:"class", price:550, name:"Salt Reins Twin-Jet Chariot", art:"art/bikes/saltreins.jpg", years:"Monster class", engine:"Twin jet engines on cables + twin-turbo V12 pod (fantasy)", hp:1550, tq:980, wt:1450, zero:3.6, top:520, et:9.8, trap:248, val:2200, story:"The salt-flat sibling: more jet, more sway, more top end. Terrible launch, terrifying mile. Original fantasy machine."},
 {id:"sonicneedle", num:90, sideArt:"art/side/sonicneedle.webp?v=9876", monster:true, cls:"rocket", stream:true,sway:true, rarity:"Monster", role:"class", price:700, name:"Sonic Needle Rocket Car", art:"art/bikes/sonicneedle.jpg", years:"Monster class", engine:"Twin jet rocket car (record homage)", hp:50000, tq:30000, wt:22000, zero:3.8, top:763, et:10.5, trap:420, val:2800, story:"Supersonic-needle concept: 763.035 mph, the supersonic land-speed record (1997). Launch is a negotiation; the mile is a sonic boom. Homage entry; original art."},
 {id:"machneedle", num:91, sideArt:"art/side/machneedle.webp?v=9876", monster:true, cls:"rocket", stream:true,sway:true, rarity:"Monster", role:"class", price:750, name:"Mach Needle Rocket Car", art:"art/bikes/machneedle.jpg", years:"Monster class", engine:"Twin jet rocket car (fantasy)", hp:52000, tq:31000, wt:22500, zero:4.0, top:780, et:10.8, trap:435, val:3000, story:"Fantasy successor needle: a little more thrust, a little less launch control. Original fantasy machine."},
 {id:"maglevneedle", num:96, sideArt:"art/side/maglevneedle.webp?v=9873", monster:true, cls:"train", stream:true,rig:true, rarity:"Monster", role:"class", price:500, name:"Maglev Needle Train Monster", art:"art/bikes/maglevneedle.jpg", years:"Monster class", engine:"Maglev train twin-turbo monster (record homage)", hp:20000, tq:15000, wt:90000, zero:5.5, top:375, et:7.82, trap:300, val:2000, story:"Maglev concept: 375 mph crewed maglev record (2015). It needs a county to launch and a state to stop. Homage entry; original art."},
 {id:"roadster2", num:51, awd:true, sideArt:"art/side/roadster2.webp?v=9876", monster:true, secret:true, cls:"hover", hover:true, thruster:true, rarity:"Secret", role:"secret", price:0, name:"Orbital Roadster", art:"art/roadster2.jpg", years:"Next-gen concept \u00b7 manufacturer-claimed figures", engine:"Dual motors + cold-gas thrusters around the perimeter — flies on blue jets (manufacturer-claimed)", hp:1341, tq:1033, wt:3748, zero:0.59, top:230, et:7.9, trap:184, val:0, story:"The Orbital Roadster \u2014 a next-generation electric roadster concept, identified in plain text only \u2014 the drivable, winnable roster car, earned by dethroning the Drag King — take his crown in the King series and the Roadster leaves his pit with you — and raced in the ground lanes only. The red first-generation orbital roadster is show-only, a distant spec in outer space with a spacesuited mannequin \u2014 never drivable, never a prize car. Original Spool art, no badges. Figures are manufacturer-claimed concept targets (incl. the 0.59s-class launch claim), not verified production specs; top speed, ET, trap, weight and torque here are Spool balance figures. No turbos, no nitrous — the red button fires a thruster burst. A clean fire barrel-rolls the car, pure show with zero time lost. Mistime it and the burst bites, no roll. Uploaded-direction wedge: gold canopy, big rear wing, black multi-spoke wheels, red light bar, blue quad rear jets + perimeter lift jets \u2014 original art, no badges. It flies on blue cold-gas jets — four rear jets shove it forward, perimeter jets lift and roll it, exactly as in the video — and barrel-rolls on a clean thruster fire. The orbital pilot stays in orbit; this one came down."},
 {id:"wavefang", num:84, awd:true, sideArt:"art/side/wavefang.webp?v=9899", monster:true, cls:"sphere", stream:true, rarity:"Monster", role:"class", price:600, name:"Orbfang", art:"art/bikes/wavefang.jpg", years:"Monster class", engine:"Twin-turbo jet turbine — the turbos are the taillights, driving four rubber spheres", hp:6800, tq:5900, wt:5900, zero:2.55, top:330, et:9.09, trap:185, val:2400, story:"The water record's successor came ashore on four balls of drag rubber. The hydroplane hull stayed; the lake didn't. Twin turbos sit where the taillights should be and glow with the boost, breathing out through five stacks over the stern — and the spheres hook the instant the turbine spools. Launch was the boat's weakness. Ashore, it is the whole point."}
];

// ===== PARKED (v9843 — owner ruling Dec 18, 2026: "stick with 1 track for now, take out
// anything that doesnt make sense for now. Maybe a later release."): originally the 12
// non-strip vehicles. v9855 (owner rulings Dec 19, 2026 — "Bring the Needle back" +
// "whatever could be driven on a dragstrip can return"): SEVEN returned to MONSTERS
// (both streamliners, both chariots, both rocket cars, the Maglev Needle). The FIVE
// below stay parked — one hydroplane boat (water only), the two fan-hover
// monsters (no wheels, cannot be driven) and the Rail Needle (rail-bound; the owner's
// pair question is still open, parked is the default). The other boat CAME BACK:
// Wavefang was rebuilt on four driven rubber spheres as the Orbfang (owner order
// Dec 22, 2026) — a machine that can be driven on a dragstrip returns, per the
// v9855 rule — and its record moved back into MONSTERS above, same id, same slot.
// Records and art are preserved
// VERBATIM below; nothing in the game iterates PARKED, so they are unreachable
// (garage, showroom, races, parade, quests). To restore one in a later release,
// move its record back into MONSTERS.
const PARKED = [
 {id:"floatfang", num:73, sideArt:"art/side/floatfang.webp?v=9876", monster:true, cls:"hover", hover:true, rarity:"Monster", role:"class", price:400, name:"Floatfang Hover Monster", art:"art/bikes/floatfang.jpg", years:"Monster class", engine:"Twin-turbo fan hover drive (fantasy)", hp:900, tq:700, wt:1800, zero:2.4, top:320, et:8.8, trap:190, val:1600, story:"No wheels, no wheelspin — it floats off the line like it is thinking about it, then the fans bite. Floaty launch, clean top end. Original fantasy machine."},
 {id:"driftfang", num:76, sideArt:"art/side/driftfang.webp?v=9876", monster:true, cls:"hover", hover:true, rarity:"Monster", role:"class", price:450, name:"Driftfang Hover Monster", art:"art/bikes/driftfang.jpg", years:"Monster class", engine:"Twin-turbo fan hover drive, race trim (fantasy)", hp:1020, tq:760, wt:1750, zero:2.3, top:340, et:8.6, trap:196, val:1800, story:"Race-trim hover monster: still no wheelspin ever, still floaty, faster everywhere else. Original fantasy machine."},
 {id:"hydrofang", num:80, sideArt:"art/side/hydrofang.webp?v=9876", monster:true, cls:"boat", stream:true,sway:true, rarity:"Monster", role:"class", price:500, name:"Hydrofang Fastest Boat Monster", art:"art/bikes/hydrofang.jpg", years:"Monster class", engine:"Jet hydroplane twin-turbo monster (record homage)", hp:6000, tq:5000, wt:6000, zero:3.2, top:318, et:10.2, trap:230, val:2000, story:"Water-speed concept: 317.59 mph water speed record, 1978, still standing. On asphalt it is a fish with a jet engine — launch-poor, mile-rich. Homage entry; original art."},
 {id:"railneedle", num:77, sideArt:"art/side/railneedle.webp?v=9876", monster:true, cls:"train", stream:true,rig:true, rarity:"Monster", role:"class", price:450, name:"Rail Needle Train Monster", art:"art/bikes/railneedle.jpg", years:"Monster class", engine:"Wheeled high-speed train twin-turbo monster (record homage)", hp:18000, tq:14000, wt:85000, zero:5.2, top:357, et:13.2, trap:292, val:1800, story:"Wheeled-rail concept: 357.2 mph wheeled rail record (2007). Steel wheels, steel nerves. Homage entry; original art."},
];

