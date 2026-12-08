import io, sys
for path in ["index.html", "diag/drag-v4-block.txt"]:
    try:
        s = io.open(path, encoding="utf-8").read()
    except FileNotFoundError:
        print(path, "absent, skipped"); continue
    a = "var rivA0=solveA0(rival.zero,rival.top)*(2-rivalTuned)*(0.997+Math.random()*0.006);"
    b = "var rivA0=solveA0(rival.zero,rival.top)*(2-rivalTuned)*0.94*(0.99+Math.random()*0.02); // club driver: a human leaves ~6% on the table vs the car's best possible"
    n = s.count(a); assert n == 1, (path, "rivA0", n)
    s = s.replace(a, b)
    a2 = "R=newRacer(rivA0,rival.top, 0.10+Math.random()*0.25);"
    b2 = "R=newRacer(rivA0,rival.top, 0.25+Math.random()*0.30); // human reaction, not a robot's"
    n2 = s.count(a2); assert n2 == 1, (path, "reaction", n2)
    s = s.replace(a2, b2)
    io.open(path, "w", encoding="utf-8").write(s)
    print(path, "patched")
# SW bump
sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v21") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v21", "spoolclub-v22"))
print("sw v22")
