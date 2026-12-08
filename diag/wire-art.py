import io
ids = ["callaway","r32","r33","z32","gto3000","p993","p996","f488","amggt","rs6","m4","bentley","turbos992","fordgt","zr1","nissanz","raptor","m5g90","p1","cosmo","stagea","legacyb4","alpina","vector","soarer","f8","mc20","giulia","dbs","p997","s8","jesko","venomf5","wagoneer","ct6v","sho"]
s = io.open("cars.js", encoding="utf-8").read()
for cid in ids:
    assert f'art/{cid}.jpg' not in s, cid + " already wired"
    anchor = f'id:"{cid}"'
    i = s.index(anchor)
    try:
        j = s.index("}},", i)
    except ValueError:
        j = s.index("}}\n];", i)
    # insert after the FIRST } of the }}, pair (auction close), before the car-object close
    s = s[:j+1] + f', art:"art/{cid}.jpg"' + s[j+1:]
    print("wired", cid)
io.open("cars.js", "w", encoding="utf-8").write(s)
print("done")
