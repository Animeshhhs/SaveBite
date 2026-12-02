/**
 * Runs the opening journey: Orbit, then Earth, then the page itself.
 * In orbit, a window in the middle shows the approach to Earth. Entering it
 * grows the window until the footage fills the screen and lands.
 */

const RADIUS = 90;
const FOCAL = 850;
const MIN_LOAD = 1300;
const LOAD_LIMIT = 9000;
const EARTH_TITLE_HOLD = 1700;

/** Where in the Earth footage the ground comes into view, and the regrade is complete. */
const GROUND_FROM = 0.6;
const GROUND_FULL = 0.76;

/** Turns the orange sunset into daylight: blue sky, green grass, brown soil. */
const EARTH_GRADE: [number, string][] = [
  [0, "#3f97d6"], [0.44, "#84c4ec"], [0.5, "#8ab4c4"],
  [0.535, "#75904f"], [0.68, "#66834a"], [0.78, "#7a6b4a"], [1, "#5f4f38"],
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

interface Options {
  root: HTMLElement;
  /** Switches the text to Earth. Pass true when the canvas changes in the same frame. */
  land: (sync: boolean) => void;
}

export function startJourney({ root, land }: Options) {
  const $ = <T extends Element>(selector: string) => root.querySelector(selector) as unknown as T;
  const stage = $<HTMLElement>(".stage");
  const portal = $<HTMLButtonElement>(".portal");
  const skip = $<HTMLButtonElement>(".journey-skip");
  const video = $<HTMLVideoElement>(".approach");
  const portalCanvas = $<HTMLCanvasElement>(".portal-canvas");
  const sceneCanvas = $<HTMLCanvasElement>(".scene-canvas");
  const count = $<HTMLElement>(".preloader-count");
  const countValue = $<HTMLElement>(".preloader-value");
  const logo = $<HTMLElement>(".floating-logo");
  const cursor = $<HTMLElement>(".custom-cursor");
  const orbit = $<HTMLElement>(".cursor-orbit");
  const ctx = portalCanvas.getContext("2d")!;
  const sceneCtx = sceneCanvas.getContext("2d")!;

  const body = document.body;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const abort = new AbortController();
  const { signal } = abort;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
    timers.add(id);
  };
  const wait = (ms: number) => new Promise<void>((resolve) => later(resolve, ms));
  const until = (target: EventTarget, events: string[], ms: number) =>
    new Promise<void>((resolve) => {
      events.forEach((e) => target.addEventListener(e, () => resolve(), { once: true, signal }));
      later(resolve, ms);
    });

  let busy = true;
  let arrived = false;
  let stageW = 1;
  let stageH = 1;
  let expansion = 0;
  let maskScale = 0;
  let hover = 0;
  let hovering = false;
  let targetX = 0, targetY = 0, rotX = 0, rotY = 0;
  let last = performance.now();
  let raf = 0;

  /** Skipping or leaving makes anything still in flight stop where it is. */
  const over = () => arrived || signal.aborted;

  const retrigger = (name: string) => {
    stage.classList.remove(name);
    void stage.offsetWidth;
    stage.classList.add(name);
  };

  const animate = (set: (v: number) => void, duration: number) =>
    new Promise<void>((resolve) => {
      if (reduced) { set(1); resolve(); return; }
      const start = performance.now();
      const tick = (now: number) => {
        if (over()) { resolve(); return; }
        const t = clamp01((now - start) / duration);
        set(ease(t));
        if (t < 1) requestAnimationFrame(tick);
        else resolve();
      };
      requestAnimationFrame(tick);
    });

  /* ---------- Drawing ---------- */

  const drawFrame = (context: CanvasRenderingContext2D, w: number, h: number) => {
    if (video.readyState < 2 || !video.videoWidth) return;
    const scale = Math.max(w / video.videoWidth, h / video.videoHeight);
    const dw = video.videoWidth * scale;
    const dh = video.videoHeight * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    context.drawImage(video, dx, dy, dw, dh);
    const strength = clamp01((video.currentTime / video.duration - GROUND_FROM) / (GROUND_FULL - GROUND_FROM));
    if (!strength) return;
    const grade = context.createLinearGradient(0, dy, 0, dy + dh);
    EARTH_GRADE.forEach(([at, colour]) => grade.addColorStop(at, colour));
    context.save();
    context.globalAlpha = strength * 0.92;
    context.globalCompositeOperation = "color";
    context.fillStyle = grade;
    context.fillRect(0, 0, w, h);
    // Lift dusk to daylight, mostly in the sky
    const light = context.createLinearGradient(0, dy, 0, dy + dh);
    light.addColorStop(0, "rgb(255 255 255 / .72)");
    light.addColorStop(0.5, "rgb(255 255 255 / .6)");
    light.addColorStop(1, "rgb(255 255 255 / .42)");
    context.globalAlpha = strength;
    context.globalCompositeOperation = "soft-light";
    context.fillStyle = light;
    context.fillRect(0, 0, w, h);
    context.restore();
  };

  /** Keeps the last frame as the backdrop for the page. */
  const freeze = () => {
    if (!video.videoWidth) return;
    sceneCanvas.width = video.videoWidth;
    sceneCanvas.height = video.videoHeight;
    drawFrame(sceneCtx, sceneCanvas.width, sceneCanvas.height);
    sceneCanvas.classList.add("is-visible");
  };

  const resize = () => {
    stageW = stage.clientWidth;
    stageH = stage.clientHeight;
    const d = Math.min(window.devicePixelRatio || 1, 2);
    portalCanvas.width = stageW * d;
    portalCanvas.height = stageH * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  };

  const tracePath = (cx: number, cy: number, w: number, h: number, radius: number, rx: number, ry: number) => {
    const r = Math.min(radius, w / 2, h / 2);
    const ax = (rx * Math.PI) / 180;
    const ay = (ry * Math.PI) / 180;
    const corners = [
      [w / 2 - r, -h / 2 + r, -0.5],
      [w / 2 - r, h / 2 - r, 0],
      [-w / 2 + r, h / 2 - r, 0.5],
      [-w / 2 + r, -h / 2 + r, 1],
    ];
    ctx.beginPath();
    for (const [ox, oy, from] of corners) {
      for (let i = 0; i <= 10; i++) {
        const a = Math.PI * (from + i / 20);
        const x = ox + Math.cos(a) * r;
        const y = oy + Math.sin(a) * r;
        const p = FOCAL / (FOCAL + x * Math.sin(ay) - y * Math.sin(ax));
        ctx.lineTo(cx + x * Math.cos(ay) * p, cy + y * Math.cos(ax) * p);
      }
    }
    ctx.closePath();
  };

  const draw = (now: number) => {
    if (over()) return;
    raf = requestAnimationFrame(draw);
    const dt = Math.min(40, now - last);
    last = now;
    const follow = Math.min(1, dt * 0.009);
    rotX += (targetX - rotX) * follow;
    rotY += (targetY - rotY) * follow;
    hover += ((hovering && !busy ? 1 : 0) - hover) * follow;

    ctx.clearRect(0, 0, stageW, stageH);
    const origin = stage.getBoundingClientRect();
    const rect = portal.getBoundingClientRect();
    const e = expansion;
    const scale = e ? 1 : maskScale * (1 + hover * 0.05);
    const w = (rect.width + (stageW - rect.width) * e) * scale;
    const h = (rect.height + (stageH - rect.height) * e) * scale;
    if (w <= 1 || h <= 1) return;
    const rectCx = rect.left - origin.left + rect.width / 2;
    const rectCy = rect.top - origin.top + rect.height / 2;

    ctx.save();
    tracePath(
      rectCx + (stageW / 2 - rectCx) * e,
      rectCy + (stageH / 2 - rectCy) * e,
      w, h, RADIUS * (1 - e) * scale, rotX * (1 - e), rotY * (1 - e),
    );
    ctx.clip();
    ctx.fillStyle = "#030303";
    ctx.fillRect(0, 0, stageW, stageH);
    // The footage stays locked to the screen, so the window moves over it.
    drawFrame(ctx, stageW, stageH);
    ctx.restore();
  };

  /* ---------- Stops ---------- */

  /** iOS will not paint a paused video to canvas until it has played once. */
  const prime = async () => {
    try {
      await video.play();
      video.pause();
      // Finish rewinding before the window opens: a seeking video paints nothing.
      const rewound = until(video, ["seeked", "error"], 1500);
      video.currentTime = 0;
      await rewound;
    } catch { /* Autoplay refused. Desktop browsers paint the first frame anyway. */ }
  };

  const openWindow = async () => {
    if (video.readyState < 2) await until(video, ["loadeddata", "error"], 4000);
    await prime();
    if (over()) return;
    retrigger("window-opening");
    later(() => retrigger("content-revealing"), 250);
    await animate((v) => { maskScale = v; }, 1050);
    busy = false;
  };

  /** Opens the page: unlocks scrolling and lets the map and header in. */
  const arrive = () => {
    if (over()) return;
    arrived = true;
    cancelAnimationFrame(raf);
    ctx.clearRect(0, 0, stageW, stageH);
    video.pause();
    stage.classList.remove("is-travelling");
    cursor.classList.remove("is-enter");
    land(false);
    body.classList.add("preload-complete", "arrived");
  };

  const travel = async () => {
    if (busy || over()) return;
    busy = true;
    targetX = targetY = 0;
    cursor.classList.remove("is-enter");
    stage.classList.remove("content-revealing", "window-opening");
    stage.classList.add("is-travelling");

    try {
      if (reduced) {
        video.currentTime = Math.max(0, video.duration - 0.05);
        await until(video, ["seeked", "error"], 4000);
      } else {
        video.playbackRate = 1.3;
        const ended = until(video, ["ended", "error"], 20000);
        await video.play();
        await animate((v) => { expansion = v; }, 1100);
        await ended;
      }
    } catch { /* Playback refused: land anyway rather than strand the visitor. */ }
    if (over()) return;

    freeze();
    expansion = 0;
    maskScale = 0;
    land(true);
    stage.classList.remove("is-travelling");
    retrigger("content-revealing");
    await wait(reduced ? 400 : EARTH_TITLE_HOLD);
    arrive();
  };

  /** Straight to the page, with the Earth landing as its backdrop. */
  const skipToMap = () => {
    if (over()) return;
    finishLoading(true);
    arrive();
    const seekToGround = () => {
      video.addEventListener("seeked", freeze, { once: true, signal });
      video.currentTime = Math.max(0, video.duration - 0.05);
    };
    if (video.readyState >= 1) seekToGround();
    else video.addEventListener("loadedmetadata", seekToGround, { once: true, signal });
  };

  /* ---------- Loading ---------- */

  let loaded = false;
  function finishLoading(quick = false) {
    if (loaded || signal.aborted) return;
    loaded = true;
    countValue.textContent = "100";
    count.classList.add("is-leaving");
    logo.classList.add("is-docked");
    body.classList.add("preload-complete");
    later(() => { count.hidden = true; }, 750);
    later(() => {
      logo.classList.add("is-settled");
      body.classList.add("logo-docked");
    }, quick ? 0 : 2000);
    if (!quick) void openWindow();
  }

  const load = () => {
    const start = performance.now();
    let ready = video.readyState >= 2;
    const markReady = () => { ready = true; };
    video.addEventListener("loadeddata", markReady, { signal });
    video.addEventListener("error", markReady, { signal });
    const tick = () => {
      if (loaded || signal.aborted) return;
      const elapsed = performance.now() - start;
      // Climbs steadily, waits at 90 for the footage, and never waits forever.
      const shown = clamp01(elapsed / MIN_LOAD) * (ready ? 100 : 90);
      countValue.textContent = String(Math.round(shown));
      if ((ready && elapsed >= MIN_LOAD) || elapsed > LOAD_LIMIT) finishLoading();
      else requestAnimationFrame(tick);
    };
    tick();
  };

  /* ---------- Pointer ---------- */

  let x = 0, y = 0, ox = 0, oy = 0, cursorRaf = 0;
  const cursorLoop = () => {
    cursorRaf = requestAnimationFrame(cursorLoop);
    ox += (x - ox) * 0.2;
    oy += (y - oy) * 0.2;
    cursor.style.transform = `translate3d(${x}px,${y}px,0)`;
    orbit.style.translate = `${ox - x}px ${oy - y}px`;
  };

  if (!reduced && matchMedia("(hover: hover) and (pointer: fine)").matches) {
    body.classList.add("has-cursor");
    cursorLoop();
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      if (!cursor.classList.contains("is-visible")) { ox = e.clientX; oy = e.clientY; }
      x = e.clientX;
      y = e.clientY;
      cursor.classList.add("is-visible");
      const target = e.target as Element;
      hovering = !!target.closest?.(".portal");
      cursor.classList.toggle("is-enter", hovering && !busy && !arrived);
      cursor.classList.toggle("is-marker", !!target.closest?.(".map-marker"));
      if (busy || arrived) return;
      targetY = (e.clientX / stageW - 0.5) * 37.4;
      targetX = (e.clientY / stageH - 0.5) * -33;
    }, { passive: true, signal });
    document.documentElement.addEventListener("pointerleave", () => {
      targetX = targetY = 0;
      hovering = false;
      cursor.classList.remove("is-visible");
    }, { signal });
  }

  /* ---------- Boot ---------- */

  portal.addEventListener("click", () => void travel(), { signal });
  skip.addEventListener("click", skipToMap, { signal });
  // Links to a section of this page need the page to be open before they scroll.
  document.addEventListener("click", (e) => {
    if ((e.target as Element).closest?.('a[href^="#"], a[href^="/#"]')) skipToMap();
  }, { capture: true, signal });

  const observer = new ResizeObserver(resize);
  observer.observe(stage);
  resize();
  raf = requestAnimationFrame(draw);

  if (location.hash) {
    skipToMap();
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  } else {
    load();
  }

  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(raf);
    cancelAnimationFrame(cursorRaf);
    timers.forEach((id) => clearTimeout(id));
    video.pause();
    body.classList.remove("preload-complete", "logo-docked", "arrived", "has-cursor");
    stage.classList.remove("is-travelling", "window-opening", "content-revealing");
    sceneCanvas.classList.remove("is-visible");
    count.classList.remove("is-leaving");
    count.hidden = false;
    logo.classList.remove("is-docked", "is-settled");
  };
}
