"""Blender 5.1 Cycles shaders, variable-width brush outlines, Cycles Light-Tree tuning & compositor.

Encodes measured visual laws from @RicksClips3000 + YouTube breakdowns (Version Six, AI with CB, Mr omi, Saidox):
- Variable-width brush ink outline: thick bottom-right, thin top-left (34/38 measured RicksClips heads)
- Spherical warm-gray soft face shade (center crisp white #FFFFFF, soft lower crescent, NEVER purple/flat)
- Glare threshold >= 2.4 (NO milky haze — ONLY true HDR windows/lamps glow)
- Exposure 0.0 (albedos never burn out in direct sun)
- Cycles Light-Tree emission_sampling='NONE' on non-lighting glow/outline/head shaders (~2x faster GPU render)
"""

import os
import bpy


def hex_to_linear(hex_str: str):
    """Convert #RRGGBB hex string into linear RGBA tuple for Blender shader sockets."""
    h = hex_str.lstrip("#")
    r, g, b = (int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4))

    def srgb_to_lin(c: float) -> float:
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

    return (srgb_to_lin(r), srgb_to_lin(g), srgb_to_lin(b), 1.0)


def disable_light_tree_emission(mat):
    """Exclude non-lighting emissive meshes from Cycles Light Tree MIS for ~2x faster rendering."""
    cyc = getattr(mat, "cycles", None)
    if cyc is not None and hasattr(cyc, "emission_sampling"):
        try:
            cyc.emission_sampling = "NONE"
        except Exception:
            pass
    return mat


def _new_material(name: str, exclude_from_light_tree: bool = True):
    """Create a node-enabled material without Blender 5.1/6.0 use_nodes deprecation warnings."""
    mat = bpy.data.materials.new(name)
    if getattr(mat, "node_tree", None) is None:
        mat.use_nodes = True
    if exclude_from_light_tree:
        disable_light_tree_emission(mat)
    return mat


def clear_scene():
    """Reset the Blender scene cleanly for deterministic headless builds."""
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_collection(name: str, parent=None):
    """Create and link a collection into the scene root or parent collection."""
    col = bpy.data.collections.new(name)
    if parent is None:
        bpy.context.scene.collection.children.link(col)
    else:
        parent.children.link(col)
    return col


def link_obj(obj, col):
    """Link an object exclusively to the target collection."""
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def bake_scale_into_mesh(obj):
    """Bake object scale directly into mesh vertices so Solidify thickness is uniform in meters."""
    sx, sy, sz = obj.scale
    if abs(sx - 1.0) < 1e-6 and abs(sy - 1.0) < 1e-6 and abs(sz - 1.0) < 1e-6:
        return obj
    if obj.type == "MESH" and obj.data is not None:
        for v in obj.data.vertices:
            v.co.x *= sx
            v.co.y *= sy
            v.co.z *= sz
        obj.data.update()
        obj.scale = (1.0, 1.0, 1.0)
    return obj


def make_ink_outline_mat(name: str = "RicksInkOutline", color_hex: str = "#1A1416"):
    """Cycles-safe backface-culled ink material excluded from shadows, diffuse bounce & light tree."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    ink = nt.nodes.new("ShaderNodeEmission")
    ink.inputs["Color"].default_value = hex_to_linear(color_hex)
    ink.inputs["Strength"].default_value = 1.0

    # Front-facing inverted hull (Backfacing==1) and shadow/diffuse rays stay invisible
    or1 = nt.nodes.new("ShaderNodeMath")
    or1.operation = "MAXIMUM"
    nt.links.new(geom.outputs["Backfacing"], or1.inputs[0])
    nt.links.new(lp.outputs["Is Shadow Ray"], or1.inputs[1])

    or2 = nt.nodes.new("ShaderNodeMath")
    or2.operation = "MAXIMUM"
    nt.links.new(or1.outputs["Value"], or2.inputs[0])
    nt.links.new(lp.outputs["Is Diffuse Ray"], or2.inputs[1])

    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(or2.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(ink.outputs["Emission"], mix.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def add_solidify_outline(obj, outline_mat, thickness: float = 0.018):
    """Bake scale to (1,1,1) and attach a uniform world-space inverted-hull Solidify outline."""
    if len(obj.data.materials) == 0:
        raise ValueError(f"Object {obj.name} needs base material in slot 0 before Solidify outline.")
    bake_scale_into_mesh(obj)
    if outline_mat.name not in [m.name for m in obj.data.materials if m]:
        obj.data.materials.append(outline_mat)
    slot_idx = [m.name for m in obj.data.materials if m].index(outline_mat.name)

    mod = obj.modifiers.new(name="InkOutline", type="SOLIDIFY")
    mod.thickness = thickness
    mod.offset = 1.0
    mod.use_flip_normals = True
    mod.use_rim = True
    mod.material_offset = slot_idx
    mod.material_offset_rim = slot_idx
    return mod


def add_brush_outline(
    obj,
    outline_mat,
    col,
    base_thickness: float = 0.018,
    brush_bias=(0.008, 0.002, -0.010),
):
    """Create variable-width hand-drawn brush ink hull: thick bottom-right, thin top-left.

    Matches Version Six measurement of 38 @RicksClips3000 heads (34/38 thick on bottom-right).
    """
    bake_scale_into_mesh(obj)
    shell_mesh = obj.data.copy()
    shell_mesh.name = f"{obj.name}_BrushOutlineMesh"
    shell_mesh.materials.clear()
    shell_mesh.materials.append(outline_mat)

    # Displace vertices outward along normals + slight bottom-right brush bias, then flip normals
    bx, by, bz = brush_bias
    for v in shell_mesh.vertices:
        n = v.normal
        v.co.x += n.x * base_thickness + bx
        v.co.y += n.y * base_thickness + by
        v.co.z += n.z * base_thickness + bz
    shell_mesh.flip_normals()
    shell_mesh.update()

    shell = bpy.data.objects.new(f"{obj.name}_BrushOutline", shell_mesh)
    shell.location = (0.0, 0.0, 0.0)
    shell.parent = obj
    shell.visible_shadow = False
    shell.visible_diffuse = False
    link_obj(shell, col)
    return shell


def make_flat_head_mat(name: str = "FlatWhiteHead"):
    """Crisp pure-white spherical head with subtle warm-gray bottom crescent shade (never purple/flat)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    geom = nt.nodes.new("ShaderNodeNewGeometry")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geom.outputs["Normal"], sep.inputs["Vector"])

    # Soft spherical warm-gray falloff on the bottom edge (-Z normal) while center/top stays pure white
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = hex_to_linear("#DCD7D2")  # soft warm gray (Version Six rule)
    ramp.color_ramp.elements[1].position = 0.42
    ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
    map_r = nt.nodes.new("ShaderNodeMapRange")
    map_r.inputs["From Min"].default_value = -0.85
    map_r.inputs["From Max"].default_value = 0.35
    nt.links.new(sep.outputs["Z"], map_r.inputs["Value"])
    nt.links.new(map_r.outputs["Result"], ramp.inputs["Fac"])

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Roughness"].default_value = 1.0
    nt.links.new(ramp.outputs["Color"], diff.inputs["Color"])

    emis = nt.nodes.new("ShaderNodeEmission")
    emis.inputs["Strength"].default_value = 0.66
    nt.links.new(ramp.outputs["Color"], emis.inputs["Color"])

    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 0.56
    nt.links.new(diff.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emis.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_face_decal_mat(name: str, image_path: str):
    """Pure-alpha face decal shader brightness-matched to FlatWhiteHead (zero gray patches)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    img = bpy.data.images.load(os.path.abspath(image_path), check_existing=True)
    img.alpha_mode = "STRAIGHT"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Roughness"].default_value = 1.0
    nt.links.new(tex.outputs["Color"], diff.inputs["Color"])

    emis = nt.nodes.new("ShaderNodeEmission")
    emis.inputs["Strength"].default_value = 0.66
    nt.links.new(tex.outputs["Color"], emis.inputs["Color"])

    face_mix = nt.nodes.new("ShaderNodeMixShader")
    face_mix.inputs["Fac"].default_value = 0.56
    nt.links.new(diff.outputs["BSDF"], face_mix.inputs[1])
    nt.links.new(emis.outputs["Emission"], face_mix.inputs[2])

    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    alpha_mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(tex.outputs["Alpha"], alpha_mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], alpha_mix.inputs[1])
    nt.links.new(face_mix.outputs["Shader"], alpha_mix.inputs[2])
    nt.links.new(alpha_mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_toon_cloth_mat(
    name: str,
    base_hex: str,
    rim_hex: str = "#CFE6FF",
    rim_strength: float = 0.25,
    roughness: float = 0.78,
    specular: float = 0.15,
    metallic: float = 0.0,
):
    """Matte stylized cloth/prop shader with clean grazing rim wired into Principled Emission."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Base Color"].default_value = hex_to_linear(base_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Specular IOR Level"].default_value = specular
    bsdf.inputs["Metallic"].default_value = metallic

    if rim_strength > 0.01:
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.30
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.68
        ramp.color_ramp.elements[0].color = (0.0, 0.0, 0.0, 1.0)
        ramp.color_ramp.elements[1].position = 0.84
        ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1.0)
        nt.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])

        mul = nt.nodes.new("ShaderNodeMath")
        mul.operation = "MULTIPLY"
        mul.inputs[1].default_value = rim_strength
        nt.links.new(ramp.outputs["Color"], mul.inputs[0])

        bsdf.inputs["Emission Color"].default_value = hex_to_linear(rim_hex)
        nt.links.new(mul.outputs["Value"], bsdf.inputs["Emission Strength"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_glossy_paint_mat(name: str, base_hex: str, roughness: float = 0.14, coat: float = 0.75):
    """Wet glossy paint/liquid material without deprecation warnings."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = hex_to_linear(base_hex)
    bsdf.inputs["Roughness"].default_value = roughness
    if "Coat Weight" in bsdf.inputs:
        bsdf.inputs["Coat Weight"].default_value = coat
    return mat


def make_window_glow_mat(name: str = "WindowSkyGlow", color_rgb=(0.95, 0.98, 1.0), strength: float = 9.0):
    """Bright HDR emissive sky/window pane transparent to shadow rays (triggers Glare >2.4 cleanly)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    emis = nt.nodes.new("ShaderNodeEmission")
    emis.inputs["Color"].default_value = (color_rgb[0], color_rgb[1], color_rgb[2], 1.0)
    emis.inputs["Strength"].default_value = strength

    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Shadow Ray"], mix.inputs["Fac"])
    nt.links.new(emis.outputs["Emission"], mix.inputs[1])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def make_textured_pbr_mat(
    name: str,
    image_path: str,
    roughness: float = 0.55,
    bump_strength: float = 0.16,
    emission_strength: float = 0.0,
    use_alpha: bool = False,
    metallic: float = 0.0,
    uv_scale: tuple = (1.0, 1.0),
):
    """Create a packed-ready PBR material backed by a PIL-generated texture."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic

    img = bpy.data.images.load(os.path.abspath(image_path), check_existing=True)
    if use_alpha:
        img.alpha_mode = "STRAIGHT"
    tex = nt.nodes.new("ShaderNodeTexImage")
    tex.image = img

    if uv_scale != (1.0, 1.0):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (uv_scale[0], uv_scale[1], 1.0)
        nt.links.new(tc.outputs["UV"], mp.inputs["Vector"])
        nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])

    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    if use_alpha:
        nt.links.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
    if emission_strength > 0.0:
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color"])
        bsdf.inputs["Emission Strength"].default_value = emission_strength

    if bump_strength > 0.0:
        bump = nt.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = bump_strength
        bump.inputs["Distance"].default_value = 0.02
        nt.links.new(tex.outputs["Color"], bump.inputs["Height"])
        nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])

    nt.links.new(bsdf.outputs["BSDF"], out.inputs["Surface"])
    return mat


def make_godray_mat(name: str = "WindowGodRay", color_hex: str = "#E6F4FF", opacity: float = 0.20):
    """Soft volumetric-style translucent sunbeam cone excluded from shadows & Cycles light tree."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = _new_material(name, exclude_from_light_tree=True)
    nt = mat.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputMaterial")
    lp = nt.nodes.new("ShaderNodeLightPath")
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.45

    inv_f = nt.nodes.new("ShaderNodeMath")
    inv_f.operation = "SUBTRACT"
    inv_f.inputs[0].default_value = 1.0
    nt.links.new(lw.outputs["Facing"], inv_f.inputs[1])

    mul = nt.nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    mul.inputs[1].default_value = opacity
    nt.links.new(inv_f.outputs["Value"], mul.inputs[0])

    # Only visible to camera rays (zero shadow/diffuse bounce pollution & zero light-tree cost)
    fac_final = nt.nodes.new("ShaderNodeMath")
    fac_final.operation = "MULTIPLY"
    nt.links.new(mul.outputs["Value"], fac_final.inputs[0])
    nt.links.new(lp.outputs["Is Camera Ray"], fac_final.inputs[1])

    transp = nt.nodes.new("ShaderNodeBsdfTransparent")
    emis = nt.nodes.new("ShaderNodeEmission")
    emis.inputs["Color"].default_value = hex_to_linear(color_hex)
    emis.inputs["Strength"].default_value = 1.25

    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(fac_final.outputs["Value"], mix.inputs["Fac"])
    nt.links.new(transp.outputs["BSDF"], mix.inputs[1])
    nt.links.new(emis.outputs["Emission"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return mat


def setup_blender51_cycles_and_compositor(
    res_x: int = 1080,
    res_y: int = 1920,
    fps: int = 30,
    samples: int = 24,
    glare_threshold: float = 2.4,
    glare_strength: float = 0.28,
):
    """Configure Blender 5.1 Cycles GPU + crisp AgX + haze-free Fog Glow (threshold >= 2.4)."""
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "GPU"
    s.cycles.samples = samples
    s.cycles.use_adaptive_sampling = True
    s.cycles.adaptive_threshold = 0.025
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 4
    s.cycles.diffuse_bounces = 2
    s.cycles.glossy_bounces = 2
    s.cycles.transmission_bounces = 4
    s.cycles.transparent_max_bounces = 10
    s.cycles.sample_clamp_indirect = 5.0

    s.render.resolution_x = res_x
    s.render.resolution_y = res_y
    s.render.resolution_percentage = 100
    s.render.fps = fps

    # Zero highlight burn-out & rich saturated colors (Version Six rule)
    s.view_settings.view_transform = "AgX"
    for look_name in ("AgX - Medium High Contrast", "AgX - High Contrast", "None"):
        try:
            s.view_settings.look = look_name
            break
        except Exception:
            continue
    s.view_settings.exposure = 0.0

    if hasattr(s, "compositing_node_group"):
        ng = bpy.data.node_groups.new("RicksCompositor", "CompositorNodeTree")
        s.compositing_node_group = ng
        if hasattr(ng, "interface"):
            ng.interface.new_socket(name="Image", in_out="OUTPUT", socket_type="NodeSocketColor")
        rl = ng.nodes.new("CompositorNodeRLayers")
        glare = ng.nodes.new("CompositorNodeGlare")
        for val in ("Fog Glow", "FOG_GLOW"):
            try:
                glare.inputs["Type"].default_value = val
                break
            except Exception:
                continue
        for val in ("High", "HIGH"):
            try:
                glare.inputs["Quality"].default_value = val
                break
            except Exception:
                continue
        if "Threshold" in glare.inputs:
            glare.inputs["Threshold"].default_value = glare_threshold
        if "Strength" in glare.inputs:
            glare.inputs["Strength"].default_value = glare_strength
        if "Size" in glare.inputs:
            glare.inputs["Size"].default_value = 0.60

        g_out = ng.nodes.new("NodeGroupOutput")
        ng.links.new(rl.outputs["Image"], glare.inputs["Image"])
        ng.links.new(glare.outputs["Image"], g_out.inputs["Image"])
