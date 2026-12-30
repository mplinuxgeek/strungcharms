# StrungCharms

**Make 3D-printable letter beads for names, keyrings and bag charms, right in your browser.**

### ▶ [Open StrungCharms](https://strungcharms.com/)

Type a name, pick a bead shape and colours, and export a print-ready 3MF. Bambu Studio opens it as a complete project, with printer, plate type, filaments and every plate set up. Nothing to install, and nothing is uploaded: it all runs in the page.

If StrungCharms is useful to you, you can support it here:

[![Donate with PayPal](https://www.paypalobjects.com/en_US/i/btn/btn_donateCC_LG.gif)](https://www.paypal.com/donate/?hosted_button_id=PZVZSNGSJVZF8)

Or, for free: like, rate or boost my models on [MakerWorld](https://makerworld.com/en/@user_4006107580).

## How to use it

1. Type a name in the box at the top. Each letter becomes a bead.
2. Go through the tabs from left to right, in three numbered steps: **1 Add beads**, **2 Style**, **3 Print**. The **Next** button walks you through them. On a phone the tabs are a bar along the bottom and each one opens a scrolling sheet above the preview. They come in three groups: **Spacer beads** (the page opens on this one), **Social** and **Emoji** add beads to the name; **Bead & cord** (shape, size, thickness and the cord hole), **Letter** and **Colours** set how the beads look; **Printer & export** makes the print file and saves or loads your design. The settings most people need are on show; the rest sit under **Advanced** in each tab.
3. Under **Printer & export**, pick your printer and slicer, then press **Export 3MF**.
4. Open the downloaded file in your slicer, load the filament colours in the slots shown under **Colours**, then slice and print. The **Colours** tab shows an AMS: click a spool to set the filament loaded in that slot (it is remembered in your browser; **+ AMS unit** adds four more slots), then pick the slot each part (bead, letter, spacer detail, spacer beads, outline) prints from.

One filament only? Choose **Engraved** under Letter and set every filament slot under Colours to 1.

## Features

- **Setup wizard:** opens when the page loads (until you press **Don't show again**) and from the **Setup wizard** button at the top. It asks six questions, one at a time: letter bead size, spacer bead size, single or double paracord, single- or double-sided letters, bead thickness (never thinner than the cord hole and letters allow), and horizontal or vertical. The default answer is listed first. A sketch beside the questions shows the beads to scale and a cut across the cord, and changes as you pick. It starts from your current settings, and Undo brings the previous ones back.
- **One bead per letter, one cord per line.** Press Enter in the name box to start the next cord.
- **Several characters on one bead:** press **+ Text bead** beside the name box (or **Text…** in the bead editor, to change a bead) and type them, pressing Enter for each new row (up to three); a small preview shows how they sit on the bead. Or type them in angle brackets, like `<'27>` or `<2027>`. `\n` inside starts a new row, so `<20\n27>` puts 20 above 27. The text shrinks to fit the bead, and takes colours, size and turning like any other bead (`<20\n27>{#ffcc00}`).
- **QR code beads (V1–V3):** press **+ QR** beside the name box (or **QR…** in the bead editor) to generate a scannable V1–V3 QR code (Website URL, Phone number, Wi-Fi, Email, or Plain text; up to 53 bytes / 29×29 grid) with adjustable edge padding and Round QR (fills round beads with decorative outer squares; toggleable to square or round via the dialog or `[qr@r:…]` / `[qr@s:…]` / `[qr@3r:…]`). It matches your main bead shape, stays right-way-up on both sides when double-sided, and disables Letter Outline/Mirror so the code stays scannable.
- **Quick sets:** open them from the **Quick fill** button under the name box. **Common letters** fills in a stock of the most used letters (A A A A E E E L L L L I I I O O O R R R S S N N T T M M C H, 30 beads); **A to Z**, **0 to 9** and **Symbols** (`! @ # $ ? & * = - ' ’ . , + /`) fill in those; **Spacer beads** fills in one of every spacer bead; **Greek** fills in the Greek alphabet, capitals and lowercase (and switches to Lato Black, which has Greek letters, with UPPERCASE off); **Every bead** fills in all of them plus 2026–2028 year beads, for printing a stock of beads. **Random emoji** fills in 60 different smileys and people emoji picked at random (four cords of 15, about four build plates), and the 🎲 buttons do the same for one emoji group each: smileys, people, animals, food, travel, activities, objects and symbols.
- **Bead shapes:** round, rounded square, rounded cube, hexagon, octagon and heart, with a soft bevel, rounded, flat-bevelled (chamfered) or sharp edges. By default the top and bottom edges both use the soft bevel (a 45° chamfer into the radius), so the bead is symmetric and the bottom prints cleanly without supports.
- **Letters:** inlaid flush in a second colour, engraved (debossed), or raised (embossed). Raised and engraved letters can have straight sides or angled ones (**Letter sides**): a raised letter widens toward its foot, and an engraved one narrows to its floor like a carved sign; the slope is under Advanced (45° by default). Tick **Outline** to put a sunken outline around an inlaid or raised letter, below the face, in its own colour (set under Colours), for example a white bead, a black outline and a pink letter. Ticking it makes the letter the bead colour, on the bead's filament slot; pick another letter colour under Colours and the letter goes back to its own slot. Unticking it gives the letter the outline colour. Tick **Double-sided** to put the letter on the bottom face too (inlay and engraved), so the bead reads from both sides. Choose from a set of Google Fonts or use your own `.ttf` / `.otf` / `.woff` (your own font file is not kept between visits). A character the font lacks makes a blank bead and a warning. Letters and digits sit on one baseline, so accents (É, Ñ) and tails (Q, g) stick out instead of pushing the letter off the line, and an accented letter is the same size as the plain one.
- **Spacer beads:** hearts, bows, stars, rounded cubes, spacer pucks, barrels (`[barrel]`: the cord runs through its length; it prints standing on end), donuts (`[donut]`: a ring with a round cross-section and a round hole as wide as the cord hole, so single or doubled paracord fits; it prints standing on end, on a small flat with a short 45° slope above it, so it needs no supports; `tools/donut_spacer.scad` builds the same shape in OpenSCAD, with settings to try other sizes and curves), blanks and hundreds of icons. Type them in brackets: `MIA [heart]`, `[star] SAM`, `[bow]`, `[cube]`, `[star-bead]`. More shapes: flower, cloud, butterfly, gem, paw, crown, football, basketball, volleyball (`[netball-bead]` still works), soccer ball, baseball, softball (a bigger baseball), smiley, duck, round bow (sized and turned with the bow), cheer bow (sized with the bow), bear, cat, bunny, ladybug, cupcake, fire, bulldog, ibis and plover (bigger beads traced from line drawings, their markings always printed as drawn), Australia (a map of the mainland and Tasmania, traced from a line drawing, with the Gulf of Carpentaria cut in) and emerald (an emerald-cut stone with a faceted, sloped top, along or across the cord) (`[flower-bead]`, `[soccer-bead]`, …); their markings print in the Spacer detail colour from the Colours tab (the Letter colour until you pick another slot for it), as outlines, solid, or not at all. Any spacer bead shape except the puck, barrel, donut and cube can be turned 90° on the cord, so it sits across it (a box per shape in the Spacer beads tab; the round bow turns with the bow).
- **Social & brand icons:** pick from 29 social and brand icons (Instagram, TikTok, YouTube, X, Discord, Spotify, GitHub and more) under the **Social** tab, or type them in brackets. Toggle between **Letter bead** (`[instagram]`: matches your Bead & cord shape, size and colours) and **Spacer bead** (`[instagram-bead]`: smaller round bead in your spacer colour), or drag an icon straight onto the cord. Brand logos are trademarks of their owners: fine for personal charms, check before selling.
- **Emoji:** type or paste emoji into the name, or pick them from the **Emoji** tab, which lists every emoji the font draws (over 1,300) with a search box. Hover over a bead, icon or emoji in the Spacer beads, Social or Emoji tabs for a bigger look. Each becomes a bead with the emoji inlaid like a letter, in one colour, using the shape from Google's monochrome [Noto Emoji](https://fonts.google.com/noto/specimen/Noto+Emoji) font. Emoji made of several joined emoji (families, flags) show only the first one.
- **Cord holes:** sized for elastic, ball chain, leather, shoelace, paracord (single or double slot) and rope, with a pointed (teardrop) top so the hole prints without supports. The cord can run side to side (the name reads across) or top to bottom (the name hangs down).
- **Face-down printing:** optional (the **Print face down** box under **Export 3MF**, at the top and in Printer & export); flips every bead on the plate so the letter face prints on the bed, with the teardrop and bed-side edge flipped to match.
- **Edit in the preview:**
  - click a bead to change, move, duplicate or delete it; click anywhere else to close the bead editor
  - click a puck added by "Puck spacer between every bead" to turn all of those pucks into ordinary `[puck]` beads you can change one by one
  - colours are only chosen on the **Colours** tab. A name can still carry its own bead and letter colours for one bead, written as `A{#ff0000,#ffffff}`
  - resize any single bead from 50% to 200% with its size slider (stored as `A{,,80%}`); the thickness and cord hole stay the same
  - turn a bead 45° at a time, or mirror it (stored as `A{,,,r45}`, `A{,,,m}` or both, `A{,,,r90m}`): a letter or emoji turns on its bead, a spacer bead turns whole; the cord hole stays where it is. Pucks, barrels and emeralds do not turn
  - give a bead its own cord hole direction, side to side or top to bottom, whatever the Bead & cord tab says (stored as `A{,,,h}` or `A{,,,v}`), or the whole cord at once with **Whole cord**. One name can read across while another hangs down, from the same plate. On the cord, a name whose beads all run top to bottom hangs as a column to the right of the rows; a single bead turned the other way is shown turned on its cord
  - drag an spacer bead from the picker straight onto the cord
  - drag beads to reorder them; a marker shows where the bead will land
  - with a bead selected: ← / → move it, Del or Backspace deletes it, Esc deselects
  - Ctrl+Z / Ctrl+Shift+Z (or Ctrl+Y) to undo and redo
- **Two previews:**
  - **On cord:** an isometric view of the finished strings. Use the mouse wheel or + / − to zoom, and 0 to fit the window. Drag to look around; the view eases back by itself.
  - **Build plate:** shows exactly what will be exported.
  - The corner label gives the bead count, the letter bead size and how long the threaded beads are (without the cord ends), per cord.
  - **Screenshot** opens a PNG of the preview to copy or download, snapped to the default view and cropped to the beads.
- **Plate layout:**
  - fills one or more plates
  - spacer beads in another colour go on their own plate
  - packs each bead at its own size, in lined-up rows, so mixed spacer beads fit tightly
  - turns beads whose cord hole runs side to side by 90° and keeps the beads at the front of the plate, so every hole opens towards the front and a tool can reach it to lever the bead off
  - keeps the prime tower corner (back left) free, and on the P1S and X1C the small no-print corner at the front left, which MakerWorld otherwise rejects those printers over
  - "Fill the plate with sets" prints as many copies of the name as fit
- **Export** (under **Printer & export**):
  - **3MF for Bambu Studio / OrcaSlicer**, pre-painted or as separate parts per colour. Bambu projects are set up for the A1 mini, A1, P1S, X1 Carbon, P2S and H2S.
  - **3MF for PrusaSlicer**. Picking a Prusa printer selects it.
  - **STLs** (zip), one file per colour, for other slicers
  - after an export, a note lists the filament each slot needs and the next steps in the slicer, with a link to like, rate and download the model on MakerWorld
- **Phones and tablets:** on a narrow screen the top bar shrinks to the title, undo, **Export 3MF** and a **☰** menu that holds the quick sets and the other buttons, so the preview keeps its room. Tap a bead to edit it; drag to reorder.
- **Help:** press **?** (or the ? button in the preview) for how it works and the full list of shortcuts and mouse controls. The settings tabs take ← / → / Home / End.
- **Share:** every setting is kept in the page URL. **Copy link** shares a design; the link carries `?shared`, so it opens straight on the design without the setup wizard. Your design is also remembered in the browser, so it survives a reload.

## Selling and sharing

You may sell the beads you print with StrungCharms. Do not upload the exported files (3MF or STL) to MakerWorld or any other model-sharing site that pays or rewards uploads, and do not share or sell the files for profit.

## Running it yourself

StrungCharms is a static page: `index.html` plus `bambu-profiles.js`. Serve the folder with any web server, for example:

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

It loads three.js, manifold-3d, clipper-lib, opentype.js, JSZip and the fonts from public CDNs, so it needs an internet connection.

## Exporting the full character set

`tools/export_charset.mjs` exports A to Z, 0 to 9, `!@#$?&*=-'’.,+/`, 2026/2027/2028 year beads (three variants each: `2027`, `'27`, `20\n27`), 75 emoji and one of every spacer bead (on their own plate) as Bambu 3MF files in four variants (vertical and horizontal cord hole, letters on one side and on both sides) for each of the A1, P1S, X1 Carbon, P2S and H2S. Single-sided plates print face down, so the letter face comes out smooth; letter beads are always 50 mm across and 14 mm thick. Bambu Handy and MakerWorld only print a file on the printer it was set up for, so each printer gets its own files, named like `strungcharms_p1s_vertical_double_sided.3mf`. It also exports an emoji set (135 emoji faces, hearts and more, from a share link in the script) as `strungcharms_emoji_p1s_vertical_double_sided.3mf` and so on; `--set charset` or `--set emoji` exports just one set, and `--printer p1s` just one printer. More sets can be added as share links. The A1 mini is left out, because its smaller plate needs a different layout. It runs the page in headless Chrome, with no npm packages; it needs Node 18+, Google Chrome or Chromium (or `CHROME=/path/to/chrome`) and an internet connection.

```sh
node tools/export_charset.mjs [output dir] [--printer a1,p1s,x1c,p2s,h2s] [--set charset,emoji,greek] [--curve 2-24]   # default: ~/Downloads, every printer and set
```

## Updating the Bambu Studio presets

`bambu-profiles.js` holds Bambu Studio's system presets, flattened so an exported project carries every value. Regenerate it after a Bambu Studio update:

```sh
python3 tools/build_bambu_profiles.py <BambuStudio profiles dir> bambu-profiles.js [version]
# Flatpak install:
python3 tools/build_bambu_profiles.py "$(flatpak info --show-location com.bambulab.BambuStudio)/files/share/BambuStudio/profiles" bambu-profiles.js
```

## Licence

[MIT](LICENSE).

`bambu-profiles.js` is generated from the system presets that ship with [Bambu Studio](https://github.com/bambulab/BambuStudio). Those presets are licensed under AGPL-3.0, so that file stays under AGPL-3.0.
