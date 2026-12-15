const fs=require('fs');let fail=0;const ok=(c,m)=>{console.log((c?'PASS':'FAIL')+' '+m);if(!c)fail++};
const js=fs.readFileSync('racefs.js','utf8'),html=fs.readFileSync('index.html','utf8'),sw=fs.readFileSync('sw.js','utf8');
ok(html.includes('<script src="racefs.js"></script>'),'index wires racefs');
ok(/spoolclub-v1\d\d/.test(sw)&&sw.includes('racefs.js'),'SW v130 + racefs shell/fresh');
// root cause of the laptop bug: inline width:100% beat stylesheet widths
ok(/body\.race-fs #drag-btn\{[^}]*width:100%!important/.test(js),'SHIFT width !important beats inline 100%');
ok(/body\.race-fs #nos-btn\{[^}]*width:100%!important/.test(js),'NITROUS width !important beats inline 100%');
ok(!/position:fixed!important;(right|left):16px/.test(js),'no fixed full-width button overlays remain');
// grid deck: nothing overlaps controls
ok(js.includes("'exit exit exit' 'scene scene scene'"),'grid deck exit+scene rows (v143)');
ok(js.includes("'nos dash shift'")&&js.includes("'nos rpm shift'")&&js.includes("'nos ctrl shift'"),'NITROUS left / dash+RPM+meter center / SHIFT right');
ok(/body\.race-fs #drag-msg\{[^}]*grid-area:msg[^}]*overflow:auto/.test(js),'message/timeslip own scroll row, never overlays controls');
ok(js.includes('body.race-done #drag-msg{max-height:40dvh'),'timeslip expands, controls stay below');
ok(js.includes('body.race-done #nos-btn{display:none!important}'),'NITROUS hidden after finish');
ok(js.includes('race-done')&&js.includes('TIMESLIP'),'race-done state from timeslip');
// keyboard dedupe vs index.html handler
ok(html.includes('keyboard drag controls'),'index handler exists (dedupe target)');
ok(/addEventListener\("keydown",function\(e\)\{[\s\S]*stopImmediatePropagation\(\)[\s\S]*\},true\)/.test(js),'capture-phase key ownership in fullscreen');
ok(js.includes('if(!isFs())return; // outside fullscreen'),'outside fullscreen index handler stays sole owner');
ok(js.includes('e.repeat'),'held SPACE does not machine-gun shifts');
ok(js.includes('t.blur()'),'focused button cannot re-click on SPACE keyup');
// hints + exit + breakpoints
ok(js.includes('fs-hint')&&js.includes('<b>SPACE</b>')&&js.includes('<b>N</b> nitrous')&&js.includes('<b>ESC</b>'),'keyboard hint bar');
ok(/@media \(orientation:portrait\)/.test(js)&&js.includes("'nos shift'"),'portrait deck stacks, buttons share row');
ok(/max-height:560px/.test(js),'short-landscape compact deck');
ok(js.includes('env(safe-area-inset-right)'),'exit button safe-area, not clipped');
ok(js.includes('requestFullscreen')&&js.includes('kiosk'),'kiosk auto-fullscreen');
ok(js.includes('getGamepads')&&js.includes('gamepadconnected'),'gamepad/wheel polling');
ok(!/localStorage\.setItem|coins\.|save\(/.test(js),'no save/balance/leaderboard writes');
ok(/version:1\d\d/.test(js),'version current');
new Function(js);ok(true,'syntax parses');
console.log(fail?'FAILURES '+fail:'ALL PASS');process.exit(fail?1:0);
