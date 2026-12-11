# Unified identity and device adaptation

## Visual identity

Coazt Defenze uses one coastal-frontier visual language: deep maritime ink,
blue-green sea tones, weathered gold accents, pale parchment headings and
muted blue-grey supporting text. Shared typography hierarchy, panel geometry,
button sizing, hover feedback and restrained corner framing are defined in
src/game/systems/designSystem.js.

The shared primitives are additive. Existing scene artwork, tower visuals,
combat feedback, campaign data and save formats are preserved. Battlefield
palette accents may still identify a biome or tower class, while common
surfaces and information hierarchy remain recognizable.

## Device adaptation

The Phaser world retains its 1000 x 600 logical compatibility baseline and
uses EXPAND to reveal additional surrounding world space. Device profiles
classify mobile, tablet and desktop layouts, expose density/touch guidance,
and calculate safe camera offsets. Resizing updates the viewport profile and
camera without restarting a scene or changing saved coordinates.

Landscape remains the intended gameplay orientation. Fullscreen and screen
orientation locking are attempted only after a user gesture and remain
progressively enhanced browser features; unsupported browsers retain a
playable windowed experience.

## Preservation

No campaign identifiers, tower identifiers, combat formulas, wave state,
progression records or save schemas are changed by this presentation layer.
The design-system and viewport tests cover shared tokens and adaptive behavior.
