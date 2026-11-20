// Feature tour: as the page scrolls, the iPhone spins from one side of the screen to the other,
// showing its back halfway, and comes back with the next screen while the text swaps sides.
(function () {
  var story = document.querySelector("[data-story]");
  if (!story) return;
  var phone = story.querySelector("[data-phone]");
  var shadow = story.querySelector(".phone-shadow");
  var glare = story.querySelector(".glare");
  var captions = story.querySelectorAll("[data-caption]");
  var screens = story.querySelectorAll("[data-screen]");
  var steps = captions.length;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Thickness: thin slices between the front and the back make the titanium edge.
  var edge = story.querySelector(".phone-edge");
  for (var n = 0; n < 12; n++) {
    var slice = document.createElement("i");
    slice.style.transform = "translateZ(calc(var(--d) * " + ((n / 11 - 0.5) * 0.9).toFixed(3) + "))";
    edge.appendChild(slice);
  }
  story.classList.add("js");

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function smooth(t) { return t * t * (3 - 2 * t); }
  // Step 0, 2… : phone on the right, text on the left. Step 1, 3… : the other way round.
  function side(i) { return i % 2 === 0 ? 1 : -1; }

  var current = -1, ticking = false;
  // Scrolling only picks the step; each move between two steps then plays to the end on its own,
  // so the phone never freezes halfway through its turn when the scrolling stops.
  var DURATION = 1100;
  var target = 0, from = 0, to = 0, startTime = 0, animating = false, pos = 0;

  function stepFromScroll() {
    var range = story.offsetHeight - window.innerHeight;
    var raw = clamp(-story.getBoundingClientRect().top / Math.max(range, 1), 0, 1) * (steps - 1);
    return clamp(Math.round(raw), 0, steps - 1);
  }

  function tick(now) {
    if (!animating) {
      if (target === from) { pos = from; draw(); return; }
      to = from + (target > from ? 1 : -1);             // one step at a time, each played fully
      startTime = now; animating = true;
    }
    var u = clamp((now - startTime) / (reduce.matches ? 400 : DURATION), 0, 1);
    pos = from + (to - from) * u;
    draw();
    if (u >= 1) { from = to; animating = false; }
    if (animating || target !== from) requestAnimationFrame(tick);
  }

  function draw() {
    var vw = window.innerWidth;
    var narrow = vw <= 820;
    var lo = Math.min(from, to), hi = Math.max(from, to);
    if (!animating) { lo = hi = from; }
    var u = hi === lo ? 0 : (pos - lo) / (hi - lo);       // 0 → 1 from the lower step to the higher one
    var e = smooth(u);
    var eased = lo + e;                                    // eased position used for the text
    if (hi === lo) eased = lo;

    var a = side(lo), b = side(hi === lo ? lo : hi);
    var s = a + (b - a) * e;                               // -1 … 1
    var dir = b > a ? 1 : -1;
    var amp = narrow ? Math.min(vw * 0.14, 70) : Math.min(vw * 0.22, 300);
    var lift = Math.sin(Math.PI * e);
    var spin = reduce.matches || hi === lo ? 0 : dir * 360 * e;
    var x = s * amp;
    var rotY = -s * 18 + spin;
    var scale = 1 - lift * 0.08;
    phone.style.transform =
      "translate3d(" + x.toFixed(1) + "px," + (-lift * 40).toFixed(1) + "px,0) " +
      "rotateY(" + rotY.toFixed(2) + "deg) rotateX(" + (6 - lift * 4).toFixed(2) + "deg) " +
      "rotateZ(" + (-s * 2).toFixed(2) + "deg) scale(" + scale.toFixed(3) + ")";
    shadow.style.transform = "translateX(" + x.toFixed(1) + "px) scale(" + (1 - lift * 0.35).toFixed(3) + ")";
    shadow.style.opacity = (1 - lift * 0.6).toFixed(2);
    glare.style.setProperty("--glare", (50 + rotY * 1.2).toFixed(1) + "%");

    // The screen changes while the phone shows its back.
    var shown = Math.round(eased);
    if (shown !== current) {
      current = shown;
      for (var k = 0; k < screens.length; k++) {
        screens[k].classList.toggle("is-active", +screens[k].getAttribute("data-screen") === shown);
      }
    }

    for (var c = 0; c < captions.length; c++) {
      var d = eased - c;
      var op = clamp(1 - Math.abs(d) * 2.4, 0, 1);
      var el = captions[c];
      var y = -d * 60;
      if (narrow) {
        el.style.transform = "translate(-50%," + y.toFixed(1) + "px)";
      } else {
        // Text on the opposite side of the phone.
        var cx = -side(c) * Math.min(vw * 0.2, 280);
        el.style.transform = "translate(calc(-50% + " + cx.toFixed(1) + "px), calc(-50% + " + y.toFixed(1) + "px))";
      }
      el.style.opacity = op.toFixed(3);
      el.setAttribute("aria-hidden", op < 0.5 ? "true" : "false");
    }
  }

  function render() {
    ticking = false;
    var next = stepFromScroll();
    if (next !== target) {
      var idle = !animating && target === from;
      target = next;
      if (idle) requestAnimationFrame(tick);
    } else if (!animating) {
      draw();
    }
  }

  function request() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", request);
  target = from = stepFromScroll(); pos = from;
  draw();
})();
