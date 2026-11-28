import math
import os
import bpy
import bmesh
from mathutils import Vector


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_material(name, base_color, metallic=0.0, roughness=0.5, emission_color=None, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    if mat.node_tree is None:
        mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
    if bsdf is None:
        bsdf = nt.nodes.new(type="ShaderNodeBsdfPrincipled")

    bsdf.inputs["Base Color"].default_value = base_color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness

    if emission_color is not None and emission_strength > 0.0:
        if "Emission Color" in bsdf.inputs:
            bsdf.inputs["Emission Color"].default_value = emission_color
        elif "Emission" in bsdf.inputs:
            bsdf.inputs["Emission"].default_value = emission_color
        if "Emission Strength" in bsdf.inputs:
            bsdf.inputs["Emission Strength"].default_value = emission_strength

    return mat


def set_smooth(obj, smooth=True):
    for poly in obj.data.polygons:
        poly.use_smooth = smooth


def apply_all_modifiers(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def join_objects(main_obj, parts, name, origin=(0.0, 0.0, 0.0)):
    bpy.ops.object.select_all(action="DESELECT")
    for p in [main_obj, *parts]:
        p.select_set(True)
    bpy.context.view_layer.objects.active = main_obj
    bpy.ops.object.join()
    main_obj.name = name
    main_obj.data.name = name
    bpy.context.scene.cursor.location = origin
    bpy.ops.object.origin_set(type="ORIGIN_CURSOR")
    return main_obj


def create_loft_mesh(name, rings, mat, subsurf_level=1, smooth=True, cap_ends=True):
    """Build a watertight lofted aerospace mesh from ordered cross-section rings."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)

    bm = bmesh.new()
    bm_rings = []
    for ring in rings:
        bm_rings.append([bm.verts.new(Vector(pt)) for pt in ring])

    n_pts = len(bm_rings[0])
    for r_idx in range(len(bm_rings) - 1):
        r0 = bm_rings[r_idx]
        r1 = bm_rings[r_idx + 1]
        for i in range(n_pts):
            ni = (i + 1) % n_pts
            try:
                bm.faces.new((r0[i], r0[ni], r1[ni], r1[i]))
            except ValueError:
                pass

    if cap_ends:
        try:
            bm.faces.new(list(reversed(bm_rings[0])))
        except ValueError:
            pass
        try:
            bm.faces.new(bm_rings[-1])
        except ValueError:
            pass

    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()

    obj.data.materials.append(mat)
    if subsurf_level > 0:
        mod = obj.modifiers.new(name="Subsurf", type="SUBSURF")
        mod.levels = subsurf_level
        mod.render_levels = subsurf_level
        apply_all_modifiers(obj)
    set_smooth(obj, smooth)
    return obj


def fuselage_ring(y, w, h_top, h_bot, chine_z=0.0):
    """8-point stealth-chined fuselage cross-section at longitudinal station y."""
    return [
        (0.0, y, h_top),
        (w * 0.56, y, h_top * 0.62 + chine_z * 0.38),
        (w, y, chine_z),
        (w * 0.62, y, -h_bot * 0.72),
        (0.0, y, -h_bot),
        (-w * 0.62, y, -h_bot * 0.72),
        (-w, y, chine_z),
        (-w * 0.56, y, h_top * 0.62 + chine_z * 0.38),
    ]


def airfoil_ring(x, y_lead, y_trail, thick, z_off=0.0, camber=0.01):
    """8-point aerodynamic cambered airfoil section at spanwise station x."""
    chord = y_lead - y_trail
    y25 = y_lead - chord * 0.25
    y55 = y_lead - chord * 0.58
    t_max = thick * 0.5
    t_mid = thick * 0.36
    t_aft = thick * 0.12
    return [
        (x, y_lead, z_off),
        (x, y25, z_off + t_max + camber),
        (x, y55, z_off + t_mid + camber * 0.7),
        (x, y_trail + chord * 0.08, z_off + t_aft),
        (x, y_trail, z_off),
        (x, y_trail + chord * 0.08, z_off - t_aft * 0.8),
        (x, y55, z_off - t_mid * 0.75),
        (x, y25, z_off - t_max * 0.85),
    ]


def add_beveled_box(name, size, location, rotation, mat, bevel_width=0.006, smooth=False):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=location, rotation=rotation)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel_width > 0.0:
        mod = obj.modifiers.new(name="Bevel", type="BEVEL")
        mod.width = bevel_width
        mod.segments = 2
        apply_all_modifiers(obj)
    obj.data.materials.append(mat)
    set_smooth(obj, smooth)
    return obj


def build_interceptor(mat_carbon, mat_silver, mat_gunmetal, mat_canopy, mat_thruster):
    """
    Hero stealth starfighter oriented nose +Y (exports to -Z in glTF),
    dorsal +Z (exports to +Y up in glTF), wings +-X.
    """
    parts = []

    # 1. Lofted 10-station aerodynamic chined fuselage (+Y nose -> -Y aft)
    hull_stations = [
        fuselage_ring(1.20, 0.008, 0.008, 0.008, 0.0),
        fuselage_ring(1.06, 0.055, 0.042, 0.032, -0.005),
        fuselage_ring(0.78, 0.135, 0.095, 0.068, -0.010),
        fuselage_ring(0.45, 0.215, 0.135, 0.095, -0.008),
        fuselage_ring(0.12, 0.285, 0.155, 0.112, 0.0),
        fuselage_ring(-0.22, 0.340, 0.148, 0.115, 0.005),
        fuselage_ring(-0.52, 0.355, 0.132, 0.105, 0.005),
        fuselage_ring(-0.74, 0.315, 0.112, 0.092, 0.0),
        fuselage_ring(-0.88, 0.240, 0.088, 0.078, 0.0),
    ]
    fuselage = create_loft_mesh("Int_Hull", hull_stations, mat_carbon, subsurf_level=2, smooth=True)

    # Forward titanium pitot/sensor needle
    bpy.ops.mesh.primitive_cone_add(
        vertices=10,
        radius1=0.014,
        radius2=0.002,
        depth=0.22,
        location=(0.0, 1.29, 0.0),
        rotation=(math.radians(-90.0), 0.0, 0.0),
    )
    pitot = bpy.context.active_object
    set_smooth(pitot, True)
    pitot.data.materials.append(mat_silver)
    parts.append(pitot)

    # 2. Compound-curved fighter teardrop glass canopy + titanium collar
    canopy_stations = [
        fuselage_ring(0.68, 0.015, 0.092, -0.065, 0.082),
        fuselage_ring(0.54, 0.088, 0.175, -0.075, 0.115),
        fuselage_ring(0.32, 0.128, 0.232, -0.085, 0.135),
        fuselage_ring(0.06, 0.122, 0.224, -0.092, 0.132),
        fuselage_ring(-0.18, 0.082, 0.176, -0.095, 0.118),
        fuselage_ring(-0.34, 0.022, 0.128, -0.098, 0.112),
    ]
    parts.append(create_loft_mesh("Int_Canopy", canopy_stations, mat_canopy, subsurf_level=2, smooth=True))

    # Brushed titanium cockpit frame bow & dorsal spine ridge
    parts.append(
        add_beveled_box(
            "Int_CanopyArch",
            size=(0.24, 0.028, 0.10),
            location=(0.0, 0.18, 0.19),
            rotation=(math.radians(-18.0), 0.0, 0.0),
            mat=mat_silver,
            bevel_width=0.005,
            smooth=True,
        )
    )
    parts.append(
        add_beveled_box(
            "Int_DorsalRidge",
            size=(0.048, 0.62, 0.042),
            location=(0.0, -0.42, 0.145),
            rotation=(math.radians(4.5), 0.0, 0.0),
            mat=mat_silver,
            bevel_width=0.008,
            smooth=True,
        )
    )

    # 3. Swept cambered airfoil delta wings + leading edges + winglets + intakes + tail fins + engines
    for side in (-1.0, 1.0):
        # Swept cambered wing loft (root -> mid -> tip -> downturned stealth winglet)
        wing_stations = [
            airfoil_ring(side * 0.20, 0.36, -0.62, 0.105, z_off=0.00, camber=0.015),
            airfoil_ring(side * 0.44, 0.12, -0.68, 0.072, z_off=0.005, camber=0.012),
            airfoil_ring(side * 0.72, -0.18, -0.74, 0.044, z_off=0.008, camber=0.008),
            airfoil_ring(side * 0.94, -0.44, -0.78, 0.022, z_off=0.002, camber=0.004),
            airfoil_ring(side * 1.01, -0.56, -0.82, 0.014, z_off=-0.095, camber=0.0),
        ]
        if side < 0:
            wing_stations = list(reversed(wing_stations))
        parts.append(create_loft_mesh(f"Int_Wing_{int(side)}", wing_stations, mat_carbon, subsurf_level=1, smooth=True))

        # Titanium leading-edge slat hugging swept wing contour
        le_stations = [
            airfoil_ring(side * 0.24, 0.35, 0.26, 0.046, z_off=0.004, camber=0.0),
            airfoil_ring(side * 0.60, -0.02, -0.10, 0.032, z_off=0.008, camber=0.0),
            airfoil_ring(side * 0.92, -0.42, -0.49, 0.018, z_off=0.004, camber=0.0),
        ]
        if side < 0:
            le_stations = list(reversed(le_stations))
        parts.append(create_loft_mesh(f"Int_LeadEdge_{int(side)}", le_stations, mat_silver, subsurf_level=1, smooth=True))

        # Wingtip navigation strobe pip
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.018, location=(side * 1.01, -0.68, -0.095))
        strobe = bpy.context.active_object
        set_smooth(strobe, True)
        strobe.data.materials.append(mat_thruster)
        parts.append(strobe)

        # Stealth cheek air intake duct flanking forward fuselage
        parts.append(
            add_beveled_box(
                f"Int_Intake_{int(side)}",
                size=(0.13, 0.44, 0.088),
                location=(side * 0.25, 0.22, -0.01),
                rotation=(0.0, 0.0, side * math.radians(-12.0)),
                mat=mat_gunmetal,
                bevel_width=0.012,
                smooth=True,
            )
        )
        parts.append(
            add_beveled_box(
                f"Int_IntakeLip_{int(side)}",
                size=(0.14, 0.03, 0.096),
                location=(side * 0.22, 0.43, -0.01),
                rotation=(0.0, 0.0, side * math.radians(-22.0)),
                mat=mat_silver,
                bevel_width=0.004,
            )
        )

        # Under-wing sensor/ordnance pylon pod
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=12,
            radius=0.028,
            depth=0.46,
            location=(side * 0.54, -0.32, -0.06),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        pod = bpy.context.active_object
        set_smooth(pod, True)
        pod.data.materials.append(mat_gunmetal)
        parts.append(pod)

        # Outward-canted swept aerodynamic vertical tail stabilizer
        fin_stations = [
            [(side * 0.26, -0.36, 0.07), (side * 0.275, -0.52, 0.07), (side * 0.26, -0.82, 0.07), (side * 0.245, -0.52, 0.07)],
            [(side * 0.34, -0.56, 0.24), (side * 0.352, -0.68, 0.24), (side * 0.34, -0.88, 0.24), (side * 0.328, -0.68, 0.24)],
            [(side * 0.41, -0.74, 0.38), (side * 0.418, -0.81, 0.38), (side * 0.41, -0.92, 0.38), (side * 0.402, -0.81, 0.38)],
        ]
        parts.append(create_loft_mesh(f"Int_TailFin_{int(side)}", fin_stations, mat_gunmetal, subsurf_level=1, smooth=True))

        # Twin detailed afterburner engine nacelles + 8 exhaust petals + glowing plasma core
        ex_x = side * 0.20
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20,
            radius=0.105,
            depth=0.42,
            location=(ex_x, -0.64, -0.005),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        nacelle = bpy.context.active_object
        set_smooth(nacelle, True)
        nacelle.data.materials.append(mat_gunmetal)
        parts.append(nacelle)

        # Brushed titanium exhaust collar ring
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.106,
            minor_radius=0.015,
            major_segments=24,
            minor_segments=10,
            location=(ex_x, -0.84, -0.005),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        collar = bpy.context.active_object
        set_smooth(collar, True)
        collar.data.materials.append(mat_silver)
        parts.append(collar)

        # 8 articulated afterburner nozzle petals arranged radially
        for p_idx in range(8):
            ang = math.radians(p_idx * 45.0)
            px = ex_x + math.cos(ang) * 0.095
            pz = -0.005 + math.sin(ang) * 0.095
            petal = add_beveled_box(
                f"Int_Petal_{int(side)}_{p_idx}",
                size=(0.052, 0.13, 0.016),
                location=(px, -0.90, pz),
                rotation=(0.0, ang + math.radians(90.0), 0.0),
                mat=mat_gunmetal if p_idx % 2 == 0 else mat_silver,
                bevel_width=0.002,
            )
            parts.append(petal)

        # Glowing pure-white recessed plasma core disc
        bpy.ops.mesh.primitive_cylinder_add(
            vertices=20,
            radius=0.078,
            depth=0.03,
            location=(ex_x, -0.89, -0.005),
            rotation=(math.radians(90.0), 0.0, 0.0),
        )
        core = bpy.context.active_object
        set_smooth(core, True)
        core.data.materials.append(mat_thruster)
        parts.append(core)

    return join_objects(fuselage, parts, "Ship_Interceptor", origin=(0.0, 0.0, 0.0))


def build_drone(mat_carbon, mat_silver, mat_canopy, mat_thruster):
    """Sleek stealth flying-wing UAV oriented nose +Y (glTF -Z), dorsal +Z (glTF +Y)."""
    wing_stations = [
        airfoil_ring(-0.68, -0.34, -0.50, 0.016, z_off=-0.02, camber=0.0),
        airfoil_ring(-0.42, -0.04, -0.40, 0.042, z_off=0.005, camber=0.008),
        airfoil_ring(-0.18, 0.28, -0.34, 0.092, z_off=0.015, camber=0.015),
        airfoil_ring(0.0, 0.56, -0.30, 0.135, z_off=0.022, camber=0.020),
        airfoil_ring(0.18, 0.28, -0.34, 0.092, z_off=0.015, camber=0.015),
        airfoil_ring(0.42, -0.04, -0.40, 0.042, z_off=0.005, camber=0.008),
        airfoil_ring(0.68, -0.34, -0.50, 0.016, z_off=-0.02, camber=0.0),
    ]
    body = create_loft_mesh("Drone_WingBody", wing_stations, mat_carbon, subsurf_level=2, smooth=True)

    parts = []
    # Glossy black central sensor blister
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=0.095, location=(0.0, 0.16, 0.055))
    dome = bpy.context.active_object
    dome.scale = (0.85, 1.8, 0.48)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    set_smooth(dome, True)
    dome.data.materials.append(mat_canopy)
    parts.append(dome)

    # Titanium leading-edge chevron strips
    for side in (-1.0, 1.0):
        parts.append(
            add_beveled_box(
                f"Drone_LE_{int(side)}",
                size=(0.022, 0.62, 0.022),
                location=(side * 0.28, 0.16, 0.015),
                rotation=(0.0, 0.0, side * math.radians(40.0)),
                mat=mat_silver,
                bevel_width=0.004,
            )
        )

    # Wide glowing rear plasma slit thruster
    parts.append(
        add_beveled_box(
            "Drone_ThrusterSlit",
            size=(0.24, 0.04, 0.038),
            location=(0.0, -0.32, 0.015),
            rotation=(0.0, 0.0, 0.0),
            mat=mat_thruster,
            bevel_width=0.004,
        )
    )

    return join_objects(body, parts, "Ship_Drone", origin=(0.0, 0.0, 0.0))


def build_spaceship_fleet():
    clear_scene()

    mat_carbon = make_material("Mat_Hull_Carbon", (0.045, 0.045, 0.045, 1.0), metallic=0.35, roughness=0.36)
    mat_silver = make_material("Mat_Titanium_Silver", (0.86, 0.86, 0.86, 1.0), metallic=0.90, roughness=0.18)
    mat_gunmetal = make_material("Mat_Gunmetal", (0.17, 0.17, 0.17, 1.0), metallic=0.72, roughness=0.28)
    mat_canopy = make_material("Mat_Canopy_Glass", (0.015, 0.015, 0.015, 1.0), metallic=0.96, roughness=0.04)
    mat_thruster = make_material(
        "Mat_Thruster_White",
        (1.0, 1.0, 1.0, 1.0),
        metallic=0.0,
        roughness=0.10,
        emission_color=(1.0, 1.0, 1.0, 1.0),
        emission_strength=2.6,
    )

    build_interceptor(mat_carbon, mat_silver, mat_gunmetal, mat_canopy, mat_thruster)
    build_drone(mat_carbon, mat_silver, mat_canopy, mat_thruster)

    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    blender_dir = os.path.join(project_root, "blender")
    models_dir = os.path.join(project_root, "public", "models")
    os.makedirs(blender_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    blend_path = os.path.join(blender_dir, "spaceship.blend")
    glb_path = os.path.join(models_dir, "spaceship.glb")

    bpy.ops.wm.save_as_mainfile(filepath=blend_path)
    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=False,
        export_apply=True,
        export_normals=True,
        export_materials="EXPORT",
    )

    depsgraph = bpy.context.evaluated_depsgraph_get()
    total_tris = 0
    print("=== AEROSPACE FLEET BUILD SUMMARY ===")
    for obj in bpy.data.objects:
        if obj.type == "MESH":
            eval_obj = obj.evaluated_get(depsgraph)
            mesh = eval_obj.to_mesh()
            mesh.calc_loop_triangles()
            tris = len(mesh.loop_triangles)
            total_tris += tris
            eval_obj.to_mesh_clear()
            print(f"Object: {obj.name} | Triangles: {tris}")

    blend_size = os.path.getsize(blend_path)
    glb_size = os.path.getsize(glb_path)
    print(f"Total Triangles: {total_tris}")
    print(f"Saved .blend: {blend_path} ({blend_size} bytes)")
    print(f"Exported .glb: {glb_path} ({glb_size} bytes)")


if __name__ == "__main__":
    build_spaceship_fleet()
