#!/usr/bin/env python3
"""v9813 BLENDER MODEL BUILD — original low-poly model lofted from a
car's own Spool art profiles (diag/model-data/<id>.json, extracted from
the game's sprites by diag/model-prep.py). No external model is loaded,
traced, or referenced: the mesh is generated from the extracted profile
stations + wheel geometry + the car's sampled body color.
Run: blender -b -noaudio --python diag/model-build.py -- <id> [id...]
Modes via env: SPOOL_ROLL=1 renders the barrel-roll sequence (roadster2).
Outputs: art/3d/<id>.glb, art/3d/renders/<id>-side.png / -f34.png,
art/attract/roll3d/roll3d-NN.png (roll mode).
"""
import json, math, os, sys

import bpy
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROLL = os.environ.get("SPOOL_ROLL") == "1"

WING = {"roadster2": 1.0, "zr1": 0.8, "zr1xv4e": 0.9, "venomf5": 0.7, "jesko": 0.7,
        "r33": 0.75, "hazardcrx": 1.15}
GOLD_GLASS = {"roadster2"}

# PER-CAR SHAPE PROFILES (owner Dec 17, 2026 16:08 MST): a shared loft
# recolored per car FAILS the quality bar — each car's geometry must be
# distinctly its own, sculpted from its art. width = half-width factors
# at u control points [tail .0, rearWheel .22, cabin .5, frontWheel .78,
# nose 1.0]; exp = superellipse section exponent (2.0 round fastback,
# 3.4 slab-sided); canopy = canopy width factor + greenhouse style.
SHAPE = {
    "zr1":       dict(exp=2.7, width=[0.97, 1.00, 0.90, 0.86, 0.62], canopy=0.60, style="buttress"),
    "zr1xv4e":   dict(exp=2.7, width=[0.98, 1.00, 0.92, 0.88, 0.60], canopy=0.58, style="buttress"),
    "rx7":       dict(exp=2.0, width=[0.92, 1.00, 0.97, 0.95, 0.78], canopy=0.78, style="fastback"),
    "r33":       dict(exp=3.4, width=[0.97, 1.00, 1.00, 0.98, 0.88], canopy=0.80, style="upright"),
    "hazardcrx": dict(exp=3.0, width=[0.99, 1.00, 0.95, 0.92, 0.80], canopy=0.84, style="hatch"),
    "roadster2": dict(exp=2.5, width=[0.96, 1.00, 0.90, 0.88, 0.66], canopy=0.86, style="band"),
}
SHAPE_DEFAULT = dict(exp=2.4, width=[0.95, 1.00, 0.97, 0.95, 0.85], canopy=0.80, style="fastback")
WIDTH_U = [0.0, 0.22, 0.5, 0.78, 1.0]
# body colors the art-sampler gets wrong (it grabs livery/canopy hues):
COLOR_OVERRIDE = {"roadster2": (0.93, 0.93, 0.95), "hazardcrx": (0.21, 0.21, 0.23), "r33": (0.16, 0.07, 0.30)}

def width_at(shape, u):
    w = shape["width"]
    for i in range(len(WIDTH_U) - 1):
        if u <= WIDTH_U[i + 1]:
            f = (u - WIDTH_U[i]) / (WIDTH_U[i + 1] - WIDTH_U[i])
            return w[i] * (1 - f) + w[i + 1] * f
    return w[-1]

def mat(name, rgb, metallic=0.0, rough=0.5, emit=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = rough
    if emit:
        bsdf.inputs["Emission Color"].default_value = (*emit, 1.0)
        bsdf.inputs["Emission Strength"].default_value = 2.2
    return m

def section_points(st, hw, inset=1.0, top=None, bot=None, exp=2.4):
    top = st["top"] if top is None else top
    bot = st["bot"] if bot is None else bot
    zc = (top + bot) / 2.0
    pts = []
    M = 14
    ypow = 2.0 / exp
    zpow = max(0.72, min(0.97, 0.75 + 0.06 * (exp - 2.0)))
    for j in range(M):
        ph = j / M * 2 * math.pi
        c, s = math.cos(ph), math.sin(ph)
        y = hw * inset * math.copysign(abs(c) ** ypow, c)
        if s >= 0:
            z = zc + (top - zc) * (s ** zpow)
        else:
            z = zc - (zc - bot) * (abs(s) ** zpow)
        pts.append((st["x"], y, z))
    return pts

def loft(name, stations, hw_of, material, inset=1.0, top_of=None, bot_of=None, exp=2.4):
    M = 14
    verts, faces = [], []
    rings = []
    for st in stations:
        top = top_of(st) if top_of else None
        bot = bot_of(st) if bot_of else None
        ring = section_points(st, hw_of(st), inset, top, bot, exp)
        rings.append(len(verts))
        verts.extend(ring)
    for i in range(len(stations) - 1):
        a, b = rings[i], rings[i + 1]
        for j in range(M):
            faces.append((a + j, b + j, b + (j + 1) % M, a + (j + 1) % M))
    # end caps: fans to station centers
    for end, flip in ((rings[0], False), (rings[-1], True)):
        st = stations[0] if not flip else stations[-1]
        ci = len(verts)
        verts.append((st["x"], 0.0, (st["top"] + st["bot"]) / 2.0))
        for j in range(M):
            faces.append((ci, end + (j + 1) % M, end + j) if flip else (ci, end + j, end + (j + 1) % M))
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    for p in me.polygons:
        p.use_smooth = True
    if material:
        me.materials.append(material)
    return ob

def smooth(vals, win=5):
    out = []
    n = len(vals)
    for i in range(n):
        seg = [vals[j] for j in range(max(0, i - win // 2), min(n, i + win // 2 + 1)) if vals[j] is not None]
        out.append(sum(seg) / len(seg) if seg else vals[i])
    return out

def build_car(cid):
    data = json.load(open(os.path.join(ROOT, "diag", "model-data", cid + ".json")))
    L = data["L"]
    sts = data["stations"]
    # smooth the extracted profiles: raw alpha columns are noisy and read
    # as lumps under smooth shading
    tops = smooth([s["top"] for s in sts]); bots = smooth([s["bot"] for s in sts])
    for i, s in enumerate(sts):
        s["top"] = tops[i]; s["bot"] = min(bots[i], tops[i] - 0.05)
    # wheel arches: raise the profile bottom around each wheel so the tire
    # sits in an opening instead of being sliced by the body side
    for w in data["wheels"]:
        R = w["r"] * 1.18
        for s in sts:
            dx = s["x"] - w["x"]
            if abs(dx) < R:
                arch = w["z"] + math.sqrt(max(0.0, R * R - dx * dx))
                s["bot"] = max(s["bot"], min(arch, s["top"] - 0.04))
    bots = smooth([s["bot"] for s in sts], win=3)
    for i, s in enumerate(sts):
        s["bot"] = min(bots[i], s["top"] - 0.04)
    shape = SHAPE.get(cid, SHAPE_DEFAULT)
    body_rgb = COLOR_OVERRIDE.get(cid, data["color"])
    body_m = mat(cid + "-body", body_rgb, metallic=0.35, rough=0.38)
    glass_rgb = (0.30, 0.22, 0.04) if cid in GOLD_GLASS else (0.015, 0.025, 0.045)
    glass_m = mat(cid + "-glass", glass_rgb, metallic=0.9, rough=0.12)
    tire_m = mat(cid + "-tire", (0.008, 0.008, 0.01), metallic=0.0, rough=0.92)
    rim_rgb = (0.42, 0.44, 0.48) if cid == "r33" else (0.10, 0.10, 0.11)
    rim_m = mat(cid + "-rim", rim_rgb, metallic=0.85, rough=0.45)
    dark_m = mat(cid + "-dark", (0.01, 0.01, 0.012), metallic=0.3, rough=0.6)

    def hw_of(st):
        u = max(0.0, min(1.0, (st["x"] / L) + 0.5))
        return L * 0.203 * width_at(shape, u)
    body = loft(cid + "-body", sts, hw_of, body_m, exp=shape["exp"])
    # glasshouse: longest contiguous run of upper glass stations
    def is_glass(st):
        return st["glass"] is not None and st["glass"] > st["bot"] + 0.42 * (st["top"] - st["bot"])
    runs, cur = [], []
    for i, st in enumerate(sts):
        u = (st["x"] / L) + 0.5
        if is_glass(st) and 0.15 < u < 0.80: cur.append(i)
        else:
            if cur: runs.append(cur); cur = []
    if cur: runs.append(cur)
    runs = [r for r in runs if len(r) >= 4]
    if runs:
        r = max(runs, key=len)
        style = shape["style"]
        ext_rear = {"fastback": 2, "hatch": 1}.get(style, 0)
        lo = max(0, r[0] - 1 - ext_rear); hi = min(len(sts) - 1, r[-1] + 1)
        # canopy stations are copies carrying their own top/bot: the
        # greenhouse STYLE sculpts them — fastback ramps down long toward
        # the tail, hatch stays high then chops, band sits lower
        gst = []
        for idx in range(lo, hi + 1):
            st = dict(sts[idx])
            belt = st["bot"] + 0.50 * (st["top"] - st["bot"])
            if is_glass(sts[idx]):
                ctop = st["top"] + 0.015
            elif idx < r[0]:  # rear extension (slope/chop toward the tail)
                k = r[0] - idx
                frac = 1.0 - k / float(ext_rear + 2)
                ctop = st["top"] - (1.0 - frac) * (st["top"] - belt) * 0.85
            else:  # front taper station
                ctop = st["bot"] + 0.52 * (st["top"] - st["bot"])
            if style == "band":
                ctop = belt + (ctop - belt) * 0.90
            st["top"] = ctop; st["bot"] = belt
            gst.append(st)
        cexp = shape["exp"] + (0.7 if style in ("upright", "hatch") else 0.0)
        loft(cid + "-glass", gst, hw_of, glass_m, inset=shape["canopy"], exp=cexp)
        if style == "buttress":
            # flying buttresses: thin fins from the canopy's rear corners
            # sweeping down to the rear deck (the C8's signature)
            gx = gst[0]["x"]
            deck = min(sts, key=lambda s: abs(s["x"] - (gx - L * 0.10)))["top"]
            for side in (-1, 1):
                bpy.ops.mesh.primitive_cube_add(size=1, location=(gx - L * 0.065, side * L * 0.055, deck + 0.045))
                fin = bpy.context.active_object; fin.name = cid + "-fin"
                fin.scale = (L * 0.13, 0.014, 0.046)
                fin.rotation_euler = (0, math.radians(-16), 0)
                fin.data.materials.append(body_m)
    # wheels
    for wi, w in enumerate(data["wheels"]):
        hw = L * 0.203
        width = w["r"] * 0.78
        for side in (-1, 1):
            y = side * (hw * 0.94 - width / 2)
            bpy.ops.mesh.primitive_cylinder_add(vertices=18, radius=w["r"], depth=width,
                                                location=(w["x"], y, w["z"]))
            t = bpy.context.active_object; t.name = "%s-tire-%d%c" % (cid, wi, "LR"[side > 0])
            t.rotation_euler = (math.radians(90), 0, 0)
            t.data.materials.append(tire_m)
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=w["r"] * 0.52, depth=width * 0.62,
                                                location=(w["x"], y + side * width * 0.30, w["z"]))
            rm = bpy.context.active_object; rm.name = "%s-rim-%d%c" % (cid, wi, "LR"[side > 0])
            rm.rotation_euler = (math.radians(90), 0, 0)
            rm.data.materials.append(rim_m)
    # rear wing (spec'd heroes)
    if cid in WING:
        k = WING[cid]
        deck0 = min(sts, key=lambda s: abs(s["x"] + L * 0.40))["top"]
        wz = deck0 + 0.085 * k + 0.02
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-L * 0.435, 0, wz))
        wob = bpy.context.active_object; wob.name = cid + "-wing"
        wob.scale = (0.17 * k, L * 0.185, 0.016)
        wob.rotation_euler = (0, math.radians(-6), 0)
        wob.data.materials.append(dark_m)
        # struts span from the deck (body top at the wing x) up to the wing
        deck = min(sts, key=lambda s: abs(s["x"] + L * 0.42))["top"]
        for side in (-1, 1):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(-L * 0.435, side * L * 0.175, wz))
            ep = bpy.context.active_object; ep.name = cid + "-wingep"
            ep.scale = (0.20 * k, 0.008, 0.055)
            ep.data.materials.append(dark_m)
            sh = max(0.02, wz - deck)
            bpy.ops.mesh.primitive_cube_add(size=1, location=(-L * 0.42, side * L * 0.10, deck + sh / 2))
            su = bpy.context.active_object; su.name = cid + "-wingstrut"
            su.scale = (0.03, 0.014, sh / 2)
            su.data.materials.append(dark_m)
    if cid in ("zr1", "zr1xv4e"):
        # the C8's signature: big dark side intakes behind the doors,
        # angled slabs sitting proud of the rear haunches
        rw = min(data["wheels"], key=lambda w: w["x"])  # rear wheel = smallest x
        ix = rw["x"] + rw["r"] * 1.55
        ihw = hw_of(min(sts, key=lambda s: abs(s["x"] - ix)))
        for side in (-1, 1):
            bpy.ops.mesh.primitive_cube_add(size=1, location=(ix, side * ihw * 0.99, rw["z"] + rw["r"] * 0.55))
            sc2 = bpy.context.active_object; sc2.name = cid + "-intake"
            sc2.scale = (0.30, 0.018, 0.26)
            sc2.rotation_euler = (0, 0, side * math.radians(-14))
            sc2.data.materials.append(dark_m)
    if cid == "hazardcrx":
        # exposed front engine: four upright exhaust stacks + the turbo —
        # the Hazard car's unmistakable silhouette, straight from its art
        steel_m = mat(cid + "-steel", (0.45, 0.46, 0.50), metallic=0.95, rough=0.30)
        fw = max(data["wheels"], key=lambda w: w["x"])  # front wheel = largest x
        deck_top = min(sts, key=lambda s: abs(s["x"] - (fw["x"] - L * 0.06)))["top"]
        for i, dy in enumerate((-0.16, -0.055, 0.055, 0.16)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.042, depth=0.34,
                                                location=(fw["x"] - L * 0.055 - i * 0.012, dy * L * 0.42, deck_top + 0.13))
            sk = bpy.context.active_object; sk.name = cid + "-stack"
            sk.rotation_euler = (math.radians(10), 0, 0)
            sk.data.materials.append(steel_m)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.105, minor_radius=0.048, major_segments=20, minor_segments=8,
                                         location=(fw["x"] + L * 0.015, L * 0.10, deck_top + 0.02))
        tb = bpy.context.active_object; tb.name = cid + "-turbo"
        tb.rotation_euler = (0, math.radians(90), 0)
        tb.data.materials.append(steel_m)
    if cid == "rx7":
        # FD ducktail lip on the rear deck
        deck = min(sts, key=lambda s: abs(s["x"] + L * 0.42))["top"]
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-L * 0.445, 0, deck + 0.018))
        dt2 = bpy.context.active_object; dt2.name = cid + "-ducktail"
        dt2.scale = (0.15, L * 0.165, 0.013)
        dt2.rotation_euler = (0, math.radians(-10), 0)
        dt2.data.materials.append(body_m)
    if cid == "roadster2":
        # red rear light bar + triple exhaust tips (per its art)
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-L * 0.485, 0, sts[0]["top"] * 0.72))
        lb = bpy.context.active_object; lb.name = cid + "-lightbar"
        lb.scale = (0.012, L * 0.13, 0.02)
        lb.data.materials.append(mat(cid + "-lightbar-m", (0.4, 0.0, 0.0), emit=(1.0, 0.05, 0.05)))
        pipe_m = mat(cid + "-pipe-m", (0.30, 0.30, 0.33), metallic=0.95, rough=0.28)
        for dy in (-0.085, 0.0, 0.085):
            bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.048, depth=0.09,
                                                location=(-L * 0.49, dy, sts[0]["top"] * 0.42))
            j = bpy.context.active_object; j.name = cid + "-pipe"
            j.rotation_euler = (0, math.radians(90), 0)
            j.data.materials.append(pipe_m)
    return data

def setup_scene(data):
    sc = bpy.context.scene
    if os.environ.get("SPOOL_ENGINE") == "CYCLES":
        # headless fallback: this VM has no working EGL for Eevee
        sc.render.engine = "CYCLES"
        sc.cycles.samples = int(os.environ.get("SPOOL_SAMPLES", "48"))
        sc.cycles.use_denoising = True
        sc.cycles.device = "CPU"
    else:
        sc.render.engine = "BLENDER_EEVEE_NEXT"
    w = sc.world or bpy.data.worlds.new("W")
    sc.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.007, 0.016, 1)
    w.node_tree.nodes["Background"].inputs[1].default_value = 0.3
    cyc = os.environ.get("SPOOL_ENGINE") == "CYCLES"
    L = data["L"]
    def light(name, loc, color, energy, size=4.0):
        ld = bpy.data.lights.new(name, "AREA")
        ld.color = color; ld.energy = energy; ld.shape = "DISK"; ld.size = size
        lo = bpy.data.objects.new(name, ld)
        bpy.context.collection.objects.link(lo)
        lo.location = loc
        # point at car center
        d = Vector((0, 0, L * 0.14)) - Vector(loc)
        lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
        return lo
    if cyc:  # Cycles area-light watts blow out at Eevee-scale energies
        light("key-gold", (-L * 0.7, -L * 0.55, L * 0.85), (1.0, 0.70, 0.32), 850)
        light("fill-cyan", (L * 0.75, -L * 0.5, L * 0.30), (0.0, 0.85, 1.0), 380)
        light("rim-mag", (-L * 0.4, L * 0.75, L * 0.65), (1.0, 0.15, 0.55), 650)
    else:
        light("key-gold", (-L * 0.7, -L * 0.55, L * 0.85), (1.0, 0.70, 0.32), 2600)
        light("fill-cyan", (L * 0.75, -L * 0.5, L * 0.30), (0.0, 0.85, 1.0), 1500)
        light("rim-mag", (-L * 0.4, L * 0.75, L * 0.65), (1.0, 0.15, 0.55), 1900)
    # ground
    bpy.ops.mesh.primitive_plane_add(size=L * 4, location=(0, 0, -0.002))
    g = bpy.context.active_object; g.name = "ground"
    g.data.materials.append(mat("ground-m", (0.012, 0.016, 0.028), metallic=0.25, rough=0.42))
    # camera
    cd = bpy.data.cameras.new("cam"); cd.lens = 52
    cam = bpy.data.objects.new("cam", cd)
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    return cam

def aim(cam, loc, target):
    cam.location = loc
    d = Vector(target) - Vector(loc)
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()

def render_to(path, res=(1000, 460)):
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.film_transparent = False
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)

def main():
    for cid in argv:
        bpy.ops.wm.read_factory_settings(use_empty=True)
        data = build_car(cid)
        cam = setup_scene(data)
        L = data["L"]
        outdir = os.path.join(ROOT, "art", "3d")
        os.makedirs(os.path.join(outdir, "renders"), exist_ok=True)
        # export GLB (before roll transforms): ONLY the car's own meshes —
        # the ground plane and studio lights are scene dressing and must
        # never ship inside the model file
        bpy.ops.object.select_all(action="DESELECT")
        for ob in bpy.context.scene.objects:
            if ob.type == "MESH" and ob.name.startswith(cid):
                ob.select_set(True)
        bpy.ops.export_scene.gltf(filepath=os.path.join(outdir, cid + ".glb"),
                                  export_format="GLB", export_yup=True, use_selection=True)
        if os.environ.get("SPOOL_NO_RENDER") == "1":
            print("MODEL DONE (export only)", cid)
            continue
        tgt = (0, 0, L * 0.15)
        aim(cam, (0, -L * 1.52, L * 0.30), tgt)
        render_to(os.path.join(outdir, "renders", cid + "-side.png"))
        aim(cam, (L * 0.98, -L * 1.08, L * 0.36), tgt)
        render_to(os.path.join(outdir, "renders", cid + "-f34.png"))
        print("MODEL DONE", cid)
        if ROLL and cid == "roadster2":
            # true barrel roll around the longitudinal (X) axis
            objs = [o for o in bpy.context.scene.objects if o.name != "cam" and o.type in ("MESH",)]
            base = {o.name: o.matrix_world.copy() for o in objs}
            pivot = Vector((0, 0, 0.42))
            sc = bpy.context.scene
            sc.render.film_transparent = True
            # ground + lights must not roll: rebuild exclusion by name
            roll_objs = [o for o in objs if o.name != "ground"]
            aim(cam, (L * 0.16, -L * 1.46, L * 0.30), (0, 0, 0.40))
            os.makedirs(os.path.join(ROOT, "art", "attract", "roll3d"), exist_ok=True)
            NF = 14
            for i in range(NF):
                a = i * (2 * math.pi / NF)
                M = (Matrix.Translation(pivot) @ Matrix.Rotation(a, 4, "X")
                     @ Matrix.Translation(-pivot))
                for o in roll_objs:
                    o.matrix_world = M @ base[o.name]
                bpy.context.view_layer.update()
                sc.render.resolution_x, sc.render.resolution_y = 1455, 360
                sc.render.filepath = os.path.join(ROOT, "art", "attract", "roll3d", "roll3d-%02d.png" % i)
                bpy.ops.render.render(write_still=True)
            for o in roll_objs:
                o.matrix_world = base[o.name]
            print("ROLL DONE", cid, NF, "frames")

main()
