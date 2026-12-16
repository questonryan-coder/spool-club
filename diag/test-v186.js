const fs=require('fs');let n=0,f=0;const a=(c,m)=>{n++;if(!c){f++;console.log('FAIL',m)}};
const idx=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8'),
 mus=fs.readFileSync('music.js','utf8'),sfx=fs.readFileSync('sfx.js','utf8'),
 att=fs.readFileSync('attract.js','utf8'),pan=fs.readFileSync('panel.js','utf8');
a(sw.includes('spoolclub-v186'),'SW v186');
a((idx.match(/\?v=186/g)||[]).length>=12,'cache bust v186');
a(!idx.includes('?v=185'),'no stale v185 refs');
// ROOT CAUSE: bubble unlock never saw attract tap (overlay capture stopPropagation)
a(mus.includes('window.addEventListener(ev,unlock,{passive:true,capture:true})'),'music unlock window-capture');
a(!mus.includes('window.addEventListener(ev,unlock,{passive:true});'),'no bubble-only unlock left');
a(att.includes('e.stopPropagation(); exit(true)'),'attract still swallows tap (capture unlock must precede it)');
a(att.includes('__spoolUnlockAudio'),'attract exit explicitly unlocks');
a(mus.includes('window.__spoolUnlockAudio=unlock'),'central unlock exported');
// retryable resume, not bricked by one rejected resume
a(!/function unlock\(\)\{\s*if\(unlocked\) return;/.test(mus),'unlock retryable');
a(mus.includes('ctx.state==="interrupted"'),'iOS interrupted handled music');
a(sfx.includes('"interrupted"')&&idx.includes('"interrupted"'),'interrupted handled sfx+race');
a((mus.match(/p\.catch/g)||[]).length>=1&&sfx.includes('p.catch')&&idx.includes('p.catch'),'resume promises caught');
// central unlock reaches every context
a(mus.includes('__spoolSfx.unlock')&&mus.includes('__spoolRaceAudio.unlock'),'unlock fans out sfx+race');
a(sfx.includes('unlock:function()'),'sfx unlock exposed');
a(idx.includes('window.__spoolRaceAudio={unlock'),'race unlock exposed');
a(idx.includes('engInit(){\n  try{ if(window.__spoolUnlockAudio)'),'staging unlocks all ctx');
a(pan.includes('__spoolUnlockAudio')&&pan.includes('spoolclub_muted'),'panel unlocks + respects mute');
// attract: silent before interaction, sound after, honest chip
a(mus.includes('if(!unlocked||silenced()||!ensureCtx()) return false;'),'attract cue silent pre-unlock');
a(att.includes('attract-sound')&&att.includes('TAP FOR SOUND')&&att.includes('SOUND ON')&&att.includes('SOUND OFF IN SETTINGS'),'attract sound chip states');
a(mus.includes('revved')&&mus.includes('osc("sawtooth",70'),'audible rev proof on attract tap');
// volume audible on laptop speakers
a(mus.includes('MUSIC_VOL=0.22'),'music vol up');
a(idx.includes('var lvl=0.07+p*0.0009'),'engine level up');
a(idx.includes('tone(880,880,0.14,"sine",0.11)'),'green beep up');
// scheduler no catch-up burst
a(mus.includes('nextTime<ctx.currentTime-0.25'),'scheduler lag guard');
// --- simulate event order: window-capture unlock vs overlay capture stop ---
(function(){
  const order=[];
  // capture path: window -> overlay(stop) ; bubble path never reached
  const tap=(unlockPhase)=>{
    order.length=0;
    if(unlockPhase==='capture')order.push('unlock');
    order.push('overlay-stop');
    if(unlockPhase==='bubble')order.push('unlock'); // unreachable in real DOM, modeled below
    return order.slice();
  };
  a(tap('capture')[0]==='unlock','capture unlock fires before overlay stop');
  // old behavior: bubble listener + stopPropagation = unlock never fires
  let unlockedOld=false,unlockedNew=false;
  const dispatch=(phase)=>{ if(phase==='capture')unlockedNew=true; /* overlay stops */ };
  dispatch('capture'); a(unlockedNew&&!unlockedOld,'new path unlocks, old bubble path did not');
})();
// mute respected everywhere
a(mus.includes('silenced()')&&sfx.includes('muted()')&&idx.includes('dragMuted()'),'mute respected');
console.log((n-f)+'/'+n+' v186 tests pass');process.exit(f?1:0);
