// The hero illustration: two comps are selected, File > Comp Eject… is
// chosen, their dependencies light up, and the new project folder fills in.
// Every animated element carries data-<key>="<seconds>"; frame(t) turns that
// into a 0..1 CSS variable --<key>, which the stylesheet maps to opacity,
// colour or a reveal. Without JavaScript the variables default to 1, so the
// finished state shows.
(() => {
    const root = document.getElementById("illo");
    if (!root) return;
    const btn = document.getElementById("illo-toggle");
    const LOOP = 10;      // seconds
    const FINAL = 7.6;    // the finished state (reduced motion, share image)
    const FADE_AT = 9.1, FADE_LEN = 0.7, RAMP = 0.35;
    const KEYS = ["in", "sel", "use", "dim", "gone", "press", "draw"];
    const els = [...root.querySelectorAll(KEYS.map((k) => `[data-${k}]`).join(","))];
    const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3));

    const frame = (t) => {
        const out = t < FADE_AT ? 1 : Math.max(0, 1 - (t - FADE_AT) / FADE_LEN);
        for (const el of els) {
            for (const k of KEYS) {
                const at = el.dataset[k];
                if (at !== undefined) el.style.setProperty("--" + k, (ease((t - at) / RAMP) * out).toFixed(3));
            }
        }
    };

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = reduce ? FINAL : 0, playing = !reduce, last = null;
    const tick = (now) => {
        if (!playing) { last = null; return; }
        if (last !== null) t = (t + Math.min(0.1, (now - last) / 1000)) % LOOP;
        last = now;
        frame(t);
        requestAnimationFrame(tick);
    };
    const sync = () => {
        if (!btn) return;
        btn.classList.toggle("paused", !playing);
        btn.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    };
    if (btn) {
        btn.addEventListener("click", () => {
            playing = !playing;
            sync();
            if (playing) requestAnimationFrame(tick);
        });
    }
    frame(t);
    sync();
    if (playing) requestAnimationFrame(tick);

    // For the share-image renderer (tools/shots): stop and show one moment.
    window.ILLO = { LOOP, FINAL, show: (s) => { playing = false; sync(); frame(s); } };
})();
