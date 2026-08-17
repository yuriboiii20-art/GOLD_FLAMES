# Gold Flame — scroll-driven 3D roll

Static single page. No build step, no framework, no dependencies. Open
`index.html` directly or drop the folder on any static host; both work.

```
index.html          markup + the #whitekey SVG filter + the logo symbol
styles.css          design tokens and the sign-panel surface
scroll3d.js         scroll position -> frame of the turntable clip
assets/shawarma.mp4 488x660, 242 frames, 10.08s, all-intra, 2.2 MB
```

## How the roll works

The shawarma is a real turntable render, scrubbed by scroll rather than
played. Scroll position maps to `video.currentTime`, so the turn is a pure
function of where you are on the page and unwinds exactly when you scroll
back up. Nothing about it is stateful.

Three things make that hold together, and each will break if changed
carelessly:

**The clip is encoded all-intra.** Every frame is a keyframe, which is what
makes seeking by `currentTime` smooth enough to scrub. A normally-encoded
MP4 will stutter badly here, because seeking has to walk back to the
previous keyframe on every frame.

**The white studio ground is removed by an SVG filter, not by canvas.**
`#whitekey` sets `A = 1 - luma` and then steepens it into a hard key with a
soft edge ramp. Doing this on a canvas would mean `getImageData`, which
taints the canvas on a `file://` URL and would break the page when opened
straight off the disk.

The thresholds are measured from this clip, not guessed:

| | luma | result |
|---|---|---|
| studio background | never below 243 | keyed out |
| food and paper holder | almost entirely below 234 | kept solid |
| the 234–242 band | ~0.2% of all pixels | the antialiased rim, soft-ramped |

If you swap in a different clip, re-measure. A background that dips near the
paper holder's brightness will punch holes in the wrapper.

**The trailing `feComposite operator="in"` is not decoration.** `A = 1 - luma`
reads the fully transparent pixels around the video as `luma 0`, so they come
out `alpha 1` and the whole filter region paints solid black. Compositing back
against `SourceGraphic` clips the key to where the video actually is. Remove
it and you get a black rectangle around the roll.

## Where the roll is allowed to be

A fixed object must never sit on top of copy or an action.

- **Wide screens:** the roll docks into a column of its own on the right, and
  `.strip .wrap` carries `padding-right: 32vw` so panels can never enter that
  band. It fades out before the Visit panel so it never covers the phone
  number or the delivery links.
- **Narrow screens:** panels are full width, so there is no column to dock
  into. The roll is `position: absolute` rather than fixed, takes its turn
  across the hero, and scrolls away with it. It cannot reach the call button.
- **Reduced motion:** also absolute, parked on a static angle, and the scroll
  handler returns early so nothing tracks the page. The result is a complete
  static page.

## Regenerating the video

The source was a 1280x720 turntable render with two watermarks in the
bottom-right and dark edge columns. The subject was measured across all 242
frames at x 428–844, y 84–696, which clears the watermarks at x >= 920, so a
crop removes them outright rather than blurring or covering them.

```sh
ffmpeg -i source.mp4 -an \
  -vf "crop=488:660:396:60" \
  -c:v libx264 -profile:v high -pix_fmt yuv420p \
  -g 1 -crf 21 -preset slow -movflags +faststart \
  assets/shawarma.mp4
```

`-g 1` is the all-intra setting. `-an` drops the audio track, which the page
never uses.

## Content still to confirm

- Swiggy and Zomato links are `#` placeholders.
- No item prices are printed. None are published anywhere verifiable, and
  `PRODUCT.md` in the sibling GoldFlames project marks inventing them as out
  of bounds. Public listings say roughly ₹350 for two.
- Address, phone numbers, hours and the 4.2/544 rating come from those same
  public listings and should be confirmed with the owner.
# GOLD_FLAMES
