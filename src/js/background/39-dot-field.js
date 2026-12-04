/* ======== js_dots.js ======== */
/* ===================== THE DOT FIELD =====================
   The halftone background, and the interaction that lives on top of it.

   THE FIELD. Thousands of individually placed dots, each with its own
   opacity, spread on a radial falloff: almost gone behind the middle of the
   page, blooming outward, softening again towards the far edges. Where every
   dot sits is worked out once per real size change (dotBuild) and kept in
   flat typed arrays, so nothing recomputes the field afterwards.

   THE INTERACTION. One canvas, one animation frame loop, and a dirty-region
   model. Each frame the loop owns a small part of the canvas — the square
   around the pointer, and a ring around each live ripple — clears exactly
   that, and repaints the dots inside it with the pointer and the ripples
   pushing them about. Everything outside is left precisely as the static
   pass drew it. A ripple at its widest clears four thin strips rather than a
   full disc, so even the heaviest frame touches a fraction of the screen.

   What this buys:
   · idle costs nothing. The loop stops as soon as the pointer settles and
     the last ripple dies, leaving the lit dots where they are. A still
     cursor is not an animation.
   · one loop, for everything. A click does not start a loop of its own, and
     no ripple is ever a DOM node that has to be created and swept up.
   · the pointer is eased towards where it actually is, so the light trails
     rather than teleports, and so does the brightening under it.
   · device pixel ratio honoured and capped at 2; the height is snapped
     before being compared, so a phone's address bar sliding in and out is
     not a size change; nothing is painted while the tab is hidden.
   · mouse, pen and touch all arrive through the same pointer events. The
     listeners are passive and the canvas is pointer-events:none, so none of
     this can interfere with scrolling, swiping or any control.
   · if a canvas can't be had, html.nodots switches on a CSS halftone and
     every interactive part quietly stands down.
   · Off / Subtle / Full is honoured throughout — see fxCfg.               */

