import io

P = "index.html"
src = io.open(P, encoding="utf-8").read()
lines = src.split("\n")

def find_line(substr, count=1):
    hits = [i for i, ln in enumerate(lines) if substr in ln]
    assert len(hits) == count, f"anchor {substr!r}: found {len(hits)}, expected {count}"
    return hits[0]

# Sky strip: 56px -> 78px tall (only on the sky line)
i = find_line('id="sky"')
assert "height:56px" in lines[i]
lines[i] = lines[i].replace("height:56px", "height:78px", 1)

# Flyby img: fit by height so the whole car shows inside the strip
old = "top:5px;left:-46%;width:44%;max-width:210px"
new = "top:6px;left:-30%;height:66px;width:auto"
assert old in lines[i], "img style anchor missing"
lines[i] = lines[i].replace(old, new, 1)

# maybeStarman start offset matches the new start position
j = find_line('img.style.left="-46%"')
lines[j] = lines[j].replace('img.style.left="-46%"', 'img.style.left="-30%"', 1)

out = "\n".join(lines)
io.open(P, "w", encoding="utf-8").write(out)
print("starman geometry fix applied")

sw = io.open("sw.js", encoding="utf-8").read()
assert sw.count("spoolclub-v31") == 1
io.open("sw.js", "w", encoding="utf-8").write(sw.replace("spoolclub-v31", "spoolclub-v32"))
print("sw.js bumped to v32")
