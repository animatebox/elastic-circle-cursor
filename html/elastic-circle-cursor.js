/**
 * AnimateBox.dev — Elastic Circle Cursor (HTML/JS)
 * https://animatebox.dev
 *
 * Soft-follow ring that stretches and rotates with pointer velocity.
 * No dependencies.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

const DEFAULTS = {
  size: 40,
  color: "#ffffff",
  borderWidth: 1,
  dotSize: 5,
  speed: 0.17,
  velocityScale: 4,
  maxVelocity: 150,
  maxStretch: 0.5,
  angleThreshold: 20,
  hideNativeCursor: true,
};

/**
 * @param {HTMLElement | string} target Root element or selector
 * @param {Partial<typeof DEFAULTS>} options
 * @returns {{ destroy: () => void; setOptions: (next: object) => void }}
 */
function createElasticCircleCursor(target, options = {}) {
  const root =
    typeof target === "string" ? document.querySelector(target) : target;

  if (!root) {
    throw new Error("createElasticCircleCursor: root element not found");
  }

  const opts = { ...DEFAULTS, ...options };

  const layer = document.createElement("div");
  layer.className = "ab-elastic-circle-cursor";
  layer.dataset.animatebox = "elastic-circle-cursor";
  layer.dataset.abBrand = "AnimateBox.dev";
  layer.setAttribute("aria-hidden", "true");

  const circle = document.createElement("div");
  circle.className = "ab-elastic-circle-cursor__circle";

  const dot = document.createElement("div");
  dot.className = "ab-elastic-circle-cursor__dot";

  layer.append(circle, dot);
  root.appendChild(layer);

  applyTheme();

  const mouse = { x: 0, y: 0 };
  const previousMouse = { x: 0, y: 0 };
  const pos = { x: 0, y: 0 };
  let currentScale = 0;
  let currentAngle = 0;
  let visible = false;
  let primed = false;
  let raf = 0;
  let reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function applyTheme() {
    layer.style.setProperty("--ab-ecc-size", `${opts.size}px`);
    layer.style.setProperty("--ab-ecc-color", opts.color);
    layer.style.setProperty("--ab-ecc-border-width", `${opts.borderWidth}px`);
    layer.style.setProperty("--ab-ecc-dot-size", `${opts.dotSize}px`);
    document.documentElement.dataset.abEccHideCursor = opts.hideNativeCursor
      ? "true"
      : "false";
  }

  function onMove(event) {
    const point = "touches" in event ? event.touches[0] : event;
    if (!point) return;

    mouse.x = point.clientX;
    mouse.y = point.clientY;

    if (!primed) {
      pos.x = mouse.x;
      pos.y = mouse.y;
      previousMouse.x = mouse.x;
      previousMouse.y = mouse.y;
      primed = true;
    }

    if (!visible) {
      visible = true;
      layer.classList.add("is-visible");
    }
  }

  function onLeave() {
    visible = false;
    layer.classList.remove("is-visible");
  }

  function tick() {
    if (visible) {
      if (reducedMotion) {
        pos.x = mouse.x;
        pos.y = mouse.y;
        previousMouse.x = mouse.x;
        previousMouse.y = mouse.y;
        currentScale = 0;
        const snap = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        circle.style.transform = snap;
        dot.style.transform = snap;
      } else {
        const speed = opts.speed;

        pos.x += (mouse.x - pos.x) * speed;
        pos.y += (mouse.y - pos.y) * speed;
        const translateTransform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;

        const deltaMouseX = mouse.x - previousMouse.x;
        const deltaMouseY = mouse.y - previousMouse.y;
        previousMouse.x = mouse.x;
        previousMouse.y = mouse.y;

        const mouseVelocity = Math.min(
          Math.sqrt(deltaMouseX ** 2 + deltaMouseY ** 2) * opts.velocityScale,
          opts.maxVelocity
        );
        const scaleValue = (mouseVelocity / opts.maxVelocity) * opts.maxStretch;
        currentScale += (scaleValue - currentScale) * speed;
        const scaleTransform = `scale(${1 + currentScale}, ${1 - currentScale})`;

        const angle = (Math.atan2(deltaMouseY, deltaMouseX) * 180) / Math.PI;
        if (mouseVelocity > opts.angleThreshold) {
          currentAngle = angle;
        }
        const rotateTransform = `rotate(${currentAngle}deg)`;

        // Ring stretches/rotates; center dot stays circular at the same point.
        circle.style.transform = `${translateTransform} ${rotateTransform} ${scaleTransform}`;
        dot.style.transform = translateTransform;
      }
    }

    raf = window.requestAnimationFrame(tick);
  }

  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onMotion = (event) => {
    reducedMotion = event.matches;
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("touchmove", onMove, { passive: true });
  window.addEventListener("pointerleave", onLeave);
  media.addEventListener?.("change", onMotion);
  raf = window.requestAnimationFrame(tick);

  return {
    setOptions(next = {}) {
      Object.assign(opts, next);
      applyTheme();
    },
    destroy() {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      media.removeEventListener?.("change", onMotion);
      delete document.documentElement.dataset.abEccHideCursor;
      layer.remove();
    },
  };
}

/* Classic script — works under file:// (ES modules do not). */
globalThis.createElasticCircleCursor = createElasticCircleCursor;
