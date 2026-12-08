import io
def rep(s, old, new, path):
    n = s.count(old); assert n == 1, (path, old[:50], n)
    return s.replace(old, new)
for path in ["index.html", "diag/drag-v4-block.txt"]:
    s = io.open(path, encoding="utf-8").read()
    s = rep(s, "var nosUsed=false;", "var nosUsed=false; var nosNote=\"\";", path)
    s = rep(s, 'P.boostF=1.35; P.boostTill=simT+0.9; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 clean burn! It surges."; }',
               'P.boostF=1.35; P.boostTill=simT+0.9; nosNote="Nitrous: clean burn"; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 clean burn! It surges."; }', path)
    s = rep(s, 'P.boostF=1.15; P.boostTill=simT+0.7; P.dragF=0.85; P.dragTill=simT+1.1; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 rough burn: it coughs after the hit."; }',
               'P.boostF=1.15; P.boostTill=simT+0.7; P.dragF=0.85; P.dragTill=simT+1.1; nosNote="Nitrous: rough burn"; if(m) m.innerHTML="\\u{1F525} NITROUS \\u2014 rough burn: it coughs after the hit."; }', path)
    s = rep(s, "gear=0; reactMs=-1; nosUsed=false; needle=30;",
               "gear=0; reactMs=-1; nosUsed=false; nosNote=\"\"; needle=30;", path)
    s = rep(s, 'msg+="<br><span style=\'font-size:13px;color:var(--mut)\'>"+launchNote+" \\u00b7 Reaction "',
               'msg+="<br><span style=\'font-size:13px;color:var(--mut)\'>"+launchNote+(nosNote?" \\u00b7 \\u{1F525} "+nosNote:"")+" \\u00b7 Reaction "', path)
    io.open(path, "w", encoding="utf-8").write(s)
    print(path, "patched")
sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v24") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v24", "spoolclub-v25"))
print("sw v25")
