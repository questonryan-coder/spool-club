// Share fallback tests: simulate insecure HTTP (owner's phone on spoolclubcars.com)
const fs=require('fs'); const html=fs.readFileSync('index.html','utf8');
let pass=0,fail=0; const check=(n,c)=>{console.log((c?'PASS':'FAIL')+' '+n); c?pass++:fail++;};
check('helper present', html.includes('function shareText(txt,title,btn)'));
check('no silent share catch remains', !html.includes('navigator.share({title:"Spool Club timeslip"') );
check('timeslip uses shareText', html.includes('shareText(window.__lastSlip||"","Spool Club timeslip",ssb)'));
check('garage uses shareText + canonical domain', html.includes('shareText(txt+" "+url,"Spool Club",shb)') && html.includes('var url="https://spoolclubcars.com"'));
check('ghost copy uses fallback', html.includes('copyFallback(inp.value,gc2'));
check('SW bumped v104', fs.readFileSync('sw.js','utf8').includes('spoolclub-v104'));
// Extract helper and run it in insecure context
const start=html.indexOf(' function copyFallback'); const end=html.indexOf(' window.__shareText');
const code=html.slice(start,end);
function runScenario(name,{secure,share,clipboard,execResult}){
  const state={prompted:null,copied:null}; let prompted=null, copied=null;
  const btn={textContent:'Share'};
  const window={isSecureContext:secure,prompt:(m,t)=>{state.prompted=t;}};
  const navigator={}; if(share)navigator.share=share; if(clipboard)navigator.clipboard=clipboard;
  const document={createElement:()=>({style:{},setAttribute(){},focus(){},select(){},setSelectionRange(){},value:''}),
    body:{appendChild(){},removeChild(){}},execCommand:(c)=>{state.copied=c;return execResult;}};
  const fn=new Function('window','navigator','document',code+'; return shareText;');
  fn(window,navigator,document)('ET 7.42s test','Spool Club timeslip',btn);
  return {btn,get prompted(){return state.prompted},get copied(){return state.copied}};
}
let r=runScenario('insecure exec ok',{secure:false,execResult:true});
check('HTTP: execCommand copy + feedback', r.copied==='copy' && r.btn.textContent.includes('Copied'));
r=runScenario('insecure exec fail',{secure:false,execResult:false});
check('HTTP exec fail: prompt shown, not silent', r.prompted==='ET 7.42s test' && r.btn.textContent.includes('Copy'));
(async()=>{
  let shared=null;
  r=runScenario('secure share',{secure:true,share:(o)=>{shared=o;return Promise.resolve();},execResult:true});
  check('HTTPS: native share sheet used', shared && shared.text==='ET 7.42s test');
  r=runScenario('secure share rejects non-abort',{secure:true,share:()=>Promise.reject(new Error('x')),execResult:true});
  await new Promise(res=>setTimeout(res,10));
  check('share error falls back to copy', r.copied==='copy');
  console.log(`\n${pass} pass, ${fail} fail`); process.exit(fail?1:0);
})();
