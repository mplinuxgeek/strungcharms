// Donut spacer bead, as StrungCharms builds [donut]: a ring that prints standing on end, with the cord through
// its round hole. Open in OpenSCAD and use the Customizer (Window > Customizer) to try sizes and curves.
// Two ways to shape it (Shape):
//   torus: the cross-section is one rounded shape (an ellipse, or squarer with Squareness) filling the wall and
//          the length, so the outside, top and hole are one smooth curve. Underneath, the part flatter than 45°
//          is cut off by 45° lines down to a small flat on the bed (like a teardrop hole), so it prints without supports.
//   edges: straight sides and faces, with each edge rounded separately (the Curves section). The console shows
//          the radii that were used.

/* [Size] */
// Outside diameter (mm)
outer_d = 26; // [8:0.5:60]
// Length along the cord, which is the height when printing (mm)
length = 10; // [3:0.5:40]

/* [Hole] */
// Cord the hole is sized for; "custom" uses Hole diameter below
cord = "paracord2"; // [elastic, ballchain, leather, shoelace, paracord, paracord2, cord6, rope8, custom]
// Hole diameter when cord is custom (mm)
custom_hole_d = 9.5; // [1:0.1:30]
// Extra added to the hole diameter, for a looser or tighter fit (mm)
hole_extra = 0; // [-2:0.1:3]

/* [Shape] */
// torus: one rounded cross-section with a 45° printable underside; edges: straight sides with rounded edges (Curves)
shape = "torus"; // [torus, edges]

/* [Torus] */
// 2 = ellipse; higher is squarer (fuller sides and faces), 1 = diamond
squareness = 2; // [1:0.1:6]
// Squareness of the bottom half only; 0 = same as Squareness. Higher gives a squarer bottom corner, so the 45° part
// underneath is shorter, while the top stays round
bottom_squareness = 0; // [0:0.1:6]
// Longest the straight 45° part underneath may be (mm). The bottom is cut flat as high as needed to get there,
// which widens the flat on the bed; -1 = no limit
max_45_mm = 0.6; // [-1:0.05:3]
// Least height to cut off the bottom, whatever Max 45 mm gives (mm): a wider flat on the bed for more grip
bed_flat_raise = 0; // [0:0.1:5]
// Make the shape taller by what is cut off the bottom, so the bead stays at Length; off = it ends up shorter
keep_length = true;
// Steepest overhang allowed underneath (degrees from horizontal); 45 is safe on most printers
overhang = 45; // [30:1:70]

/* [Curves] */
// Outer edge radius as a share of the wall (outer radius minus hole radius)
outer_frac = 0.75; // [0:0.01:1]
// Hole edge radius as a share of the wall
inner_frac = 0.6; // [0:0.01:1]
// Outer edge radius in mm; above 0 it replaces Outer frac
outer_r_mm = 0; // [0:0.1:20]
// Hole edge radius in mm; above 0 it replaces Inner frac
inner_r_mm = 0; // [0:0.1:20]
// Height of the 45° chamfer on the outer edge, before the radius starts (mm); -1 = automatic (0.29 × radius)
outer_chamfer_mm = -1; // [-1:0.1:10]
// Height of the 45° chamfer on the hole edge (mm); -1 = automatic (0.29 × radius)
inner_chamfer_mm = -1; // [-1:0.1:10]
// Bed side: a 45° chamfer into the radius (prints without supports) or a plain quarter round
bottom_style = "printable"; // [printable, round]
// Top side: a 45° chamfer into the radius, the same as the bottom, or a plain quarter round
top_style = "printable"; // [printable, round]

/* [View] */
// Cut away a quarter to see the profile
show_section = false;
// Segments around the ring
segments = 128; // [32:8:256]
// Angle step along each curve (degrees)
curve_step = 3; // [1:1:15]

// cord hole sizes from StrungCharms (round holes, and the slot width for doubled paracord)
cords = [["elastic", 2.0], ["ballchain", 3.2], ["leather", 4.0], ["shoelace", 4.5], ["paracord", 5.0],
         ["paracord2", 9.5], ["cord6", 7.0], ["rope8", 9.5]];
function cord_d(name) = let(m = [for (c = cords) if (c[0] == name) c[1]]) len(m) ? m[0] : custom_hole_d;

hole_d = cord_d(cord) + hole_extra;
R = outer_d / 2;
Ri = hole_d / 2;
wall = R - Ri;
s45 = sqrt(0.5);
ro0 = max(0, outer_r_mm > 0 ? outer_r_mm : wall * outer_frac);
ri0 = max(0, inner_r_mm > 0 ? inner_r_mm : wall * inner_frac);
co0 = outer_chamfer_mm >= 0 ? outer_chamfer_mm : (1 - s45) * ro0;
ci0 = inner_chamfer_mm >= 0 ? inner_chamfer_mm : (1 - s45) * ri0;

// one edge curve, r = radius, c = chamfer height:
// printable: a 45° chamfer of height c from the face, meeting the radius tangentially, then the radius up to the side
// round: a plain quarter round (no chamfer)
function H(r, c, style) = style == "round" ? r : c + s45 * r;         // how far up the side it reaches
function W(r, c, style) = style == "round" ? r : (1 - s45) * r + c;   // how far in across the face it reaches

// if the curves are too big to fit (top and bottom meeting along the side, or the outer and hole curves meeting
// across a face), every radius and chamfer is scaled down by the same amount until they fit
gap = 0.1;
fit = min([1,
  (length - gap) / max(1e-9, H(ro0, co0, bottom_style) + H(ro0, co0, top_style)),
  (length - gap) / max(1e-9, H(ri0, ci0, bottom_style) + H(ri0, ci0, top_style)),
  (wall - gap) / max(1e-9, W(ro0, co0, bottom_style) + W(ri0, ci0, bottom_style)),
  (wall - gap) / max(1e-9, W(ro0, co0, top_style) + W(ri0, ci0, top_style))]);
ro = ro0 * fit; ri = ri0 * fit; co = co0 * fit; ci = ci0 * fit;

// edge profile as [inset from the side, height from the face], starting at the face
function prof(r, c, style) =
  style == "round" ? (r <= 0.01 ? [[0, 0]] : [for (a = [0:curve_step:90]) [r - r * sin(a), r - r * cos(a)]]) :
  r <= 0.01 && c <= 0.01 ? [[0, 0]] :
  concat([[(1 - s45) * r + c, 0]], [for (a = [45:curve_step:90]) [r - r * sin(a), c + s45 * r - r * cos(a)]]);
function rev(v) = [for (i = [len(v) - 1:-1:0]) v[i]];

ob = prof(ro, co, bottom_style); ot = prof(ro, co, top_style);
ib = prof(ri, ci, bottom_style); it = prof(ri, ci, top_style);

assert(wall > 0.2, "The hole is as wide as the donut: make Outside diameter bigger");

// half cross-section in (radius, height), anticlockwise
profile = concat(
  [for (q = ob) [R - q[0], q[1]]],
  [for (q = rev(ot)) [R - q[0], length - q[1]]],
  [for (q = it) [Ri + q[0], length - q[1]]],
  [for (q = rev(ib)) [Ri + q[0], q[1]]]);

// ---- torus: superellipse cross-section in the box wall × shape height, centred on the wall ----
// top and bottom halves each half the height, each with its own squareness
cxm = Ri + wall / 2; a = wall / 2;
nb = bottom_squareness > 0 ? bottom_squareness : squareness;
nseg = max(24, round(360 / curve_step));
ta = tan(overhang);
function se_of(L, N = nseg) = [for (i = [0:N - 1]) let(t = i * 360 / N, c = cos(t), s = sin(t), n = s < 0 ? nb : squareness)
  [a * sign(c) * pow(abs(c), 2 / n), L / 2 * sign(s) * pow(abs(s), 2 / n)]];
// apex of the overhang lines below the centre: the lowest point from which lines rising at the overhang angle
// clear every point of the shape, so the hull with it adds exactly the two tangent lines
function apex_of(P) = min([for (q = P) q[1] - abs(q[0]) * ta]);
// height where the overhang lines touch the curve
function tany_of(P) = let(ap = apex_of(P)) min([for (q = P) if (abs(q[1] - abs(q[0]) * ta - ap) < 1e-6) q[1]]);
// how much to cut off the bottom of a shape of height L: enough to bring the 45° lines down to Max 45 mm
// (measured on a finer copy of the curve, so the answer does not jump from corner to corner)
function cut_of(L) = let(P = se_of(L, 3600), tip = tany_of(P) + L / 2)
  max(bed_flat_raise, max_45_mm < 0 ? 0 : min(tip, tip - max_45_mm * sin(overhang)));
// shape height: with Keep length, grown by the cut (found by repeating, as the cut depends on the height)
function grow(L, n) = n == 0 ? L : grow(length + cut_of(L), n - 1);
Lh = keep_length ? grow(length, 8) : length;
se = se_of(Lh);
apex = apex_of(se);
cut = cut_of(Lh);
module torus_section() {
  translate([cxm, Lh / 2]) intersection() {
    hull() { polygon(se); translate([0, apex]) square(0.001, center = true); }
    translate([-a - 1, -Lh / 2 + cut]) square([2 * a + 2, Lh + 2]);
  }
}
flat_w = 2 * (-Lh / 2 + cut - apex) / ta; // width of the flat on the bed
chamfer_len = max(0, tany_of(se_of(Lh, 3600)) + Lh / 2 - cut) / sin(overhang); // length of each straight line underneath

if (shape == "edges") echo(str("hole ", hole_d, " mm, wall ", wall, " mm, outer radius ", ro, " mm + chamfer ", co, " mm, hole radius ", ri,
          " mm + chamfer ", ci, " mm", fit < 1 ? str(" (scaled to ", round(fit * 100), "% to fit)") : ""));

if (shape == "torus") echo(str("torus: hole ", hole_d, " mm at its narrowest, flat on the bed ", flat_w, " mm wide, straight 45° part ",
  chamfer_len, " mm long",
  ", ", cut, " mm cut off the bottom, length ", Lh - cut, " mm"));
difference() {
  if (shape == "torus") translate([0, 0, -cut]) rotate_extrude($fn = segments) torus_section();
  else rotate_extrude($fn = segments) polygon(profile);
  if (show_section) translate([0, 0, -1]) cube([R + 1, R + 1, length + 2]);
}
