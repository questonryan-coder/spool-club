// v129 music/attract-sound diag: mocked WebAudio + DOM, behavior tests.
const fs=require('fs'),vm=require('vm');
let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const src=fs.readFileSync('music.js','utf8');
const html=fs.readFileSync('index.html','utf8'),att=fs.readFileSync('attract.js','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(/spoolclub-v1[0-9][0-9]/.test(sw)&&sw.includes("'./music.js'"),'SW v129 caches music.js');
ok(html.includes('<script src="music.js"></script>'),'index loads music.js');
ok((html.match(/__spoolMusic\.duck/g)||[]).length===3,'duck hooks: engine/shift/nitrous');
ok(att.includes('__spoolMusic.attractCue'),'attract exhibition cue hook');
ok(!/spoolclub_(coins|garage|drag|save)/.test(src),'music writes no save/balance keys');
ok(src.includes('spoolclub_music_muted'),'music mute persisted key');

function harness(store){
  const oscs=[],gains=[],listeners={};
  class Param{constructor(v){this.value=v||0;this.calls=[];}
    setValueAtTime(v,t){this.value=v;this.calls.push(['set',v,t]);}
    exponentialRampToValueAtTime(v,t){this.calls.push(['exp',v,t]);}
    setTargetAtTime(v,t,tc){this.value=v;this.calls.push(['target',v,t,tc]);}
    cancelScheduledValues(t){this.calls.push(['cancel',t]);}}
  class AC{constructor(){this.currentTime=10;this.sampleRate=44100;this.state='suspended';this.destination={};}
    resume(){this.state='running';return Promise.resolve();}
    suspend(){this.state='suspended';return Promise.resolve();}
    createGain(){const g={gain:new Param(1),connect(){}};gains.push(g);return g;}
    createOscillator(){const o={type:'',frequency:new Param(440),detune:new Param(0),
      connect(){},start(t){this.started=t;},stop(){}};oscs.push(o);return o;}
    createBiquadFilter(){return{type:'',frequency:new Param(1000),Q:new Param(1),connect(){}};}
    createDynamicsCompressor(){return{threshold:new Param(0),ratio:new Param(1),
      attack:new Param(0),release:new Param(0),connect(){}};}
    createBuffer(c,len){return{getChannelData:()=>new Float32Array(len)};}
    createBufferSource(){const s={buffer:null,loop:false,connect(){},start(t){this.started=t;},stop(){}};oscs.push(s);return s;}}
  const muteBtn={id:'mute-btn',style:{},parentNode:{insertBefore(){}},addEventListener(){},setAttribute(){}};
  const sandbox={
    console,setInterval:()=>1,clearInterval:()=>{},setTimeout:(f)=>0,
    localStorage:{getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=v;}},
    document:{readyState:'complete',hidden:false,
      getElementById:id=>id==='mute-btn'?muteBtn:null,
      createElement:()=>({style:{},addEventListener(){},setAttribute(){}}),
      addEventListener(){}},
    URLSearchParams,performance:{now:()=>0}
  };
  sandbox.window=sandbox; sandbox.window.AudioContext=AC;
  sandbox.window.addEventListener=(ev,fn)=>{listeners[ev]=fn;};
  sandbox.addEventListener=sandbox.window.addEventListener;
  vm.createContext(sandbox); vm.runInContext(src,sandbox);
  return {sandbox,oscs,gains,listeners,store};
}

// 1. silent before interaction; attract cue refused pre-unlock
let h=harness({});
ok(h.sandbox.__spoolMusic.state().unlocked===false,'locked before interaction (autoplay policy)');
ok(h.sandbox.__spoolMusic.attractCue({scale:1,etA:9,etB:10})===false,'attract silent until unlock');
ok(h.oscs.length===0,'no oscillators before unlock');

// 2. first tap unlocks + music schedules voices
h.listeners['pointerdown']();
let st=h.sandbox.__spoolMusic.state();
ok(st.unlocked&&st.playing,'music plays after first interaction');
ok(h.oscs.length>=5,'loop voices scheduled ('+h.oscs.length+')');
ok(st.musicVol>st.duckVol&&st.musicVol<=0.2,'music volume balanced under engine');

// 3. duck dips music gain
const before=h.gains.map(g=>g.gain.calls.length).join(',');
h.sandbox.__spoolMusic.duck(900);
ok(h.gains.some(g=>g.gain.calls.some(c=>c[0]==='target'&&Math.abs(c[1]-st.duckVol)<1e-9)),'duck dips to duck volume');

// 4. attract cue after unlock schedules tree/launch/nitrous/finish
const n0=h.oscs.length;
ok(h.sandbox.__spoolMusic.attractCue({scale:2,etA:8,etB:9})===true,'attract cue fires after unlock');
ok(h.oscs.length-n0>=8,'attract cues scheduled ('+(h.oscs.length-n0)+' voices)');

// 5. persisted music mute: fresh load with mute on stays silent
h=harness({spoolclub_music_muted:'true'});
h.listeners['pointerdown']();
ok(h.sandbox.__spoolMusic.state().playing===false,'persisted music mute honored');

// 6. global sound mute silences music too
h=harness({spoolclub_muted:'true'});
h.listeners['keydown']();
ok(h.sandbox.__spoolMusic.state().playing===false,'global mute silences music');

console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
