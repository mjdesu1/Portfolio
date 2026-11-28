import math
import os
import bpy


SECTIONS = [
    "Nav_00_Origin",
    "Nav_01_Dossier",
    "Nav_02_Chronicle",
    "Nav_03_Arsenal",
    "Nav_04_Works",
    "Nav_05_Terminal",
    "Nav_06_Archive",
]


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


def add_beveled_box(name, size, location, rotation, mat, bevel_width=0.008, smooth=False):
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


def build_axis_spine(mat_obsidian, mat_chrome, mat_graphite, mat_emit):
    # Central structural mast behind plates (y = +0.24)
    mast = add_beveled_box(
        "Spine_Mast",
        size=(0.14, 0.10, 4.36),
        location=(0.0, 0.24, 0.0),
        rotation=(0.0, 0.0, 0.0),
        mat=mat_obsidian,
        bevel_width=0.01,
    )
    parts = [
        add_beveled_box("Rail_Left", (0.032, 0.04, 4.24), (-0.32, 0.22, 0.0), (0, 0, 0), mat_chrome, 0.004),
        add_beveled_box("Rail_Right", (0.032, 0.04, 4.24), (0.32, 0.22, 0.0), (0, 0, 0), mat_chrome, 0.004),
    ]

    # Top & bottom finials + calibration rings
    for z_sign in (-1.0, 1.0):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.085, location=(0.0, 0.24, z_sign * 2.22))
        finial = bpy.context.active_object
        finial.scale = (0.75, 0.75, 1.4)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        set_smooth(finial, False)
        finial.data.materials.append(mat_obsidian)
        parts.append(finial)

        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.030, location=(0.0, 0.24, z_sign * 2.34))
        tip = bpy.context.active_object
        set_smooth(tip, False)
        tip.data.materials.append(mat_emit)
        parts.append(tip)

        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.72,
            minor_radius=0.016,
            major_segments=48,
            minor_segments=10,
            location=(0.0, 0.06, z_sign * 2.04),
        )
        ring = bpy.context.active_object
        set_smooth(ring, True)
        ring.data.materials.append(mat_graphite)
        parts.append(ring)

    return join_objects(mast, parts, "Axis_Spine", origin=(0.0, 0.0, 0.0))


def build_active_halo(mat_chrome, mat_emit):
    # Centered at (0, 0, 0) to bracket any 2.15 x 0.42 plate cleanly
    hw = 1.17  # half-width -> 2.34 total
    hh = 0.25  # half-height -> 0.50 total
    parts = []
    corners = [(-1.0, 1.0), (1.0, 1.0), (-1.0, -1.0), (1.0, -1.0)]
    for idx, (sx, sz) in enumerate(corners):
        # Horizontal arm of L-bracket
        parts.append(
            add_beveled_box(
                f"Halo_H_{idx}",
                size=(0.24, 0.14, 0.024),
                location=(sx * (hw - 0.11), 0.0, sz * hh),
                rotation=(0, 0, 0),
                mat=mat_chrome,
                bevel_width=0.003,
            )
        )
        # Vertical arm of L-bracket
        parts.append(
            add_beveled_box(
                f"Halo_V_{idx}",
                size=(0.024, 0.14, 0.16),
                location=(sx * hw, 0.0, sz * (hh - 0.07)),
                rotation=(0, 0, 0),
                mat=mat_chrome,
                bevel_width=0.003,
            )
        )

    # Glowing side indicator pips
    for sx in (-1.0, 1.0):
        parts.append(
            add_beveled_box(
                f"Halo_Pip_{int(sx)}",
                size=(0.036, 0.06, 0.10),
                location=(sx * (hw + 0.02), 0.0, 0.0),
                rotation=(0, 0, 0),
                mat=mat_emit,
                bevel_width=0.004,
            )
        )

    return join_objects(parts[0], parts[1:], "Active_Halo", origin=(0.0, 0.0, 0.0))


def build_nav_plate(name, z_pos, mat_obsidian, mat_chrome, mat_graphite, mat_emit):
    origin = (0.0, 0.0, z_pos)
    slab = add_beveled_box(
        f"{name}_Slab",
        size=(2.15, 0.08, 0.42),
        location=origin,
        rotation=(0, 0, 0),
        mat=mat_obsidian,
        bevel_width=0.008,
    )
    parts = [
        # Top & bottom chrome trim rails
        add_beveled_box(f"{name}_TrimT", (2.17, 0.088, 0.014), (0.0, 0.0, z_pos + 0.212), (0, 0, 0), mat_chrome, 0.002),
        add_beveled_box(f"{name}_TrimB", (2.17, 0.088, 0.014), (0.0, 0.0, z_pos - 0.212), (0, 0, 0), mat_chrome, 0.002),
        # Left vertical chrome accent bar
        add_beveled_box(f"{name}_LeftBar", (0.026, 0.092, 0.42), (-1.07, 0.0, z_pos), (0, 0, 0), mat_chrome, 0.003),
        # Right glowing status pip
        add_beveled_box(f"{name}_Pip", (0.024, 0.094, 0.12), (1.07, 0.0, z_pos), (0, 0, 0), mat_emit, 0.003),
        # Rear mounting yoke toward Axis_Spine (+Y)
        add_beveled_box(f"{name}_Mount", (0.68, 0.16, 0.12), (0.0, 0.12, z_pos), (0, 0, 0), mat_graphite, 0.006),
    ]
    return join_objects(slab, parts, name, origin=origin)


def build_monolith():
    clear_scene()

    mat_obsidian = make_material("Mat_Obsidian_Matte", (0.05, 0.05, 0.05, 1.0), metallic=0.2, roughness=0.48)
    mat_chrome = make_material("Mat_Chrome_White", (0.94, 0.94, 0.94, 1.0), metallic=0.86, roughness=0.16)
    mat_graphite = make_material("Mat_Graphite_Machined", (0.18, 0.18, 0.18, 1.0), metallic=0.55, roughness=0.32)
    mat_emit = make_material(
        "Mat_Pure_White_Emit",
        (1.0, 1.0, 1.0, 1.0),
        metallic=0.0,
        roughness=0.15,
        emission_color=(1.0, 1.0, 1.0, 1.0),
        emission_strength=1.5,
    )

    build_axis_spine(mat_obsidian, mat_chrome, mat_graphite, mat_emit)
    build_active_halo(mat_chrome, mat_emit)

    for idx, name in enumerate(SECTIONS):
        z_pos = (3 - idx) * 0.56
        build_nav_plate(name, z_pos, mat_obsidian, mat_chrome, mat_graphite, mat_emit)

    project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    blender_dir = os.path.join(project_root, "blender")
    models_dir = os.path.join(project_root, "public", "models")
    os.makedirs(blender_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    blend_path = os.path.join(blender_dir, "monolith.blend")
    glb_path = os.path.join(models_dir, "monolith.glb")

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
    print("=== AXIS NAVIGATOR BUILD SUMMARY ===")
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
    build_monolith()
