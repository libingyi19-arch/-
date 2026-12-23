# Action Feedback System

**Status:** Implemented prototype; runtime acceptance in progress.  
**Scope:** Player harvesting and reusable interaction lifecycle, designed to extend to construction, pickup, machinery, combat and production.

## Architecture

`ActionFeedbackSystem` owns the presentation lifecycle and emits:
- `ActionStart`
- `ActionExecute`
- `Hit`
- `TargetFeedback`
- `Reward` (harvest only)
- `ActionComplete`
- `ActionCancel`

Gameplay remains authoritative. A resource is damaged and rewarded at most once per action, in the hit/commit stage. Visual effects and audio are best-effort consumers; their failure must not roll back or duplicate the reward. The action queue serializes rapid inputs and supports continuous repeated actions without overlapping the same first-person tool animation.

## Implemented in this prototype

- First-person procedural forearm, glove, cuff and tool model with distinct axe/pick visibility and a timed prepare, swing, impact and recovery cycle. The current tool pass adds layered axe socket/rivets/cutting edge, pick head/counterpoint, grip wraps and glove/cuff hardware; these are still prototype geometry and need authored sculpted assets and visual review.
- Resource-specific impact sound and material-colored debris.
- Target recoil, staged visible crack marks and impact response.
- Resource pickup motes and a HUD counter flight animation that travels from the world impact position to the matching resource counter.
- Tree-specific falling motion and detachable rock/crystal fracture pieces with short physics arcs.
- Cancellable queued actions and an automatic repeated-action controller API with bounded queue capacity; desktop and mobile controls expose hold-to-repeat harvesting.
- Each queued action captures the selected tool at input time, so later hotbar changes cannot alter an in-flight action's animation or damage profile.
- A timer-backed hit commit and completion fallback preserve reward settlement and release the queue even if animation updates stop; the browser suite explicitly simulates paused visual updates.
- Action phase timing uses wall-clock elapsed time, so low render FPS cannot silently stretch action duration or hold queued actions indefinitely.
- Construction placement and portal repair enter the same action queue and use world-positioned material/energy bursts; successful crafting and upgrades also trigger build/energy feedback.
- UI controls have pressed/disabled visual states, and success/failure toasts use distinct visual states so unavailable actions are visibly acknowledged.
- Workshop level-ups trigger a world-space energy burst and expanding 3D ring.
- Operating solar and drill machines emit periodic energy motes that travel to the energy HUD counter; interacting with a targeted machine also triggers a world-positioned operation gesture. These are visual-only and do not change the production calculation.
- Runtime counters for tree falls, fracture pieces, HUD flights and visual errors.
- Event counters exposed to browser smoke tests.
- Visual/audio exceptions are isolated from the resource transaction.

## Reliability hardening (2026-12-23)

- The browser CI exposed a fallback-cleanup assertion after reward settlement. The fallback now runs completion cleanup in a `finally` block, so a visual/event exception cannot leave the active action locked.
- UI refresh and autosave are guarded after the authoritative resource transaction; a presentation/storage exception is counted as a visual/runtime error and cannot undo or block the already-committed reward.
- The browser test now waits for the observable completed/idle state instead of assuming a fixed 850 ms wall-clock delay. It still fails if the fallback does not release the action queue within five seconds.
- Verified in GitHub Actions run `51220562806` (commit `887c674`): Chromium smoke passed, including 23 start/execute/hit/complete cycles, 7 single-settlement rewards, zero visual errors, tree falls, fracture pieces, HUD flights, paused-visual fallback recovery, cancellation, crafting, machine placement/operation, automatic repeat and hold-to-repeat. Five runtime screenshots were uploaded as artifact `17615693555`.
- Root cause class: completion cleanup was not protected against exceptions thrown during fallback settlement, and the test's fixed delay was sensitive to browser scheduling. Both code and test hardening now have a passing Chromium run.

## Current limitations / next iterations

- The first-person arm/tool is a procedural prototype, not a final authored character rig or skeletal animation.
- Tree/rock break presentation is a procedural prototype; authored high-quality fracture meshes, debris pooling, spatialized audio and full hand/arm skeletal animation remain follow-up work. The current browser captures show that the overall world and resource silhouettes are still low-poly blockout quality; passing behavior tests is not visual-art acceptance.
- Harvesting, construction placement, portal repair, crafting, upgrades and machine interaction now use the shared action contract; standalone pickup and combat still need adapters. The current game has no standalone dropped-item pickup or combat loop to bind to, so those adapters must be added alongside those gameplay systems rather than fabricating disconnected demo interactions. Machine production has a separate visual output pulse, while its resource accounting remains in the production simulation.
- Automated smoke tests validate lifecycle and reward behavior. Five browser captures now exist for world entry, first-person world, harvest feedback, axe equipped and machine interaction; these have been inspected and confirm functional framing, but also expose the low-detail blockout art. Visual acceptance still requires authored assets, multi-angle review and mobile device measurements.

## Acceptance gates

1. Input starts a valid action and the correct tool presentation is selected.
2. Impact timing drives target recoil, cracks, debris and audio.
3. Resource state changes and reward settlement occur exactly once.
4. Rapid repeated inputs serialize cleanly; completion does not stall.
5. Visual/audio failure does not block gameplay settlement.
6. Runtime screenshots and desktop/mobile performance measurements are attached before production acceptance.
