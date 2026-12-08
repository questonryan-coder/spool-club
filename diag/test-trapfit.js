  var DIST=402.34; // a real quarter mile, metres
  var SPLITS=[[18.29,"60'"],[100.58,"330'"],[201.17,"1/8"],[304.8,"1000'"],[402.34,"1/4"]];
var VK=26, KD=0.00018;
function etPerf(z){ return 6.4+1.30*z; }
function trapEst(z){ var et=etPerf(z); return Math.round(1580/(et+1.9)); }
function accelAt(A0,v){ var a=A0/(1+v/VK)-KD*v*v; return a<0.3?0.3:a; }
function simTo(A0,top,skill,dist){ var v=0,x=0,t=0,dt=0.01,cap=top*0.44704; while(t<30){ v+=accelAt(A0,v)*skill*dt; if(v>cap)v=cap; x+=v*dt; t+=dt; if(x>=dist) return {t:t,v:v}; } return {t:30,v:v}; }
function solveA0(zero,top){ var lo=2,hi=30,mid=10; for(var i=0;i<16;i++){ mid=(lo+hi)/2; var v=0,t=0,dt=0.01,cap=top*0.44704; while(t<12){ v+=accelAt(mid,v)*dt; if(v>cap)v=cap; t+=dt; if(v>=26.8) break; } if(t>zero) lo=mid; else hi=mid; } return mid; }
function newRacer(A0,top,reactS){ return {A0:A0,cap:top*0.44704,skill:1,x:0,v:0,react:reactS,launched:false,sp:{},spM:{},dragF:1,dragTill:0,boostF:1,boostTill:0,doneAbs:-1,doneET:-1,xAtLoss:-1,stumbles:[]}; }
function stepRacer(rc,tAbs,dt){
   if(rc.doneAbs>=0) return;
   var tL=tAbs-rc.react;
   if(tL<0){ rc.v=0; return; }
   rc.launched=true;
   var f = tAbs<rc.dragTill ? rc.dragF : 1;
   if(tAbs<rc.boostTill) f*=rc.boostF;
   rc.v+=accelAt(rc.A0,rc.v)*f*rc.skill*dt; if(rc.v>rc.cap) rc.v=rc.cap;
   rc.x+=rc.v*dt;
   for(var i=0;i<SPLITS.length;i++){
    var d=SPLITS[i][0];
    if(rc.sp[SPLITS[i][1]]===undefined && rc.x>=d){ rc.sp[SPLITS[i][1]]=tL; rc.spM[SPLITS[i][1]]=rc.v*2.23694; }
   }
   if(rc.x>=DIST){ rc.doneAbs=tAbs; rc.doneET=tL; }
  }
// SPOOL CLUB — car database. Specs are factory figures; auction notes are notable public sales, rounded.
const CARS = [
 // ===== THE PIONEERS (pre-1990 + the bridge) =====
 {id:"biturbo", val:12, art:"art/biturbo.jpg", name:"Maserati Biturbo", years:"1981–1988", set:"pioneers", rarity:"Rare",
  engine:"2.0L twin-turbo V6", hp:180, tq:186, zero:6.3, top:134,
  story:"The first production twin-turbo car ever sold. Two tiny IHI turbos on a V6 in 1981 — Maserati bet the company on boost, and the whole industry followed.",
  auction:{q:"What does a clean Biturbo coupe change hands for today?", options:["Under $25k","$60–90k","$150k+"], correct:0, note:"Still one of the cheapest ways into twin-turbo history — good coupes trade under $25k."}},
 {id:"gto288", val:3400, art:"art/gto288.jpg", name:"Ferrari 288 GTO", years:"1984–1987", set:"pioneers", rarity:"Legendary",
  engine:"2.9L twin-turbo V8", hp:395, tq:366, zero:4.7, top:189,
  story:"Built to go Group B racing that never happened. 272 cars, twin turbos, and the direct ancestor of the F40 — the car that started Ferrari's supercar line.",
  auction:{q:"Top public sale for a 288 GTO?", options:["$1–1.5M","$2–2.5M","$3.5M+"], correct:2, note:"A 288 GTO sold for $3.7M at auction in 2022 — the F40's father now out-earns most F40s."}},
 {id:"p959", val:2100, name:"Porsche 959", years:"1986–1993", set:"pioneers", rarity:"Legendary",
  engine:"2.85L twin-turbo flat-6", hp:444, tq:369, zero:3.5, top:197,
  story:"Sequential twin turbos, all-wheel drive, tire-pressure monitoring — in 1986. The 959 was a computer with a Porsche badge, and it rewrote what a supercar was.",
  auction:{q:"What did the record 959 sale reach?", options:["$800k–1M","$1.5–1.9M","$2.5M+"], correct:1, note:"A 959 Sport brought about $1.7M — rare air for a car Porsche built just 337 of."}, art:"art/p959.jpg"},
 {id:"f40", val:3400, art:"art/f40.jpg", name:"Ferrari F40", years:"1987–1992", set:"pioneers", rarity:"Legendary",
  engine:"2.9L twin-turbo V8", hp:471, tq:424, zero:3.8, top:201,
  story:"The last car Enzo Ferrari signed off. No ABS, no power steering, no mercy — two turbos, a wing, and the loudest goodbye in automotive history.",
  auction:{q:"Top public sale for an F40?", options:["$1–1.5M","$1.8–2.4M","$3M+"], correct:2, note:"Low-mile F40s have cleared $3.3M. The poster car became a blue-chip asset."}},
 {id:"callaway", val:55, name:"Callaway SledgeHammer Corvette", years:"1988 (one-off)", set:"pioneers", rarity:"Legendary",
  engine:"5.7L twin-turbo V8", hp:880, tq:772, zero:3.9, top:255,
  story:"In October 1988 this twin-turbo Corvette ran 254.76 mph at Ohio's TRC and drove home. America's answer to the Europeans — built in Connecticut, faster than all of them.",
  auction:{q:"What did the SledgeHammer sell for at auction in 2021?", options:["$180–280k","$450–600k","$900k+"], correct:1, note:"It brought $550,000 — a bargain per mph, and a one-of-one piece of American speed history."}, art:"art/callaway.jpg"},
 {id:"xj220", val:550, name:"Jaguar XJ220", years:"1992–1994", set:"pioneers", rarity:"Legendary",
  engine:"3.5L twin-turbo V6", hp:542, tq:475, zero:3.6, top:212,
  story:"Promised a V12, delivered a twin-turbo V6 — buyers sued, then the car ran 217 mph and held the production speed record. The most dramatic redemption arc of the 90s.",
  auction:{q:"What do top XJ220 sales reach now?", options:["$400–550k","$700–900k","$1.2M+"], correct:1, note:"The market forgave it: top cars now bring around $800k, double their price a decade ago."}, art:"art/xj220.jpg"},
 // ===== JDM GOLDEN AGE =====
 {id:"r32", val:55, name:"Nissan Skyline GT-R R32", years:"1989–1994", set:"jdm", rarity:"Epic",
  engine:"2.6L twin-turbo I6 (RB26DETT)", hp:276, tq:260, zero:5.4, top:112,
  story:"'Godzilla' — named by an Australian magazine after it destroyed their local touring car scene. The RB26 and ATTESA all-wheel drive made it unbeatable, then banned-from-winning good.",
  auction:{q:"Top public sale for an R32 GT-R?", options:["$40–60k","$80–110k","$150k+"], correct:2, note:"A Nismo R32 brought over $300k; the finest standard cars clear $150k as US legality lifted the whole market."}, art:"art/r32.jpg"},
 {id:"r33", val:45, name:"Nissan Skyline GT-R R33", years:"1995–1998", set:"jdm", rarity:"Rare",
  engine:"2.6L twin-turbo I6 (RB26DETT)", hp:276, tq:271, zero:5.2, top:112,
  story:"The middle child — first production car to lap the Nürburgring under 8 minutes, forever in the R34's shadow, and quietly the connoisseur's pick of the RB26 trilogy.",
  auction:{q:"What do the best R33 GT-Rs bring today?", options:["$35–50k","$70–100k","$160k+"], correct:1, note:"Top V-Spec cars have pushed toward six figures — still the 'cheap' GT-R, and not for long."}, art:"art/r33.jpg"},
 {id:"r34", val:160, name:"Nissan Skyline GT-R R34", years:"1999–2002", set:"jdm", rarity:"Legendary",
  engine:"2.6L twin-turbo I6 (RB26DETT)", hp:276, tq:289, zero:4.8, top:112,
  story:"The poster car of a generation — a dashboard screen showing boost and g-force in 1999, a starring role in a film franchise, and prices that defy gravity.",
  auction:{q:"Top public sale for an R34 GT-R?", options:["$120–180k","$250–350k","$500k+"], correct:2, note:"Paul Walker's own Bayside Blue R34 sold for about $577k. Even mortal V-Specs clear $250k."}, art:"art/r34.jpg"},
 {id:"supra", val:75, name:"Toyota Supra Mk4 Turbo", years:"1993–1998", set:"jdm", rarity:"Legendary",
  engine:"3.0L twin-turbo I6 (2JZ-GTE)", hp:320, tq:315, zero:4.6, top:155,
  story:"The 2JZ: an iron block so overbuilt that tuners doubled its power on stock internals for two decades. 'Is that a Supra?!' is now a complete sentence in car culture.",
  auction:{q:"Best public sale for a stock low-mile Mk4?", options:["$90–120k","$150–190k","$230k+"], correct:2, note:"A 7k-mile 1994 targa brought $232,000 on Bring a Trailer. The movie car sold for $550k."}, art:"art/supra.jpg"},
 {id:"rx7", val:38, name:"Mazda RX-7 FD", years:"1992–2002", set:"jdm", rarity:"Epic",
  engine:"1.3L sequential twin-turbo rotary (13B-REW)", hp:255, tq:231, zero:4.9, top:156,
  story:"Sequential turbos on a twin-rotor that revs like a motorcycle and weighs 2,800 lbs. The most beautiful Japanese car of its era — and the most temperamental.",
  auction:{q:"What do top FD RX-7s bring now?", options:["$40–55k","$70–95k","$130k+"], correct:1, note:"The best US cars have cleared $90k. Spirit R editions in Japan trade far above that."}, art:"art/rx7.jpg"},
 {id:"z32", val:22, name:"Nissan 300ZX Twin Turbo", years:"1990–1996", set:"jdm", rarity:"Rare",
  engine:"3.0L twin-turbo V6 (VG30DETT)", hp:300, tq:283, zero:5.5, top:155,
  story:"Designed on a Cray supercomputer, styled like nothing else on the road, and Motor Trend's Import Car of the Year. The Z that went hunting for Corvettes.",
  auction:{q:"Top public sale for a Z32 twin turbo?", options:["$25–40k","$55–80k","$110k+"], correct:1, note:"A delivery-mile SMZ edition brought about $78k. Clean 5-speeds are climbing out of bargain territory."}, art:"art/z32.jpg"},
 {id:"gto3000", val:20, name:"Mitsubishi 3000GT VR-4", years:"1991–1999", set:"jdm", rarity:"Rare",
  engine:"3.0L twin-turbo V6 (6G72)", hp:320, tq:315, zero:4.9, top:155,
  story:"All-wheel drive, all-wheel steering, active aero, an exhaust with two personalities — Mitsubishi threw every technology it had at one car. A rolling 1991 tech expo.",
  auction:{q:"What do the best VR-4s bring today?", options:["$20–35k","$45–65k","$90k+"], correct:1, note:"Low-mile late cars have reached the $50–60k range — the last of the golden-age bargains is ending."}, art:"art/gto3000.jpg"},
 // ===== EURO LEGENDS =====
 {id:"p993", val:210, name:"Porsche 911 Turbo (993)", years:"1995–1998", set:"euro", rarity:"Legendary",
  engine:"3.6L twin-turbo flat-6", hp:400, tq:398, zero:4.3, top:180,
  story:"The last air-cooled Turbo. Twin turbos finally tamed the widowmaker formula with all-wheel drive — the end of an era that collectors treat like a religious artifact.",
  auction:{q:"Top public sale for a 993 Turbo?", options:["$150–200k","$280–360k","$500k+"], correct:1, note:"Turbo S cars pass $500k; the best standard Turbos have brought around $350k."}, art:"art/p993.jpg"},
 {id:"p996", val:55, name:"Porsche 911 Turbo (996)", years:"2001–2005", set:"euro", rarity:"Rare",
  engine:"3.6L twin-turbo flat-6 (Mezger)", hp:415, tq:415, zero:4, top:189,
  story:"The 'fried egg' headlights made it the unloved 911 — with a Le Mans-derived Mezger engine and 420 hp for used-Camry money a decade ago. The market woke up.",
  auction:{q:"What do clean 996 Turbos bring now?", options:["$35–50k","$60–85k","$110k+"], correct:1, note:"Good 6-speeds now trade $65–85k, roughly double their 2015 floor."}, art:"art/p996.jpg"},
 {id:"f488", val:245, name:"Ferrari 488 GTB", years:"2015–2019", set:"euro", rarity:"Epic",
  engine:"3.9L twin-turbo V8", hp:661, tq:568, zero:2.8, top:205,
  story:"Ferrari's turbo era, perfected: 661 hp, zero perceptible lag, and side-slip control that makes heroes of ordinary drivers. Won International Engine of the Year four straight years.",
  auction:{q:"Where do 488 GTBs trade today?", options:["$160–190k","$210–260k","$320k+"], correct:1, note:"Most cars sit in the low-to-mid $200ks — supercar pace for half an F8's price."}, art:"art/f488.jpg"},
 {id:"amggt", val:95, name:"Mercedes-AMG GT S", years:"2015–2021", set:"euro", rarity:"Rare",
  engine:"4.0L twin-turbo V8 (M178)", hp:503, tq:479, zero:3.7, top:193,
  story:"A hot-V twin-turbo V8 behind a hood long enough to land planes on. AMG's home-built sports car, and the last of the front-engine thunder before hybrids took over.",
  auction:{q:"What do AMG GT coupes bring today?", options:["$55–75k","$90–115k","$150k+"], correct:0, note:"GT S coupes are a performance bargain in the $60–70ks. The Black Series is another universe entirely."}, art:"art/amggt.jpg"},
 {id:"rs6", val:75, name:"Audi RS6 Avant (C7)", years:"2013–2018", set:"euro", rarity:"Epic",
  engine:"4.0L twin-turbo V8", hp:560, tq:516, zero:3.7, top:155,
  story:"A station wagon that outruns supercars, in the rain, carrying a dog. The RS6 is the answer to every 'you can't have both' argument ever made.",
  auction:{q:"What did the RS6's US arrival do to C7 values?", options:["Dropped them","Held $50–70k","Pushed past $100k"], correct:1, note:"Clean C7s hold $50–70k — strong for a decade-old wagon, and the US never got this generation new."}, art:"art/rs6.jpg"},
 {id:"m4", val:62, name:"BMW M4 Competition", years:"2021–present", set:"euro", rarity:"Common",
  engine:"3.0L twin-turbo I6 (S58)", hp:503, tq:479, zero:3.4, top:155,
  story:"The grille divided the internet; the S58 engine united it. BMW's twin-turbo six takes tuning like the 2JZ's spiritual successor — 700+ hp is a weekend project now.",
  auction:{q:"What does a used M4 Competition cost today?", options:["$45–55k","$60–75k","$90k+"], correct:1, note:"Early G82s trade in the $60ks — the cheapest 500hp twin-turbo ticket from a major maker."}, art:"art/m4.jpg"},
 {id:"bentley", val:130, name:"Bentley Continental GT Speed", years:"2021–2024", set:"euro", rarity:"Epic",
  engine:"6.0L twin-turbo W12", hp:650, tq:664, zero:3.5, top:208,
  story:"Twelve cylinders, two turbos, 208 mph, and a cabin like a London club. The W12 is extinct now — this was its loudest, fastest farewell.",
  auction:{q:"What do GT Speeds bring on the used market?", options:["$120–150k","$175–220k","$280k+"], correct:1, note:"Most trade under $200k — a 208-mph W12 for half its sticker price."}, art:"art/bentley.jpg"},
 // ===== MODERN MONSTERS =====
 {id:"r35", val:175, name:"Nissan GT-R Nismo (R35)", years:"2020–2024", set:"modern", rarity:"Epic",
  engine:"3.8L twin-turbo V6 (VR38DETT)", hp:600, tq:481, zero:2.9, top:196,
  story:"'Godzilla' grew up: hand-built engines, carbon everything, and a Nürburgring time that embarrassed cars costing three times more. The R35 ran for 17 years and never stopped evolving.",
  auction:{q:"What did low-mile GT-R Nismos list for at peak?", options:["$150–180k","$210–260k","$320k+"], correct:1, note:"Nismos have asked well past $250k — collector money for the final, fastest Godzilla."}, art:"art/r35.jpg"},
 {id:"turbos992", val:240, name:"Porsche 911 Turbo S (992)", years:"2020–present", set:"modern", rarity:"Epic",
  engine:"3.8L twin-turbo flat-6", hp:640, tq:590, zero:2.6, top:205,
  story:"2.6 seconds to 60, every day, in the rain, with a warranty. The Turbo S is the fastest real-world car money can buy because it never has an off day.",
  auction:{q:"What do used 992 Turbo S coupes bring?", options:["$170–195k","$215–250k","$300k+"], correct:1, note:"Most trade in the $220–240k band — holding value like almost nothing else with a turbo."}, art:"art/turbos992.jpg"},
 {id:"m720", val:235, name:"McLaren 720S", years:"2017–2022", set:"modern", rarity:"Epic",
  engine:"4.0L twin-turbo V8 (M840T)", hp:710, tq:568, zero:2.9, top:212,
  story:"The car that reset the supercar class: 710 hp, a carbon tub, and acceleration that owners describe as 'violent, politely.' Famously faster than its own spec sheet.",
  auction:{q:"Where do 720S coupes trade today?", options:["$165–195k","$220–260k","$300k+"], correct:0, note:"Depreciation made it the supercar bargain — clean coupes under $200k, for now."}, art:"art/m720.jpg"},
 {id:"fordgt", val:1050, name:"Ford GT", years:"2017–2022", set:"modern", rarity:"Legendary",
  engine:"3.5L twin-turbo V6 EcoBoost", hp:660, tq:550, zero:2.9, top:216,
  story:"Built in secret to humiliate Ferrari at Le Mans on the 50th anniversary of the GT40 — and did, first try. A truck-derived twin-turbo V6 in America's greatest race car.",
  auction:{q:"Top public sale for a Ford GT?", options:["$800k–1M","$1.2–1.5M","$1.8M+"], correct:1, note:"Heritage editions have brought around $1.4M — triple the sticker, and the application process to buy one was an essay contest."}, art:"art/fordgt.jpg"},
 {id:"zr1", val:210, name:"Corvette ZR1 (C8)", years:"2025–present", set:"modern", rarity:"Legendary",
  engine:"5.5L twin-turbo flat-plane V8 (LT7)", hp:1064, tq:828, zero:2.3, top:233,
  story:"1,064 horsepower. From a Corvette. The LT7 is the most powerful V8 ever put in an American production car — twin turbos on a flat-plane crank that revs to 8,000.",
  auction:{q:"What did the first ZR1 sell for at charity auction?", options:["$1M","$2.2M","$3.7M"], correct:2, note:"VIN 001 brought $3.7M for charity. Retail starts around $175k — if you can get one."}, art:"art/zr1.jpg"},
 {id:"nissanz", val:42, name:"Nissan Z", years:"2023–present", set:"modern", rarity:"Common",
  engine:"3.0L twin-turbo V6 (VR30DDTT)", hp:400, tq:350, zero:4.3, top:155,
  story:"Retro skin, modern boost: 400 twin-turbo horsepower and a manual gearbox, styled as a love letter to every Z since 1969. The everyman's twin-turbo coupe, kept alive.",
  auction:{q:"What does a new Nissan Z cost?", options:["$43–53k","$58–68k","$75k+"], correct:0, note:"It starts in the low $40ks — the cheapest 400hp twin-turbo coupe in America."}, art:"art/nissanz.jpg"},
 {id:"raptor", val:68, name:"Ford F-150 Raptor", years:"2021–present", set:"modern", rarity:"Common",
  engine:"3.5L twin-turbo V6 EcoBoost HO", hp:450, tq:510, zero:5.2, top:120,
  story:"A trophy truck with a license plate: long-travel suspension, 37-inch tires, and a twin-turbo V6. It jumps dunes at 80 mph and idles in school lines at 8 am.",
  auction:{q:"What do used Gen-3 Raptors bring?", options:["$45–55k","$60–75k","$90k+"], correct:1, note:"Most trade in the $60ks — desert-running capability holds value like a sports car."}, art:"art/raptor.jpg"},
 {id:"sf90", val:480, name:"Ferrari SF90 Stradale", years:"2020–2024", set:"modern", rarity:"Legendary",
  engine:"4.0L twin-turbo V8 + 3 motors", hp:986, tq:590, zero:2.3, top:211,
  story:"Ferrari's first series-production hybrid: a twin-turbo V8 plus three electric motors making 986 hp — and the first Ferrari where the electric bits make it faster, not softer.",
  auction:{q:"Where do SF90s trade today?", options:["$400–480k","$520–620k","$750k+"], correct:1, note:"Most sit in the mid-$500ks, down from wild pandemic asks — 986 hp on sale."}, art:"art/sf90.jpg"},
 {id:"m5g90", val:115, name:"BMW M5 (G90)", years:"2025–present", set:"modern", rarity:"Rare",
  engine:"4.4L twin-turbo V8 + motor (hybrid)", hp:717, tq:738, zero:3.4, top:155,
  story:"The M5 went hybrid and gained 1,000 lbs of controversy — and 717 hp of rebuttal. A twin-turbo V8 executive express that runs 11s and commutes in silence.",
  auction:{q:"What does the G90 M5 start at?", options:["$105k","$120k","$140k+"], correct:1, note:"Around $120k before options — heavy, hybrid, and still unmistakably an M5."}, art:"art/m5g90.jpg"},
 {id:"p1", val:1300, name:"McLaren P1", years:"2013–2015", set:"modern", rarity:"Legendary",
  engine:"3.8L twin-turbo V8 + motor", hp:903, tq:664, zero:2.8, top:217,
  story:"One third of the Holy Trinity. A twin-turbo V8 and an electric motor that fills every gap in the torque curve — in 2013, it felt like time travel. 375 cars, all spoken for instantly.",
  auction:{q:"Top public sale for a P1?", options:["$1.2–1.6M","$1.9–2.4M","$3M+"], correct:1, note:"The best P1s bring around $2M+ — the Holy Trinity's 'entry ticket' is not an entry price."}, art:"art/p1.jpg"},
 // ===== DEEP CUTS =====
 {id:"cosmo", val:32, name:"Eunos Cosmo 20B", years:"1990–1995", set:"deep", rarity:"Epic",
  engine:"2.0L 3-rotor sequential twin-turbo (20B)", hp:276, tq:297, zero:5.8, top:112,
  story:"The only production three-rotor car ever made, with sequential twin turbos and the first-ever factory GPS navigation — in 1990. Mazda's luxury moonshot, unknown outside Japan.",
  auction:{q:"What do imported Cosmos bring in the US now?", options:["$25–40k","$50–75k","$100k+"], correct:1, note:"Good 20B cars have climbed past $60k as the rotary faithful hunt the holy grail."}, art:"art/cosmo.jpg"},
 {id:"stagea", val:28, name:"Nissan Stagea 260RS Autech", years:"1996–2001", set:"deep", rarity:"Epic",
  engine:"2.6L twin-turbo I6 (RB26DETT)", hp:276, tq:271, zero:5.7, top:112,
  story:"A station wagon with the GT-R's engine and all-wheel drive, built by Autech in tiny numbers. The ultimate sleeper — Godzilla in a cardigan.",
  auction:{q:"What do 260RS wagons bring today?", options:["$30–45k","$55–80k","$110k+"], correct:1, note:"Clean 260RS cars have brought $60k+ — wagon tax plus GT-R tax, compounded."}, art:"art/stagea.jpg"},
 {id:"legacyb4", val:18, name:"Subaru Legacy B4 RSK", years:"1998–2003", set:"deep", rarity:"Rare",
  engine:"2.0L sequential twin-turbo flat-4 (EJ20)", hp:276, tq:253, zero:5.3, top:112,
  story:"Subaru's gentleman express: sequential twin turbos on a flat-four, sold only in Japan, with the famous 'valley of death' between the two turbos kicking in. Charmingly flawed, deeply loved.",
  auction:{q:"What do imported B4 RSKs cost in the US?", options:["$10–16k","$20–30k","$45k+"], correct:1, note:"Fresh imports land in the $20ks — the cheapest sequential-twin entry in this whole garage."}, art:"art/legacyb4.jpg"},
 {id:"alpina", val:45, name:"Alpina B10 Bi-Turbo", years:"1989–1994", set:"deep", rarity:"Epic",
  engine:"3.5L twin-turbo I6", hp:355, tq:384, zero:5.4, top:181,
  story:"The fastest production sedan in the world in 1989 — 181 mph from a hand-built twin-turbo BMW with boost you could adjust from the driver's seat. 507 cars, each numbered.",
  auction:{q:"What do B10 Bi-Turbos bring today?", options:["$40–60k","$80–120k","$180k+"], correct:1, note:"Top cars have cleared $100k. Alpina's masterpiece is finally priced like one."}, art:"art/alpina.jpg"},
 {id:"vector", val:350, name:"Vector W8", years:"1989–1993", set:"deep", rarity:"Legendary",
  engine:"6.0L twin-turbo V8", hp:625, tq:649, zero:4.2, top:218,
  story:"Built like a fighter jet by a man who refused to compromise: aircraft switches, a Rodeck V8, two turbos, 218 mph claimed. Seventeen cars and a corporate coup ended the dream.",
  auction:{q:"Top public sale for a Vector W8?", options:["$200–300k","$400–550k","$800k+"], correct:1, note:"A W8 brought around $500k — American excess, properly valued at last."}, art:"art/vector.jpg"},
 {id:"soarer", val:16, name:"Toyota Soarer 2.5 GT-T", years:"1991–2000", set:"deep", rarity:"Rare",
  engine:"2.5L twin-turbo I6 (1JZ-GTE)", hp:276, tq:279, zero:5.6, top:112,
  story:"The 1JZ's home: Toyota's luxury coupe got the twin-turbo six before the Supra got the 2JZ. A grand tourer with a tuner heart, still under the radar in the US.",
  auction:{q:"What do clean imported Soarers cost?", options:["$12–20k","$25–38k","$55k+"], correct:1, note:"Good GT-Ts land in the high $20ks — 1JZ credibility at half a Chaser's price."}, art:"art/soarer.jpg"},
 // ===== WAVE 2 (added Dec 7, 2026 — rotation extended to 48) =====
 {id:"sl65", val:55, name:"Mercedes-Benz SL65 AMG", years:"2005–2011", set:"euro", rarity:"Epic",
  engine:"6.0L twin-turbo V12", hp:604, tq:738, zero:4.2, top:155,
  story:"738 lb-ft of torque in a convertible with massaging seats. The SL65 was a sledgehammer in a silk glove — the biggest-hammer Mercedes of its era, limited only by its tires and your courage.",
  auction:{q:"What do the best SL65 roadsters bring today?", options:["$25–40k","$45–65k","$90k+"], correct:1, note:"Low-mile cars top the $45–65k range. The Black Series coupe is a different planet at $300k+."}, art:"art/sl65.jpg"},
 {id:"f8", val:305, name:"Ferrari F8 Tributo", years:"2020–2023", set:"euro", rarity:"Epic",
  engine:"3.9L twin-turbo V8", hp:710, tq:568, zero:2.7, top:211,
  story:"The last pure-combustion mid-engine Ferrari V8 flagship: 710 hp, the 488's engine turned up to masterpiece. A tribute, it turns out, to the end of an era.",
  auction:{q:"Where do F8 Tributos trade today?", options:["$230–270k","$285–330k","$380k+"], correct:1, note:"Most coupes sit around $300k — the final V8 flagship premium is real."}, art:"art/f8.jpg"},
 {id:"mc20", val:180, name:"Maserati MC20", years:"2021–present", set:"euro", rarity:"Epic",
  engine:"3.0L twin-turbo V6 (Nettuno)", hp:621, tq:538, zero:2.9, top:202,
  story:"Maserati's comeback supercar, with an F1-derived pre-chamber ignition system in a twin-turbo V6 it designed itself. Butterfly doors, carbon tub, 202 mph — Modena is back.",
  auction:{q:"Where do used MC20s trade today?", options:["$165–195k","$215–245k","$280k+"], correct:0, note:"Depreciation hit hard: clean coupes under $200k make it the exotic bargain of the moment."}, art:"art/mc20.jpg"},
 {id:"giulia", val:43, name:"Alfa Romeo Giulia Quadrifoglio", years:"2017–2024", set:"euro", rarity:"Rare",
  engine:"2.9L twin-turbo V6", hp:505, tq:443, zero:3.8, top:191,
  story:"A Ferrari-derived twin-turbo V6 in a family sedan — the engine is a California T's V8 with two cylinders lopped off. 191 mph, four doors, endless Italian drama.",
  auction:{q:"What do used Quadrifoglios cost today?", options:["$38–48k","$54–66k","$82k+"], correct:0, note:"Most trade in the low-to-mid $40ks — 505hp of Ferrari DNA at family-sedan money."}, art:"art/giulia.jpg"},
 {id:"dbs", val:200, name:"Aston Martin DBS Superleggera", years:"2019–2024", set:"euro", rarity:"Epic",
  engine:"5.2L twin-turbo V12", hp:715, tq:664, zero:3.2, top:211,
  story:"A twin-turbo V12 grand tourer with 715 hp and the best name in the business. The DBS is what happens when Aston Martin stops being polite.",
  auction:{q:"Where do DBS Superleggeras trade today?", options:["$180–220k","$240–280k","$330k+"], correct:0, note:"Most coupes sit under $220k — 211 mph of V12 theatre at half price."}, art:"art/dbs.jpg"},
 {id:"p997", val:168, name:"Porsche 911 Turbo S (997)", years:"2011–2013", set:"euro", rarity:"Epic",
  engine:"3.8L twin-turbo flat-6", hp:530, tq:516, zero:3.1, top:195,
  story:"PDK launch control made this the drag-strip bully of its day: 3.1 seconds to 60, repeatable all afternoon. The last Turbo with a handbrake and hydraulic steering feel.",
  auction:{q:"What do 997 Turbo S coupes bring today?", options:["$105–135k","$155–185k","$225k+"], correct:1, note:"Good cars have climbed into the $160–180k band — the modern-classic market found it."}, art:"art/p997.jpg"},
 {id:"s8", val:62, name:"Audi S8", years:"2020–present", set:"euro", rarity:"Rare",
  engine:"4.0L twin-turbo V8 + mild hybrid", hp:563, tq:590, zero:3.8, top:155,
  story:"A limousine that launches like a sports car: predictive suspension reads the road ahead, and the twin-turbo V8 does the rest. The boardroom express, perfected.",
  auction:{q:"What do used S8s bring today?", options:["$55–70k","$80–95k","$118k+"], correct:0, note:"Most trade in the $60ks — flagship Audis depreciate like it's their job."}, art:"art/s8.jpg"},
 {id:"jesko", val:3500, name:"Koenigsegg Jesko", years:"2021–present", set:"modern", rarity:"Legendary",
  engine:"5.0L twin-turbo V8", hp:1280, tq:738, zero:2.5, top:300,
  story:"Named for Christian von Koenigsegg's father, with a 9-speed gearbox that can jump any number of gears at once and 1,600 hp on E85. Sweden's moonshot, aimed at 300 mph.",
  auction:{q:"What do Jeskos change hands for?", options:["$2.5–3M","$3.2–3.8M","$4.6M+"], correct:1, note:"The few public moves sit in the mid-$3Ms — most trade privately, all trade dearly."}, art:"art/jesko.jpg"},
 {id:"venomf5", val:2600, name:"Hennessey Venom F5", years:"2021–present", set:"modern", rarity:"Legendary",
  engine:"6.6L twin-turbo V8 (Fury)", hp:1817, tq:1193, zero:2.5, top:311,
  story:"Texas-built, 1,817 hp, and named after the most violent tornado category. Hennessey's F5 exists for one reason: to be the fastest production car on Earth.",
  auction:{q:"What was the Venom F5's price when new?", options:["$1.6M","$2.1M","$2.9M"], correct:1, note:"It launched at $2.1M and sold out its 24-car coupe run. Roadsters followed at $3M."}, art:"art/venomf5.jpg"},
 {id:"wagoneer", val:62, name:"Jeep Grand Wagoneer (Hurricane)", years:"2022–present", set:"modern", rarity:"Common",
  engine:"3.0L twin-turbo I6 (Hurricane HO)", hp:510, tq:500, zero:5.9, top:118,
  story:"The V8 is dead at Jeep — long live the Hurricane: a twin-turbo straight six making 510 hp in a three-row luxury barge. Proof the twin-turbo era now includes the school run.",
  auction:{q:"What do used Grand Wagoneers bring today?", options:["$55–70k","$78–92k","$105k+"], correct:0, note:"Most trade in the $60ks — big sticker, bigger depreciation, serious hardware."}, art:"art/wagoneer.jpg"},
 {id:"ct6v", val:85, name:"Cadillac CT6-V Blackwing", years:"2019–2020", set:"deep", rarity:"Epic",
  engine:"4.2L twin-turbo V8 (Blackwing)", hp:550, tq:627, zero:3.8, top:149,
  story:"Cadillac hand-built a twin-turbo V8 for exactly one car, killed the car two years later, and never used the engine again. A 550-hp flagship sedan as a factory one-off.",
  auction:{q:"What do CT6-Vs bring today?", options:["$52–68k","$75–95k","$125k+"], correct:1, note:"Rarity holds them high — clean cars ask $80k+ for an engine Cadillac made for two model years."}, art:"art/ct6v.jpg"},
 {id:"sho", val:11, name:"Ford Taurus SHO (EcoBoost)", years:"2010–2019", set:"deep", rarity:"Rare",
  engine:"3.5L twin-turbo V6 (EcoBoost)", hp:365, tq:350, zero:5.2, top:133,
  story:"The sleeper sedan of the EcoBoost era: 365 twin-turbo horsepower in a car your accountant would approve of. Police departments bought the same hardware with a badge.",
  auction:{q:"What do clean SHOs cost today?", options:["$8–13k","$17–23k","$32k+"], correct:0, note:"Good cars sit around $10–12k — the cheapest twin-turbo sleeper in this entire garage."}, art:"art/sho.jpg"}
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
 {q:"Which car was the first production car ever sold with twin turbochargers?", options:["Porsche 959","Maserati Biturbo","Nissan 300ZX"], correct:1, why:"The 1981 Biturbo beat everyone to it — two tiny IHI turbos on a 2.0L V6. It is literally Day 1 of this club."},
 {q:"What does a wastegate actually do?", options:["Cools the intake air","Vents exhaust around the turbine to control boost","Adds fuel at high rpm"], correct:1, why:"It bleeds exhaust past the turbine once target boost is reached — the turbo's own pressure regulator."},
 {q:"Which of these makes the most horsepower?", options:["Ferrari F40","Porsche 959","Hennessey Venom F5"], correct:2, why:"The F5's twin-turbo 'Fury' V8 makes 1,817 hp. The F40 makes 471 and the 959 makes 444 — legends, but outgunned."},
 {q:"In turbo slang, what is a BOV?", options:["Boost output valve","Blow-off valve","Backpressure overflow vent"], correct:1, why:"The blow-off valve vents pressure when the throttle snaps shut — that 'psshh' between shifts."},
 {q:"The R35 GT-R's twin-turbo engine code is…", options:["RB26DETT","VR38DETT","VQ37VHR"], correct:1, why:"VR38DETT — hand-assembled by Takumi master craftsmen. The RB26 belongs to the R32–R34 generation."},
 {q:"Which car is famous for its sequential twin-turbo rotary engine?", options:["Toyota Supra Mk4","Mazda RX-7 FD","Nissan 300ZX"], correct:1, why:"The FD's 13B-REW staged two turbos on a rotary — one at low rpm, both up top. Nothing else sounds like it."},
 {q:"A turbocharger at full boost can spin faster than…", options:["20,000 rpm","60,000 rpm","150,000 rpm"], correct:2, why:"Modern turbos live beyond 150,000 rpm — some pass 250,000. Your engine redlines at 7,000. Different world."},
 {q:"What exactly is turbo lag?", options:["A slow wastegate","The delay while turbos spool up into boost","Heat soak in the intercooler"], correct:1, why:"The pause between flooring it and the boost arriving — the thing twin turbos and small turbos were invented to kill."},
 {q:"Which car did the Australian press nickname 'Godzilla'?", options:["Porsche 959","Nissan Skyline GT-R R32","Toyota Supra"], correct:1, why:"The R32 destroyed Bathurst so completely that Wheels magazine called it Godzilla — the monster from Japan."},
 {q:"Why do turbo cars have intercoolers?", options:["To quiet the exhaust","Compressed air gets hot — cooling it adds density and power","To cool the turbo oil"], correct:1, why:"Squeezing air heats it. Cool it back down and it carries more oxygen per lungful — more power, less knock."},
 {q:"Which supplier built the Ferrari F40's turbos?", options:["Garrett","BorgWarner","IHI"], correct:2, why:"IHI of Japan supplied the F40's pair — the same firm behind Subaru's turbo heritage."},
 {q:"How many turbochargers does a Bugatti Chiron have?", options:["Two","Three","Four"], correct:2, why:"Four — the famous rule-breaker. This club stays loyal to two, but respect where due."},
 {q:"The Callaway SledgeHammer's 1988 top-speed record was…", options:["198 mph","255 mph","301 mph"], correct:1, why:"254.76 mph at Ohio's TRC in 1988 — a twin-turbo Corvette, street legal, driven there and back."},
 {q:"Boost is often measured in 'bar'. One bar is roughly…", options:["1 psi","Normal atmospheric pressure","100 psi"], correct:1, why:"1 bar ≈ 14.5 psi ≈ the air pressure around you. A car running 1 bar of boost is breathing twice as hard as nature intended."},
 {q:"Which of these is a twin-turbo HYBRID?", options:["Ferrari SF90 Stradale","Ferrari F40","Nissan Skyline R34"], correct:0, why:"The SF90 pairs a twin-turbo V8 with three electric motors — the template for the next era of this club."},
 {q:"What does it mean when a turbo 'spools'?", options:["It is overheating","It spins up until it makes real boost","The wastegate opens"], correct:1, why:"Spool is the climb — exhaust energy spinning the turbine until pressure builds. This whole club is named after that climb."}
];
const FACTS = [
 "The word 'turbocharger' was shortened from 'turbosupercharger' — Alfred Büchi patented the idea in 1905, for ships and locomotives first.",
 "Aircraft got turbos before cars did: the tech proved itself keeping bombers breathing at 30,000 feet in WWII.",
 "The Oldsmobile Jetfire of 1962 was the first turbo production car — it drank a water-methanol mix called 'Turbo-Rocket Fluid'.",
 "Porsche's 917/30 Can-Am car made around 1,500 hp from a twin-turbo flat-12 in 1973. It was so dominant it killed its own series.",
 "F1's turbo era peaked with qualifying engines around 1,400 hp from just 1.5 liters — grenades with a steering wheel.",
 "The R34 GT-R's dash had a boost gauge and a multi-function display showing turbo pressure — a PlayStation screen before PlayStation culture.",
 "Two turbos can be smaller than one big one: they spool faster, which is the entire reason the twin setup won.",
 "Sequential turbos (Supra, RX-7) use a small turbo first, then bring a bigger one in — boost with no waiting.",
 "The McLaren P1's twin-turbo V8 is paired with an electric motor that fills the torque gap while the turbos spool. Lag, deleted by software.",
 "Diesel trucks run turbos at insane duty cycles — a modern semi's turbo can outlive the truck around it.",
 "The whistle you hear is the compressor wheel moving air faster than sound at its tips. Literally a tiny sonic boom factory.",
 "Group B rally cars ran anti-lag that kept turbos spooled by firing fuel into the exhaust — the pops and flames were a feature, not a fault."
];


var ratios = [];
CARS.forEach(function(c){
  var A0 = solveA0(c.zero, c.top);
  var R = newRacer(A0, c.top, 0);
  var t = 0, fr = 0;
  while (R.doneAbs < 0 && fr < 6000) { t += 0.05; fr++; stepRacer(R, t, 0.05); }
  var simTrap = R.spM["1/4"] || 0;
  var est = trapEst(c.zero);
  ratios.push(simTrap / est);
});
ratios.sort(function(a,b){return a-b;});
var mean = ratios.reduce(function(a,b){return a+b;},0)/ratios.length;
console.log("n", ratios.length, "min", ratios[0].toFixed(3), "median", ratios[24].toFixed(3), "max", ratios[47].toFixed(3), "mean", mean.toFixed(3));
console.log("new numerator:", Math.round(1580*mean));
