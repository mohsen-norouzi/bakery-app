# Approved chef mascot

The selected reference is `approved-chef.png`: character 11, wearing the white short-sleeved chef jacket. The original generated preview is preserved for comparison; no new character image was generated for this implementation.

- `public/img/rolling/chef-girl-approved.svg`: full vector trace of the approved pose. Contains paths, not an embedded image.
- `public/img/rolling/chef-girl-parts.svg`: shared traced face, hair/ribbon and jacket-button paths used by the live character. Keeping these in an SVG asset avoids duplicating their data in the JavaScript bundle.
- `src/components/PushingGirl.jsx`: layered pushing pose, with a mirrored version of the traced head, short chef sleeves, articulated trousers and shoes.
- `src/lib/rollingPhysics.js`: fixed ground plane, palm contact, rolling radius and distance-driven gait.
- `scripts/trace-approved-chef.py`: reproducible vector trace from the approved source (Python + Pillow). It reads the source without changing it.

The chef stays to the right of the cookie, facing left. Her jacket leans 64 degrees from upright to match the original logo, with raised outstretched arms and staggered legs braced behind her. The head is positioned independently to retain a readable face. The facial paths remain unchanged; the pose uses transforms and articulated limbs. The static trace's dark silhouette overlaps 99.61% of the source's dark silhouette at its original 1254 × 1254 resolution (intersection/union, threshold 150). This metric describes the approved static pose, not the reposed animation. Flat ink and white/cream fills replace the raster's subtle paper texture.

The page uses wheel distance, with 0.18 seconds of smoothing. Cookie rotation is translation divided by radius. Each shoe has a planted phase that cancels the body's translation and a lifted return phase; there is no free-running walk timer or vertical translation of the character. Reversing input retraces the same poses. The page itself does not scroll. Reduced motion switches products without rolling.

Validation: 15 pricing/physics tests, production build, desktop visual review, fixed-foot screen-coordinate checks, reverse/stop checks, and a shared cookie/character ground baseline.
