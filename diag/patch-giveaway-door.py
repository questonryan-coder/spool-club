import io
def rep(s, old, new, path, n=1):
    c = s.count(old); assert c == n, (path, old[:60], c)
    return s.replace(old, new)

s = io.open("index.html", encoding="utf-8").read()
s = rep(s, '<div class="card" id="drop-card"></div>',
 '<div class="card" id="drop-card"></div>\n  <div id="giveaway-door"></div>', "door-div")
door = r"""
 // ===== Giveaway door (dark until launch: set GURL on Dec 15; window di 8-15 = Dec 15-22) =====
 (function(){
  var gd=document.getElementById("giveaway-door"); if(!gd) return;
  var GURL="";
  if(!GURL||di<8||di>15) return;
  gd.innerHTML='<div class="card" style="margin-top:14px;padding:16px;text-align:center;border:1px solid var(--gold)"><div style="font-size:17px;font-weight:800">\u{1F381} SHIRT GIVEAWAY \u2014 LIVE</div><p style="color:var(--mut);font-size:14px;margin:8px 0 12px">Win any Spool Club tee \u2014 your pick. Free entry, no purchase necessary. Entries close Dec 22.</p><a href="'+GURL+'" target="_blank" rel="noopener" style="display:block;background:linear-gradient(180deg,#f5c542,#c9930a);color:#111;font-weight:800;padding:13px;border-radius:12px;text-decoration:none;font-size:15.5px">ENTER THE GIVEAWAY</a></div>';
 })();
"""
s = rep(s, " // ===== Retention: first-visit welcome, tomorrow teaser, streak-at-risk =====",
 door + "\n // ===== Retention: first-visit welcome, tomorrow teaser, streak-at-risk =====", "door-logic")
io.open("index.html", "w", encoding="utf-8").write(s)
print("giveaway door added (dark)")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v29") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v29", "spoolclub-v30"))
print("sw v30")
