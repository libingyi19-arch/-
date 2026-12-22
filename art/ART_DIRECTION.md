# High-End Stylized 3D — Art Direction & Production Standard

**Status:** Mandatory project-wide standard  
**Applies to:** Every 3D model, environment, material, animation, VFX and visual asset in 方块边境：荒野工坊.

## 1. Art direction

Target: premium stylized 3D with authored silhouettes, deliberate proportions, layered geometry, controlled exaggeration, coherent material response and readable gameplay function. Stylized is an art direction, never a polygon/quality excuse.

Visual identity: *frontier craft fantasy* — weathered warm timber, pale cut stone, deep forest greens, oxidized teal metal, warm brass, luminous jade energy and restrained violet crystal. Strong shape language: sturdy foundations, tapered supports, chamfered edges, layered rooflines, exposed mechanical linkages and readable energy conduits.

## 2. Asset tiers

| Tier | Use | Required treatment |
|---|---|---|
| S | Hero building, portal, signature machine, player-facing focal assets | Bespoke silhouette; multi-part engineered construction; bevels and secondary forms; authored material variation; close-up detail; animation states; reviewed from all sides |
| A | Main environment, harvestable resources, production machines | Complete 3D construction; distinct primary/secondary forms; material-specific response; readable interaction and damage states |
| B | Set dressing, small props, foliage variants | Deliberate silhouette and material; modular reuse; no primitive-only placeholder delivery |
| C | Distant skyline and background masses | Strong silhouette, correct scale and lighting; simplified geometry allowed only at distance |

## 3. Demonstration asset suite — first gate

1. **S — Frontier workshop:** timber-and-stone foundation, framed walls, roof structure, chimney/vent, windows, signage, workbench details, warm interior/functional light. It is the visual home base and spatial anchor.
2. **S/A — Automated production machine:** layered base, structural frame, mechanical drive, resource intake, output chamber, status light, moving components and visible operating state.
3. **A — Harvestable resource:** one signature crystal/ore cluster with grounded rock base, varied crystal sizes, readable facets, emissive inclusions, hit response, break and pickup feedback.
4. **B — Environment kit:** rocks, shrubs, grasses, path stones, ruins, small craft props, with controlled variation and shared material families.
5. **A — Ground/environment:** sculpted terrain profile, layered ground materials, path, clear play space, foreground framing, midground landmarks and distant skyline.

## 4. Stylized PBR material rules

Use physically based material parameters as the baseline. Separate material families:
- Wood: matte/rough, warm value variation, visible grain direction via geometry or authored texture; avoid uniform brown plastic.
- Stone: rough, broad color/value breakup, chipped/chamfered edges, restrained mineral accents.
- Metal: metallic response with controlled roughness; brass/iron/oxidized teal must read differently.
- Foliage: varied greens, layered volumes, soft light response; avoid one flat green mass.
- Crystal/glass: clear silhouette, controlled transmission/emission, facet highlights; glow must not erase geometry.
- Cloth/leather (when introduced): soft roughness, seams/folds and thickness.

No unreviewed default material or flat image plane may stand in for a production model.

## 5. Scene composition and spatial validity

Every playable area must contain foreground framing, a readable midground play space, a distant skyline, a focal landmark and a coherent environmental story. Objects must hold up from front, side, back and elevated views. Preserve real depth, occlusion, collision, navigation clearance and interaction range. Avoid decorative clutter that blocks harvesting or movement.

## 6. Animation and interaction

- Harvest: target highlight, hit recoil/flash, staged damage, break fragments and pickup motion.
- Machines: visible rotor/drive motion, energy pulse and status change while producing.
- Building: staged placement/assembly feedback; upgrades visibly add/alter parts.
- Portal: layered rotating elements, pulsing core and activation sequence.
- Keep idle motion subtle and deterministic; pool transient effects and cap particle counts.

## 7. Runtime performance

Required architecture and profiling targets:
- Frustum culling enabled; use spatial cells/chunks to limit update and raycast candidates.
- Instanced meshes for repeated small environment props; share geometries/materials and texture atlases where appropriate.
- LOD tiers for assets that materially affect draw cost; never downgrade close-up S/A assets.
- Occlusion strategy appropriate to the renderer (coarse cell/visibility culling first; do not claim hardware occlusion without implementation).
- On-demand loading for nonessential asset groups; object pools for transient effects.
- Cap active animated props and particle count; pause distant/hidden animation.
- Profile draw calls, triangles, frame time and memory on desktop and mobile before accepting batches.

## 8. Asset pipeline and acceptance

Every asset record must track: ID, tier, concept reference, geometry source, material set, animation states, collision profile, interaction hooks, LODs, dependencies, version and review status.

Required gates:
1. Concept and silhouette approval.
2. Geometry construction.
3. Material authoring.
4. Animation states.
5. Collision and interaction setup.
6. Engine integration.
7. Front/side/back/three-quarter/top inspection.
8. Runtime acceptance on target devices.

A claim of completion requires evidence: committed asset/source, rendered inspection views, successful runtime test and measured performance notes. Text-only assertions do not pass.

## 9. Existing prototype audit

The current browser prototype is a playable mechanics proof, not yet a high-end art pass. Its procedural tree/rock/environment shapes are useful blockout foundations but do not meet S/A production requirements. The next work must replace hero placeholders with authored, multi-part assets and introduce an inspectable asset catalogue. Do not multiply low-quality variants to create an illusion of content volume.

## 10. Change control

All art work is versioned in Git. Keep prior revisions recoverable. Asset IDs and tier assignments remain stable; breaking changes require migration notes. Quality failures block promotion to production.
