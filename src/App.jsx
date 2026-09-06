import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import {
  ArrowUpRight,
  ChartNoAxesColumn,
  Check,
  ChevronRight,
  Database,
  Menu,
  Navigation,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Workflow,
  X,
} from "lucide-react";

import {
  faYoutube,
} from "@fortawesome/free-brands-svg-icons";
import { faEnvelope } from "@fortawesome/free-solid-svg-icons";

import { mercorPaths } from "./mercorPaths";

const ProfessionPhysics = lazy(() => import("./ProfessionPhysics"));
const EditorialCollage = lazy(() => import("./EditorialCollage"));
const LivingMosaic = lazy(() => import("./LivingMosaic"));
const RotatingLogo = lazy(() => import("./RotatingLogo"));
const Blueprint = lazy(() => import("./Blueprint"));

const FONT_LOADERS = {
  inter: () => import("@fontsource-variable/inter/opsz.css"),
  "inter-display": () => import("@fontsource-variable/inter/opsz.css"),
  geist: () => import("@fontsource-variable/geist/wght.css"),
  lora: () => import("@fontsource-variable/lora"),
  petrona: () => import("@fontsource-variable/petrona"),
  "eb-garamond": () => import("@fontsource-variable/eb-garamond"),
  "zilla-slab": () => import("@fontsource/zilla-slab"),
  cambo: () => import("@fontsource/cambo"),
  "goudy-bookletter": () => import("@fontsource/goudy-bookletter-1911"),
  karma: () => import("@fontsource/karma"),
  "crimson-pro": () => import("@fontsource-variable/crimson-pro"),
  spectral: () => import("@fontsource/spectral"),
};

/* Lucide ships no brand icons, so the marks come from Font Awesome's brand set
   (CC-BY-4.0). Each carries its own viewBox, hence the per-icon width/height.
   Brand marks are solid by nature - an outlined X or LinkedIn would misstate
   the logo - so the envelope is Font Awesome's solid one too, keeping the whole
   row one weight from one set. */
function BrandGlyph({ icon }) {
  const [w, h, , , path] = icon.icon;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      aria-hidden="true"
      fill="currentColor"
      stroke="none"
    >
      <path d={path} />
    </svg>
  );
}

// Official product destinations, checked September 6, 2026. See CONTENT-SOURCES.md.
const HACKERRANK = "https://www.hackerrank.com";
const CHAKRA = "https://www.chakra.sh";
const WORK = `${HACKERRANK}/auth/signup`;
const CONTACT = `${HACKERRANK}/request-demo`;
const LOGIN = `${HACKERRANK}/access-account`;

gsap.registerPlugin(ScrollTrigger, SplitText);

function ThemeController() {
  useEffect(() => {
    const root = document.documentElement;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let isTransitioning = false;

    const applyTheme = (theme) => {
      root.dataset.theme = theme;
      root.style.colorScheme = theme;
      themeColor?.setAttribute("content", theme === "dark" ? "#0d0d0d" : "#ffffff");
      try {
        localStorage.setItem("hackerrank-theme", theme);
      } catch {
        // The keyboard toggle still works when storage is unavailable.
      }
    };

    const transitionTheme = (theme) => {
      if (isTransitioning || root.dataset.theme === theme) return;

      if (reduceMotion.matches) {
        applyTheme(theme);
        return;
      }

      isTransitioning = true;

      if (typeof document.startViewTransition === "function") {
        const transition = document.startViewTransition(() => applyTheme(theme));
        transition.finished.finally(() => {
          isTransitioning = false;
        });
        return;
      }

      gsap
        .timeline({
          onComplete: () => {
            isTransitioning = false;
          },
        })
        .to(document.body, {
          opacity: 0.9,
          duration: 0.18,
          ease: "power1.inOut",
        })
        .add(() => applyTheme(theme))
        .to(document.body, {
          opacity: 1,
          duration: 0.34,
          ease: "power1.out",
        });
    };

    const onKeyDown = (event) => {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (
        event.key.toLowerCase() !== "d" ||
        event.repeat ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isEditing
      )
        return;

      transitionTheme(root.dataset.theme === "dark" ? "light" : "dark");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      gsap.killTweensOf(document.body);
      gsap.set(document.body, { clearProps: "opacity" });
    };
  }, []);

  return null;
}

function RevealAnimations() {
  useLayoutEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const splits = [];
    const metricFinals = [];
    const context = gsap.context(() => {
      const heroHeading = document.querySelector(".home-hero-heading");

      if (heroHeading) {
        splits.push(
          SplitText.create(heroHeading, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.lines, {
                yPercent: 105,
                autoAlpha: 0,
                duration: 0.65,
                stagger: 0.08,
                delay: 0.08,
                ease: "power3.out",
              });
            },
          }),
        );
      }

      gsap.from(".home-hero-supporting > *", {
        y: 16,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.08,
        delay: 0.12,
        ease: "power2.out",
      });

      gsap.from(".home-hero-card", {
        y: 20,
        autoAlpha: 0,
        duration: 0.5,
        stagger: 0.065,
        delay: 0.16,
        ease: "power2.out",
      });

      document
        .querySelectorAll(".experts-lede > h2, .section-heading")
        .forEach((heading) => {
          splits.push(
            SplitText.create(heading, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit(self) {
                return gsap.from(self.lines, {
                  yPercent: 100,
                  autoAlpha: 0,
                  duration: 0.82,
                  stagger: 0.065,
                  ease: "power3.out",
                  scrollTrigger: {
                    trigger: heading,
                    start: "top 86%",
                    once: true,
                  },
                });
              },
            }),
          );
        });

      // Section rules draw in from the left as each section enters. The tween
      // drives --rule-scale, which the ::before hairline reads; GSAP cannot
      // touch a pseudo-element directly, and a border cannot be scaled at all.
      document
        .querySelectorAll(
          ".expert-stories, .experts-overview, .apex-overview, .enterprise-overview, .blog-overview, .press-overview, .get-started, .site-footer",
        )
        .forEach((section) => {
          gsap.fromTo(
            section,
            { "--rule-scale": 0 },
            {
              "--rule-scale": 1,
              duration: 0.9,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: section,
                start: "top 92%",
                once: true,
              },
            },
          );
        });

      const revealGroups = [
        [".experts-intro-row", ".experts-overview-intro, .eyebrow"],
        // The video and the roles list share a row, so they reveal together -
        // animating one and not the other reads as a glitch.
        [".experts-showcase-row", ".experts-video, .latest-roles"],
        [".apex-grid", ".apex-board"],
        [".enterprise-grid", ".enterprise-track"],
        [".blog-grid", ".blog-card"],
        [".footer-columns", ".footer-column"],
      ];

      revealGroups.forEach(([triggerSelector, itemSelector]) => {
        const trigger = document.querySelector(triggerSelector);
        if (!trigger) return;

        gsap.from(trigger.querySelectorAll(itemSelector), {
          y: 18,
          autoAlpha: 0,
          duration: 0.68,
          stagger: 0.06,
          ease: "power2.out",
          scrollTrigger: {
            trigger,
            start: "top 88%",
            once: true,
          },
        });
      });

      // The bars carry the section's numbers, so they draw in from the left
      // rather than arriving at full length. Per board, not per grid, so each
      // one runs its own stagger as it comes into view; scaleX rather than
      // width so the growth never triggers layout.
      document.querySelectorAll(".apex-board").forEach((board) => {
        const fills = board.querySelectorAll(".apex-bar > i");
        if (!fills.length) return;

        gsap.from(fills, {
          scaleX: 0,
          duration: 0.85,
          stagger: 0.09,
          // Trails the board's own fade by a beat, so the bars read as
          // filling in after the row lands rather than with it.
          delay: 0.18,
          ease: "power2.out",
          scrollTrigger: {
            trigger: board,
            start: "top 88%",
            once: true,
          },
        });
      });

      document
        .querySelectorAll(".stat-value, .expert-proof-value")
        .forEach((metric, index) => {
          // Read the pristine value, never whatever a previous run left behind:
          // the counter rewrites textContent, so re-reading the DOM after a
          // remount latches onto "$0/hr" and then animates to zero.
          const finalText =
            metric.dataset.metricFinal ?? metric.textContent.trim();
          metric.dataset.metricFinal = finalText;
          const parts = finalText.match(/^([^\d]*)([\d,.]+)(.*)$/);
          if (!parts) return;

          const [, prefix, numericText, suffix] = parts;
          const targetValue = Number(numericText.replaceAll(",", ""));
          if (!Number.isFinite(targetValue)) return;

          metricFinals.push([metric, finalText]);
          const counter = { value: 0 };
          const timeline = gsap.timeline({
            delay: index * 0.055,
            scrollTrigger: {
              trigger: metric,
              start: "top 88%",
              once: true,
            },
          });

          timeline
            .fromTo(
              metric,
              {
                y: 18,
                autoAlpha: 0,
                clipPath: "inset(0 0 100% 0)",
              },
              {
                y: 0,
                autoAlpha: 1,
                clipPath: "inset(0 0 0% 0)",
                duration: 0.72,
                ease: "power3.out",
              },
              0,
            )
            .to(
              counter,
              {
                value: targetValue,
                duration: 1.05,
                ease: "power2.out",
                onUpdate() {
                  metric.textContent = `${prefix}${Math.round(counter.value)}${suffix}`;
                },
                onComplete() {
                  metric.textContent = finalText;
                },
              },
              0,
            );
        });

      [
        [".apex-overview", ".apex-lede-support"],
        [".enterprise-overview", ".apex-lede-support"],
        [".blog-overview", ".blog-heading-support"],
      ].forEach(([triggerSelector, itemSelector]) => {
        const trigger = document.querySelector(triggerSelector);
        const item = trigger?.querySelector(itemSelector);
        if (!trigger || !item) return;

        gsap.from(item, {
          y: 16,
          autoAlpha: 0,
          duration: 0.68,
          ease: "power2.out",
          scrollTrigger: {
            trigger,
            start: "top 84%",
            once: true,
          },
        });
      });
    });

    document.fonts?.ready.then(() => ScrollTrigger.refresh());

    return () => {
      splits.forEach((split) => split.revert());
      // revert() rewinds the counter tween to 0 and fires its onUpdate, so the
      // text has to be restored after it rather than before.
      context.revert();
      metricFinals.forEach(([metric, finalText]) => {
        metric.textContent = finalText;
      });
    };
  }, []);

  return null;
}

function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      anchors: true,
      autoRaf: true,
      lerp: 0.085,
      smoothWheel: true,
      stopInertiaOnNavigate: true,
      syncTouch: false,
    });

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // Arriving at the last pixel under momentum reverses part of that momentum
    // instead of dead-stopping, then a damped spring pulls the page back down
    // onto the end - a collision with a wall, not a rubber band. It is the
    // scroll position that moves, so nothing beyond the end of the page is ever
    // exposed and the footer stays put against the viewport edge.
    const RESTITUTION = 0.42; // share of impact speed sent back up
    const STIFFNESS = 0.12; // pull back toward the end, per frame
    const DAMPING = 0.84; // energy kept per frame
    const MIN_IMPACT = 4; // gentle arrivals just stop, they do not bounce
    const MAX_IMPACT = 130; // a very fast flick bounces no harder than this
    const IDLE_BAND = 40; // px from the end inside which a run cannot be reset

    let bouncing = false;
    let frame = 0;
    let peakSpeed = 0;

    const endBounce = (limit) => {
      cancelAnimationFrame(frame);
      bouncing = false;
      window.scrollTo(0, limit);
      lenis.start();
    };

    const bounce = (limit, impact) => {
      bouncing = true;
      // Lenis is parked while the spring drives the scroll, so the two are
      // never writing a scroll position in the same frame.
      lenis.stop();

      let pos = limit;
      let velocity = -Math.min(impact, MAX_IMPACT) * RESTITUTION;

      const step = () => {
        velocity = (velocity + (limit - pos) * STIFFNESS) * DAMPING;
        pos = Math.min(pos + velocity, limit);

        if (Math.abs(velocity) < 0.1 && limit - pos < 0.5) {
          endBounce(limit);
          return;
        }

        window.scrollTo(0, pos);
        frame = requestAnimationFrame(step);
      };

      frame = requestAnimationFrame(step);
    };

    // Only an upward flick takes control back. Aborting on any wheel event at
    // all would kill the bounce instantly, because a trackpad keeps emitting
    // momentum wheel events for a while after the fingers lift - the very
    // flick that caused the collision would cancel it on the next frame.
    const onWheel = (event) => {
      if (bouncing && event.deltaY < 0) endBounce(lenis.limit);
    };

    const onScroll = ({ scroll, limit, velocity }) => {
      if (reduceMotion || bouncing) return;

      // Lenis eases into its target, so by the time the page is against the
      // end it is crawling - roughly 0.1px a frame, no matter how hard the
      // flick was. The impact is therefore the fastest the page travelled on
      // the way in, held for the whole run rather than for a fixed window:
      // easing in from a hard flick takes about 1.3s, so a timed memory
      // expires mid-approach and keeps downgrading the peak to the current
      // crawl, which is why nothing ever bounced.
      const remaining = limit - scroll;
      if (remaining > IDLE_BAND && velocity < 0.4) peakSpeed = 0;
      if (velocity > peakSpeed) peakSpeed = velocity;

      if (remaining <= 1 && peakSpeed > MIN_IMPACT) {
        const impact = peakSpeed;
        peakSpeed = 0;
        bounce(limit, impact);
      }
    };

    lenis.on("scroll", onScroll);
    window.addEventListener("wheel", onWheel, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", onWheel);
      lenis.off("scroll", onScroll);
      lenis.destroy();
    };
  }, []);

  return null;
}

const HEADER_TABS = [
  { label: "Products", href: "#products" },
  { label: "Solutions", href: "#skills" },
  { label: "Resources", href: "#resources" },
  { label: "Pricing", href: `${HACKERRANK}/work/pricing` },
  { label: "Human Data", href: `${HACKERRANK}/astra` },
];

const HEADER_ACTIONS = [
  { label: "Log In", href: LOGIN, className: "header-login-link" },
  { label: "Request Demo", href: CONTACT, className: "header-login-button" },
  { label: "Try for free", href: `${HACKERRANK}/work/free-trial`, className: "header-login-button header-signup-button" },
];

const FONT_OPTIONS = [
  { key: "sf-pro", label: "SF Pro" },
  { key: "suisse", label: "Suisse Intl" },
  { key: "aktiv-grotesk", label: "Aktiv Grotesk" },
  { key: "amiamie", label: "Amiamie" },
  { key: "apfel-grotezk", label: "Apfel Grotezk" },
  { key: "supreme", label: "Supreme" },
  { key: "inter", label: "Inter" },
  { key: "inter-display", label: "Inter Display" },
  { key: "geist", label: "Geist" },
  // Serifs. Only Lora is bundled; the rest resolve from the viewer's own
  // installed copies and fall back to a generic serif when absent - see
  // SOURCES.md for why each one is or is not shipped.
  { key: "mackinac", label: "Mackinac" },
  { key: "gelica", label: "Gelica" },
  { key: "lora", label: "Lora" },
  { key: "romie", label: "Romie" },
  { key: "american-typewriter", label: "American Typewriter" },
  { key: "loretta", label: "Loretta" },
  { key: "louize", label: "Louize" },
  { key: "baskerville", label: "Baskerville" },
  { key: "petrona", label: "Petrona" },
  { key: "remark", label: "Remark" },
  { key: "paragon", label: "Paragon" },
  { key: "meta-old-french", label: "Meta Old French" },
  { key: "superior-serif", label: "Superior Serif" },
  { key: "zilla-slab", label: "Zilla Slab" },
  { key: "spectral", label: "Spectral" },
  { key: "junicode", label: "Junicode" },
  { key: "eb-garamond", label: "EB Garamond" },
  { key: "cambo", label: "Cambo" },
  { key: "goudy-bookletter", label: "Goudy Bookletter" },
  { key: "recoleta", label: "Recoleta" },
  { key: "gambarino", label: "Gambarino" },
  { key: "karma", label: "Karma" },
  { key: "crimson-pro", label: "Crimson Pro" },
  { key: "lastik", label: "Lastik" },
  { key: "cooper-bt", label: "Cooper BT" },
  { key: "mondia-light", label: "Mondia Light" },
  { key: "verona-serial-light", label: "Verona Serial Light" },
];

function FontSwitcher() {
  const [isVisible, setIsVisible] = useState(false);
  const dismissTimer = useRef(null);
  const [activeFont, setActiveFont] = useState(() => {
    if (typeof window === "undefined") return 0;
    try {
      const saved = window.localStorage.getItem("mercor-typeface");
      const savedIndex = FONT_OPTIONS.findIndex(({ key }) => key === saved);
      return savedIndex >= 0 ? savedIndex : 0;
    } catch {
      return 0;
    }
  });

  const cycleFont = () => {
    setIsVisible(true);
    setActiveFont((current) => (current + 1) % FONT_OPTIONS.length);
    window.clearTimeout(dismissTimer.current);
    dismissTimer.current = window.setTimeout(() => {
      setIsVisible(false);
    }, 2200);
  };

  useEffect(
    () => () => {
      window.clearTimeout(dismissTimer.current);
    },
    [],
  );

  useEffect(() => {
    const selected = FONT_OPTIONS[activeFont];
    let cancelled = false;
    const applyTypeface = async () => {
      try {
        await FONT_LOADERS[selected.key]?.();
      } catch {
        // Keep the existing face if an optional font cannot be downloaded.
        return;
      }
      if (!cancelled) document.documentElement.dataset.typeface = selected.key;
    };
    applyTypeface();
    try {
      window.localStorage.setItem("mercor-typeface", selected.key);
    } catch {
      // The switcher still works when storage is unavailable.
    }
    return () => {
      cancelled = true;
    };
  }, [activeFont]);

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (
        event.key.toLowerCase() === "f" &&
        !event.repeat &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !isEditing
      ) {
        event.preventDefault();
        cycleFont();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const current = FONT_OPTIONS[activeFont];

  return (
    <div
      className={`font-switcher${isVisible ? " is-visible" : ""}`}
      aria-hidden={!isVisible}
    >
      <button
        type="button"
        onClick={cycleFont}
        aria-label={`Current font: ${current.label}. Activate or press F to use the next font.`}
        title="Press F to cycle fonts"
      >
        F
      </button>
      <span className="font-switcher-name" aria-live="polite">
        {current.label}
      </span>
      <span className="font-switcher-count" aria-hidden="true">
        {activeFont + 1}/{FONT_OPTIONS.length}
      </span>
    </div>
  );
}

function LogoMark() {
  return <span className="logo-mark" aria-hidden="true"><img className="hr-logo-light" src="/assets/HR_logo-light.svg" alt="" /><img className="hr-logo-dark" src="/assets/HR_logo.svg" alt="" /></span>;
}

function Brand({ light = false }) {
  return (
    <a
      className={`brand${light ? " brand-light" : ""}`}
      href="#top"
      aria-label="HackerRank home"
    >
      <LogoMark />
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerVisible, setHeaderVisible] = useState(true);
  const lastScrollY = useRef(0);
  const scrollDirection = useRef(0);
  const scrollDistance = useRef(0);
  const scrollFrame = useRef(0);
  const progressRef = useRef(null);

  useEffect(() => {
    const updateHeader = () => {
      scrollFrame.current = 0;

      const currentScrollY = Math.max(window.scrollY, 0);
      const scrollDelta = currentScrollY - lastScrollY.current;

      // Scroll progress. Written straight to the node - putting a value that
      // changes every frame into state would re-render the whole header.
      if (progressRef.current) {
        const span =
          document.documentElement.scrollHeight - window.innerHeight;
        const ratio = span > 0 ? Math.min(currentScrollY / span, 1) : 0;
        progressRef.current.style.transform = `scaleX(${ratio})`;
      }

      setScrolled(currentScrollY > 32);

      if (menuOpen || currentScrollY <= 32) {
        setHeaderVisible(true);
        scrollDirection.current = 0;
        scrollDistance.current = 0;
      } else if (Math.abs(scrollDelta) >= 0.5) {
        const nextDirection = scrollDelta > 0 ? 1 : -1;

        if (nextDirection !== scrollDirection.current) {
          scrollDirection.current = nextDirection;
          scrollDistance.current = 0;
        }

        scrollDistance.current += Math.abs(scrollDelta);

        // A little hysteresis keeps tiny trackpad and Lenis corrections from
        // repeatedly reversing the header while its transition is in flight.
        if (nextDirection > 0 && scrollDistance.current >= 16) {
          setHeaderVisible(false);
        } else if (nextDirection < 0 && scrollDistance.current >= 10) {
          setHeaderVisible(true);
        }
      }

      lastScrollY.current = currentScrollY;
    };
    const onScroll = () => {
      if (!scrollFrame.current) {
        scrollFrame.current = window.requestAnimationFrame(updateHeader);
      }
    };
    const onKey = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    lastScrollY.current = window.scrollY;
    updateHeader();
    window.addEventListener("scroll", onScroll, { passive: true });
    // Resizing changes the scrollable span, so the progress ratio goes stale
    // until the next scroll without this.
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("keydown", onKey);
      window.cancelAnimationFrame(scrollFrame.current);
      scrollFrame.current = 0;
    };
  }, [menuOpen]);

  // Type "mercor" anywhere and the monogram springs. A rolling buffer rather
  // than an index, so a mistyped run self-corrects on the next keystroke
  // instead of needing to start over.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const SEQUENCE = "mercor";
    let buffer = "";

    const onKeyDown = (event) => {
      const target = event.target;
      const isEditing =
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

      if (isEditing || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key.length !== 1) return;

      buffer = (buffer + event.key.toLowerCase()).slice(-SEQUENCE.length);
      if (buffer !== SEQUENCE) return;
      buffer = "";

      const mark = document.querySelector(".brand .logo-mark");
      // Ignore a re-trigger mid-performance: restarting the timeline reads as a
      // stutter, and the anticipation dip would fire from a half-sprung state.
      if (!mark || gsap.isTweening(mark)) return;

      gsap
        .timeline()
        .to(mark, {
          scale: 0.84,
          rotate: -7,
          duration: 0.15,
          ease: "power2.in",
        })
        .to(mark, {
          scale: 1,
          rotate: 0,
          duration: 1.1,
          ease: "elastic.out(1, 0.42)",
        });
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      const mark = document.querySelector(".brand .logo-mark");
      if (mark) {
        gsap.killTweensOf(mark);
        gsap.set(mark, { clearProps: "transform" });
      }
    };
  }, []);

  return (
    <>
    <div className="scroll-progress" aria-hidden="true">
      <i ref={progressRef} />
    </div>
    <header
      className={`site-header${scrolled ? " is-scrolled" : ""}${headerVisible ? "" : " is-hidden"}${menuOpen ? " menu-open" : ""}`}
      onFocus={() => setHeaderVisible(true)}
    >
      <div className="header-inner page-width">
        <Brand />
        <nav className="desktop-nav primary-nav category-nav" aria-label="Main navigation">
          {HEADER_TABS.map((tab) => (
            <a className="nav-tab" href={tab.href} key={tab.label}>
              {tab.label}
              <span className="nav-chevron" aria-hidden="true" />
            </a>
          ))}
        </nav>
        <nav className="desktop-nav secondary-nav" aria-label="Quick links">
          {HEADER_ACTIONS.map(({ label, href, className }) => (
            <a className={className} href={href} key={label}>
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <button
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? "Close" : "Menu"}
          <span aria-hidden="true">
            {menuOpen ? <X /> : <Menu />}
          </span>
        </button>
      </div>
      <nav
        id="mobile-nav"
        className="mobile-nav page-width"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        {[
          ...HEADER_TABS.map(({ label, href }) => [label, href]),
          ...HEADER_ACTIONS.map(({ label, href }) => [label, href]),
        ].map(([label, href]) => (
          <a key={label} href={href} onClick={() => setMenuOpen(false)}>
            {label}
            <span><ArrowUpRight aria-hidden="true" /></span>
          </a>
        ))}
      </nav>
    </header>
    </>
  );
}



function PersonaGradientStops() {
  return (
    <>
      <stop className="persona-tone-light" />
      <stop className="persona-tone-base" offset=".52" />
      <stop className="persona-tone-deep" offset="1" />
    </>
  );
}

function PersonaMark({ type }) {
  if (type === "experts") {
    return (
      <svg className="persona-mark" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="experts-fill" x1="5" y1="4" x2="27" y2="28" gradientUnits="userSpaceOnUse">
            <PersonaGradientStops />
          </linearGradient>
        </defs>
        <g fill="url(#experts-fill)">
          <path d="M4 4h12v12C9.37 16 4 10.63 4 4Z" />
          <path d="M28 4v12H16C16 9.37 21.37 4 28 4Z" />
          <path d="M28 28H16V16c6.63 0 12 5.37 12 12Z" />
          <path d="M4 28V16h12c0 6.63-5.37 12-12 12Z" />
        </g>
      </svg>
    );
  }

  if (type === "labs") {
    return (
      <svg className="persona-mark" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="labs-fill" x1="6" y1="5" x2="27" y2="28" gradientUnits="userSpaceOnUse">
            <PersonaGradientStops />
          </linearGradient>
        </defs>
        <g fill="url(#labs-fill)">
          <circle cx="11" cy="11" r="7" />
          <circle cx="21" cy="11" r="7" />
          <circle cx="11" cy="21" r="7" />
          <circle cx="21" cy="21" r="7" />
        </g>
      </svg>
    );
  }

  if (type === "companies") {
    return (
      <svg className="persona-mark" viewBox="0 0 32 32" aria-hidden="true">
        <defs>
          <linearGradient id="companies-fill" x1="5" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
            <PersonaGradientStops />
          </linearGradient>
        </defs>
        <g fill="url(#companies-fill)">
          <rect x="10" y="3" width="12" height="7" />
          <rect x="3" y="10" width="7" height="12" />
          <rect x="22" y="10" width="7" height="12" />
          <rect x="10" y="22" width="12" height="7" />
        </g>
      </svg>
    );
  }

  return (
    <svg className="persona-mark" viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="enterprises-fill" x1="5" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <PersonaGradientStops />
        </linearGradient>
      </defs>
      <g fill="url(#enterprises-fill)">
        <path d="M9 5v22C3.7 23.2 3.7 8.8 9 5Z" opacity=".34" />
        <path d="M17 5v22C8.4 23.2 8.4 8.8 17 5Z" opacity=".68" />
        <path d="M28 5v22C14.7 25.8 14.7 6.2 28 5Z" />
      </g>
    </svg>
  );
}
function Hero() {
  const paths = [
    { mark: "enterprises", eyebrow: "Developers", title: "Build your skills", description: "Practice coding and prepare for your next opportunity", href: WORK },
    { mark: "companies", eyebrow: "Chakra", title: "Meet your AI interviewer", description: "Explore what candidates know through adaptive conversations", href: "#chakra" },
    { mark: "experts", eyebrow: "Hiring teams", title: "Hire with confidence", description: "Evaluate coding ability in work that reflects your role", href: "#products" },
    { mark: "labs", eyebrow: "Organizations", title: "Grow your team", description: "Develop the skills your business needs next", href: "#skills" },
  ];


  return (
    <section className="home-hero" aria-labelledby="hero-heading">
      <div className="home-hero-inner">
        <div className="home-hero-top">
          <h1 className="home-hero-heading" id="hero-heading">
            HackerRank helps you hire and grow the people building what’s next.
          </h1>
          <div className="home-hero-supporting">
            <p>
              Discover developer potential, assess real skills, and help your
              teams thrive as software development evolves with AI.
            </p>
            <a
              className="home-hero-supporting-link"
              href={CONTACT}
            >
              Request a demo <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <nav className="home-hero-grid" aria-label="Choose your path">
          {paths.map(({ mark, eyebrow, title, description, href }) => (
            <a className="home-hero-card" href={href} key={title}>
              <span className="home-hero-card-eyebrow">
                <PersonaMark type={mark} />
                <span>{eyebrow}</span>
              </span>
              <span className="home-hero-card-title">
                {title}
                <span aria-hidden="true"><ChevronRight /></span>
              </span>
              <span className="home-hero-card-description">{description}</span>
            </a>
          ))}
        </nav>
      </div>
    </section>
  );
}



const expertStats = [
  ["Adaptive", "Conversations"],
  ["Built in", "Integrity checks"],
  ["Evidence", "Reports"],
];

const latestRoles = [
  ["Forward Deployed Engineer", "Engineering", "Try interview", `${CHAKRA}/interviewer/1enskc0p2qs/session`],
  ["AI Engineer", "Engineering", "Try interview", `${CHAKRA}/interviewer/55gii6886ta/session`],
  ["Sales Representative", "Sales", "Try interview", `${CHAKRA}/interviewer/b80aih4cbc/session`],
  ["Product Manager", "Product", "Try interview", `${CHAKRA}/interviewer/fccg0halplp/session`],
];

const ROLES_PER_PAGE = 4;
const ROLE_PAGE_MS = 6000;
const latestRolePages = Array.from(
  { length: Math.ceil(latestRoles.length / ROLES_PER_PAGE) },
  (_, page) =>
    latestRoles.slice(page * ROLES_PER_PAGE, page * ROLES_PER_PAGE + ROLES_PER_PAGE),
);

function ExpertsSection() {
  const videoRef = useRef(null);
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoMuted, setVideoMuted] = useState(true);
  const [rolePage, setRolePage] = useState(0);
  const [rolesPaused, setRolesPaused] = useState(false);

  const sendVideoCommand = (method, value) => {
    videoRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: method, args: value === undefined ? [] : [value] }),
      "https://www.youtube.com",
    );
  };

  const togglePlayback = () => {
    sendVideoCommand(videoPlaying ? "pauseVideo" : "playVideo");
    setVideoPlaying((playing) => !playing);
  };

  // The roles group advances on its own; the progress bars double as its timer.
  useEffect(() => {
    if (rolesPaused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const id = setTimeout(
      () => setRolePage((page) => (page + 1) % latestRolePages.length),
      ROLE_PAGE_MS,
    );
    return () => clearTimeout(id);
  }, [rolePage, rolesPaused]);

  const toggleMute = () => {
    const nextMuted = !videoMuted;
    sendVideoCommand(nextMuted ? "mute" : "unMute");
    if (!nextMuted) sendVideoCommand("setVolume", 100);
    setVideoMuted(nextMuted);
  };

  return (
    <section id="chakra" className="experts-overview page-width">
      <div className="experts-split">
        <div className="experts-row experts-intro-row">
          <div className="experts-lede">
            <p className="eyebrow">Chakra by HackerRank</p>
            {/* nbsp binds "to work" so text-wrap:balance breaks after it. */}
            <h2>{"A deeper conversation. A clearer hiring signal."}</h2>
          </div>

          <div className="experts-summary">
            <div className="expert-proof-grid">
              {expertStats.map(([value, label]) => (
                <div className="expert-proof-item" key={label}>
                  <p className="expert-proof-label">{label}</p>
                  <p className="expert-proof-value">{value}</p>
                </div>
              ))}
            </div>

            <p className="experts-overview-intro">
              Chakra follows up on answers, explores depth, and flags integrity
              concerns. Review the evidence; your team makes the hiring decision.
            </p>
          </div>
        </div>

        <div className="experts-row experts-showcase-row">
          <div className="experts-video">
            <iframe
              ref={videoRef}
              src="https://www.youtube.com/embed/96pc5eEltTU?enablejsapi=1&autoplay=1&mute=1&loop=1&playlist=96pc5eEltTU&controls=0&playsinline=1&rel=0"
              title="Meet Chakra, the AI interviewer from HackerRank"
              allow="autoplay; fullscreen; picture-in-picture"
              loading="lazy"
            />
            <div className="experts-video-controls" aria-label="Video controls">
              <button
                type="button"
                onClick={togglePlayback}
                aria-label={videoPlaying ? "Pause video" : "Play video"}
                aria-pressed={!videoPlaying}
              >
                {videoPlaying ? (
                  <Pause aria-hidden="true" />
                ) : (
                  <Play aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={toggleMute}
                aria-label={videoMuted ? "Unmute video" : "Mute video"}
                aria-pressed={!videoMuted}
              >
                {videoMuted ? (
                  <VolumeX aria-hidden="true" />
                ) : (
                  <Volume2 aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          <div
            className="latest-roles"
            onMouseEnter={() => setRolesPaused(true)}
            onMouseLeave={() => setRolesPaused(false)}
            onFocusCapture={() => setRolesPaused(true)}
            onBlurCapture={() => setRolesPaused(false)}
          >
            <div className="latest-roles-head">
              <h3>Try a Chakra interview</h3>
              <div
                className={`carousel-dots${rolesPaused ? " is-paused" : ""}`}
                style={{ "--role-page-ms": `${ROLE_PAGE_MS}ms` }}
              >
                {latestRolePages.map((_, page) => (
                  <button
                    key={page}
                    type="button"
                    className={page === rolePage ? "is-current" : undefined}
                    aria-current={page === rolePage}
                    aria-label={`Roles ${page + 1} of ${latestRolePages.length}`}
                    onClick={() => setRolePage(page)}
                  />
                ))}
              </div>
            </div>
            <ul className="latest-role-list" key={rolePage}>
              {latestRolePages[rolePage].map(([title, activity, rate, href]) => (
                <li key={title}>
                  <a className="latest-role" href={href}>
                    <span className="latest-role-title">{title}</span>
                    <span className="latest-role-activity">{activity}</span>
                    <span className="latest-role-rate">{rate}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a className="quiet-link latest-roles-more" href={`${CHAKRA}/#try-chakra`}>
              Explore Chakra <span aria-hidden="true"><ArrowUpRight aria-hidden="true" /></span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}



const benchmarks = [
  { name: "Chakra", href: CHAKRA, description: "AI conversations shaped around your role and rubric.",
    results: [["", "Define the role", "", "01"], ["", "Interview flexibly", "", "02"], ["", "Review the evidence", "", "03"]] },
  { name: "Screen", href: `${HACKERRANK}/products/screen`, description: "Assess fundamentals, AI fluency, and technical concepts.",
    results: [["", "Role-based content", "", "77 roles"], ["", "Skill coverage", "", "260+"], ["", "Question library", "", "7,000+"]] },
  { name: "Interview", href: `${HACKERRANK}/products/interview`, description: "See how candidates approach problems in a shared coding environment.",
    results: [["", "Review code", "", "01"], ["", "Debug together", "", "02"], ["", "Build a feature", "", "03"]] },
];

function ResearchSection() {
  return (
    <section id="products" className="apex-overview page-width">
      <div className="experts-row experts-intro-row">
        <div className="experts-lede">
          <p className="eyebrow">Hiring products</p>
          <h2>See the skills behind every candidate.</h2>
        </div>
        <div className="apex-lede-support">
          <p className="experts-overview-intro">
            From an initial conversation to a hands-on assessment and live
            interview, give your team a clearer picture of technical ability.
          </p>
        </div>
      </div>

      <div className="apex-grid">
        {benchmarks.map(({ name, href, description, results }) => (
          <a className="apex-board" href={href} aria-label={name} key={name}>
            <span className="apex-board-title">
              {name}
              <span aria-hidden="true"><ChevronRight /></span>
            </span>
            <p className="apex-board-description">{description}</p>
            <ol className="apex-rank-list">
              {results.map(([lab, model, effort, score], i) => (
                <li className={`apex-rank lab-${lab}`} key={`${model}-${effort}-${i}`}>
                  <span className="apex-rank-model">
                    <Check size={16} aria-hidden="true" />
                    {model} <em>{effort}</em>
                  </span>
                  <span className="apex-rank-score">{score}</span>
                  {/* Full-width decorative rule; these rows do not show performance scores. */}
                  <span className="apex-bar" aria-hidden="true">
                    <i style={{ "--score": 100 }} />
                  </span>
                </li>
              ))}
            </ol>
          </a>
        ))}
      </div>
    </section>
  );
}

const enterpriseTracks = [
  { icon: ChartNoAxesColumn, name: "SkillUp", cta: "Explore SkillUp", href: `${HACKERRANK}/products/skillup`,
    points: ["Help developers identify and strengthen their skills.", "Support learning with an AI tutor.", "Understand the capabilities across your organization."] },
  { icon: Database, name: "Engage", cta: "Explore Engage", href: `${HACKERRANK}/products/engage`,
    points: ["Introduce developers to your engineering culture.", "Run hackathons around practical challenges.", "Connect with the HackerRank community."] },
  { icon: Workflow, name: "Connected hiring", cta: "Request a demo", href: CONTACT,
    points: ["Send assessments through your recruiting tools.", "Bring structured results into your pipeline.", "Connect with platforms including Greenhouse, Lever, and Workday."] },
];

function EnterpriseSection() {
  return (
    <section id="skills" className="enterprise-overview page-width">
      <div className="experts-row experts-intro-row">
        <div className="experts-lede">
          <p className="eyebrow">Beyond the hire</p>
          {/* nbsp keeps "built on" together so text-wrap:balance breaks after
              it, not before - holds in every cycler face, unlike a hard <br>. */}
          <h2>{"Great teams keep growing."}</h2>
        </div>
        <div className="apex-lede-support">
          <p className="experts-overview-intro">
            Create opportunities to learn, connect with developers, and bring
            skills into the way your organization works.
          </p>
        </div>
      </div>

      <div className="enterprise-grid">
        {enterpriseTracks.map(({ icon: Icon, name, cta, href, points }) => (
          <a className="enterprise-track" href={href} aria-label={name} key={name}>
            <Icon className="enterprise-track-icon" aria-hidden="true" />
            <span className="apex-board-title">
              {name}
            </span>
            <ul className="enterprise-points">
              {points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <span className="home-hero-supporting-link enterprise-cta">
              {cta} <ArrowUpRight aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

const blogPosts = [
  { date: "Research · 2025", title: "Developer Skills Report", image: "/assets/blog/deeptune-theme-v11.png", href: `${HACKERRANK}/reports/developer-skills-report-2025`, description: "Explore the shifts in hiring, learning, and AI adoption." },
  { date: "Hiring insights", title: "Ideas for your next hire", image: "/assets/blog/investment-theme-v11.png", href: `${HACKERRANK}/blog/`, description: "Perspectives on assessing talent and building technical teams." },
  { date: "Role guides", title: "Define the skills you need", image: "/assets/blog/underwriting-theme-v11.png", href: `${HACKERRANK}/roles-directory/`, description: "Explore technical roles before shaping your assessment." },
  { date: "Customer stories", title: "Learn from other teams", image: "/assets/blog/diligence-theme-v11.png", href: `${HACKERRANK}/customers/`, description: "See how organizations approach developer hiring with HackerRank." },
];

function BlogSection() {
  return (
    <section id="resources" className="blog-overview page-width">
      <div className="blog-heading-row">
        <div className="experts-lede">
          <p className="eyebrow">Resources</p>
          <h2>A fresh perspective on technical talent.</h2>
        </div>
        <div className="blog-heading-support">
          <p>
            Insights for the people hiring and developing the next generation.
          </p>
          <a className="home-hero-supporting-link blog-view-all" href={`${HACKERRANK}/blog/`}>
            Read all <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="blog-grid">
        {blogPosts.map((post) => (
          <a className="blog-card" href={post.href} aria-label={post.title} key={post.title}>
            <div className="card-body">
              <span className="blog-card-artwork">
                <img src={post.image} alt="" width="1448" height="1086" loading="lazy" decoding="async" />
              </span>
              <span className="blog-card-content">
                <span className="blog-card-date">{post.date}</span>
                <span className="blog-card-title">
                  {post.title}
                  <ChevronRight aria-hidden="true" />
                </span>
                <span className="blog-card-description">{post.description}</span>
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

const pressStories = [
  { outlet: "Interview setup", mark: "Role", markClass: "press-mark-cnbc", title: "Start with a job description and define what matters.", href: CHAKRA },
  { outlet: "Consistent evaluation", mark: "Rubric", markClass: "press-mark-forbes", title: "Keep conversations focused on the skills you choose.", href: CHAKRA },
  { outlet: "Integrity signals", mark: "Review", markClass: "press-mark-time", title: "Consider suspicious activity alongside candidate performance.", href: CHAKRA },
  { outlet: "Hiring decisions", mark: "People", markClass: "press-mark-bloomberg", title: "Use transcript-based reasoning. Keep your team in control.", href: CONTACT },
];

function PressSection() {
  return (
    <section id="press" className="press-overview page-width" aria-labelledby="press-heading">
      <div className="press-heading-row">
        <div className="experts-lede">
          <p className="eyebrow">Inside Chakra</p>
          <h2 id="press-heading">Designed for decisions you can explain.</h2>
        </div>
        <p className="press-heading-support">
          Set expectations, follow the evidence, and decide with context.
        </p>
      </div>

      <div className="press-grid">
        {pressStories.map(({ outlet, mark, markClass, title, href }) => (
          <a className="press-card" href={href} target="_blank" rel="noreferrer" aria-label={`${outlet}: ${title}`} key={outlet}>
            <div className="card-body">
              <span className="press-card-outlet">{outlet}</span>
              <span className={`press-mark ${markClass}`} aria-hidden="true">
                {mark}
              </span>
              <span className="press-card-copy">
                <span className="press-card-title">
                  <span>{title}</span>
                  <ChevronRight aria-hidden="true" />
                </span>
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}



function Footer() {
  const [logoStage, setLogoStage] = useState(0);
  const [logoReturning, setLogoReturning] = useState(false);
  useEffect(() => {
    // Fresh mounts start at zero; also reset when restored from browser cache.
    const resetLogo = () => { setLogoStage(0); setLogoReturning(false); };
    window.addEventListener("pageshow", resetLogo);
    return () => window.removeEventListener("pageshow", resetLogo);
  }, []);
  const returnToFlatLogo = () => {
    setLogoStage(0);
    setLogoReturning(false);
  };
  const cycleLogo = () => {
    if (logoReturning) return;
    if (logoStage === 5) setLogoReturning(true);
    else setLogoStage((stage) => (stage + 1) % 6);
  };
  const logoAction = [
    "Drop profession pills inside HackerRank",
    "Explore the human expertise collage inside HackerRank",
    "Explore the HackerRank blueprint",
    "Explore the living mosaic inside HackerRank",
    "Explore the rotating 3D HackerRank logo",
    "Return to the green HackerRank logo",
  ][logoStage];
  const columns = [
    ["Products", [["Chakra", CHAKRA], ["Screen", "/products/screen"], ["Interview", "/products/interview"], ["SkillUp", "/products/skillup"], ["Engage", "/products/engage"]]],
    ["Developers", [["Join the community", WORK], ["Role guides", "/roles-directory/"], ...HEADER_ACTIONS.map(({ label, href }) => [label, href]), ["Support", "https://support.hackerrank.com"]]],
    ["Resources", [["Blog", "/blog/"], ["Customer stories", "/customers/"], ["Skills report", "/reports/developer-skills-report-2025"], ["Chakra questions", `${CHAKRA}/#faqs`]]],
    ["Get started", [["Request a demo", CONTACT], ["Free trial", "/work/free-trial"], ["Privacy", "/about-us/privacy"], ["Terms", "/terms-of-service/"]]],
  ];
  const socialLinks = [
    ["Chakra support", "mailto:chakra-support@hackerrank.com", () => <BrandGlyph icon={faEnvelope} />],
    ["HackerRank resources", `${HACKERRANK}/blog/`, () => <ArrowUpRight />],
    ["Developer community", WORK, () => <ChevronRight />],
    ["Watch Chakra", "https://www.youtube.com/watch?v=96pc5eEltTU", () => <BrandGlyph icon={faYoutube} />],
  ];

  return (
    <footer className="site-footer">
      <div className="page-width">
        <div className="footer-lede">
          <p className="eyebrow footer-eyebrow">HackerRank</p>
          <p className="footer-invitation">
            Developer potential{" "}
            <br />
            for what comes next
          </p>
        </div>
        <div className="footer-columns">
          {columns.map(([label, links]) => (
            <div className="footer-column" key={label}>
              <h2>{label}</h2>
              <ul>
                {links.map(([text, href]) => (
                  <li key={text}>
                    <a
                      href={href.startsWith("http") ? href : `${HACKERRANK}${href}`}
                    >
                      {text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} HackerRank</p>
          <p className="footer-location">
            <Navigation aria-hidden="true" />
            Built for developers
          </p>
          <nav className="footer-socials" aria-label="Contact and social links">
            {socialLinks.map(([label, href, Icon]) => (
              <a
                href={href}
                aria-label={label}
                title={label}
                key={label}
              >
                <Icon aria-hidden="true" />
              </a>
            ))}
          </nav>
        </div>
        {/* Cycle through the mark, profession pills, and editorial collage. */}
        <div
          className={`footer-wordmark${logoStage === 1 ? " is-physics" : logoStage === 2 ? " is-collage" : logoStage === 3 ? " is-blueprint" : logoStage === 4 ? " is-mosaic" : logoStage === 5 ? " is-3d" : ""}`}
          data-logo-stage={logoStage}
          aria-busy={logoReturning}
          role="button"
          tabIndex={0}
          aria-label={logoAction}
          onClick={cycleLogo}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              if (!event.repeat) cycleLogo();
            } else if (event.key === "Escape") {
              if (logoStage === 5) setLogoReturning(true);
              else returnToFlatLogo();
            }
          }}
        >
          {/* Inlined rather than masked like .logo-mark: a CSS mask can only
              fill a shape, and this one needs a stroke as well as a fill.
              The viewBox is the artwork's measured bounds, not the file's
              nominal 33x24 - the source carries ~0.41 units of dead space on
              the right and ~0.60 below, which would stop the mark short of the
              grid's right edge. Trimmed, the shapes span the box exactly and
              line up with the columns above; the stroke's outer half is given
              room by the frame instead. */}
          <svg className="footer-wordmark-mark" viewBox="0 0 32.5859 23.3958" aria-hidden="true">
            <defs>
              <linearGradient id="footer-brand-gradient" x1="0" y1="0" x2="32.5859" y2="23.3958" gradientUnits="userSpaceOnUse">
                <stop className="brand-gradient-light" />
                <stop className="brand-gradient-base" offset=".52" />
                <stop className="brand-gradient-deep" offset="1" />
              </linearGradient>
              <clipPath id="footer-professions-clip">
                {mercorPaths.map((d, index) => <path key={index} d={d} />)}
              </clipPath>
            </defs>
            <g id="footer-mark-shape">
              {mercorPaths.map((d, index) => <path key={index} d={d} />)}
            </g>
            <Suspense fallback={null}>
              {logoStage === 1 && <ProfessionPhysics run={1} />}
              {logoStage === 2 && <EditorialCollage />}
              {logoStage === 4 && <LivingMosaic />}
              {logoStage === 3 && <Blueprint />}
            </Suspense>
          </svg>
          {logoStage === 5 && (
            <Suspense fallback={null}>
              <RotatingLogo returning={logoReturning} onReturnComplete={returnToFlatLogo} />
            </Suspense>
          )}
        </div>
      </div>
    </footer>
  );
}

const CURSOR_TARGETS = "a[href], button:not(:disabled), [role=button], input:not(:disabled):not([type=hidden]), select:not(:disabled), summary"

function CustomCursor() {
  const cursorRef = useRef(null);
  const shapeRef = useRef(null);

  useEffect(() => {
    const cursor = cursorRef.current;
    const shape = shapeRef.current;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!cursor || !shape) return;

    let audioContext = null;
    let lastHoverSound = 0;
    const soundTarget = (target) => {
      const element = target instanceof Element ? target.closest(CURSOR_TARGETS) : null;
      return element && !element.closest('[aria-disabled="true"], [inert], :disabled') ? element : null;
    };
    const unlockAudio = () => {
      if (typeof window.AudioContext !== "function") return;
      try {
        audioContext ??= new AudioContext();
        if (audioContext.state === "suspended") void audioContext.resume().catch(() => {});
      } catch { /* Audio may be unavailable in an embedded browser. */ }
    };
    const playSound = (kind) => {
      if (document.hidden || audioContext?.state !== "running") return;
      const hover = kind === "hover";
      const now = audioContext.currentTime + 0.005;
      const duration = hover ? 0.028 : 0.045;
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(hover ? 1050 : 680, now);
      oscillator.frequency.exponentialRampToValueAtTime(hover ? 740 : 340, now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(hover ? 0.012 : 0.024, now + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.005);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    };
    const hoverSound = (event) => {
      if (event.pointerType !== "mouse" || !event.isTrusted) return;
      const target = soundTarget(event.target);
      if (!target || target === soundTarget(event.relatedTarget)) return;
      const now = performance.now();
      if (now - lastHoverSound < 80) return;
      lastHoverSound = now;
      // Browsers permit hover audio only after the first user interaction.
      playSound("hover");
    };
    const clickSound = (event) => {
      if (!event.isTrusted || !soundTarget(event.target)) return;
      unlockAudio();
      if (audioContext?.state === "suspended") {
        void audioContext.resume().then(() => playSound("click")).catch(() => {});
      } else playSound("click");
    };
    let positioned = false;
    let animationFrame = 0;
    let previousTime = 0;
    let currentX = 0;
    let currentY = 0;
    let targetX = 0;
    let targetY = 0;

    const updateLogoContrast = () => {
      // Hit-test the eased cursor position, not the entire SVG bounding box:
      // the gaps between the logo's lobes should retain the regular cursor.
      const hit = document.elementFromPoint(currentX, currentY);
      cursor.dataset.overLogo = String(Boolean(hit?.closest("#footer-mark-shape")));
      const footerLogo = hit?.closest(".footer-wordmark");
      cursor.dataset.logoAction = String(Boolean(footerLogo && footerLogo.getAttribute("aria-busy") !== "true"));
    };

    const render = (time) => {
      const elapsed = previousTime ? Math.min(time - previousTime, 50) : 16;
      previousTime = time;
      const amount = 1 - Math.exp(-elapsed / 70);
      currentX += (targetX - currentX) * amount;
      currentY += (targetY - currentY) * amount;
      cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
      updateLogoContrast();

      if (Math.abs(targetX - currentX) > 0.05 || Math.abs(targetY - currentY) > 0.05) {
        animationFrame = requestAnimationFrame(render);
      } else {
        currentX = targetX;
        currentY = targetY;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        animationFrame = 0;
      }
    };

    const move = (event) => {
      if (!finePointer.matches || event.pointerType !== "mouse" || document.hidden) return;
      targetX = event.clientX;
      targetY = event.clientY;

      if (!positioned) {
        currentX = targetX;
        currentY = targetY;
        cursor.style.transform = `translate3d(${currentX}px, ${currentY}px, 0)`;
        positioned = true;
      } else if (!animationFrame) {
        previousTime = 0;
        animationFrame = requestAnimationFrame(render);
      }

      document.documentElement.classList.add("has-custom-cursor");
      cursor.dataset.visible = "true";
      cursor.dataset.interactive = String(event.target instanceof Element && Boolean(event.target.closest(CURSOR_TARGETS)));
      updateLogoContrast();
    };

    const hide = () => {
      cursor.dataset.visible = "false";
      document.documentElement.classList.remove("has-custom-cursor");
      positioned = false;
      previousTime = 0;
      cancelAnimationFrame(animationFrame);
      animationFrame = 0;
      gsap.killTweensOf(shape);
      gsap.set(shape, { scale: 1 });
    };

    const leave = (event) => {
      if (!event.relatedTarget) hide();
    };

    const pressEmptySpace = (event) => {
      move(event);
      if (!positioned || event.pointerType !== "mouse" || event.button !== 0 || !(event.target instanceof Element) || event.target.closest(CURSOR_TARGETS)) return;

      gsap.fromTo(shape, { scale: 0.85 }, { scale: 1, duration: 0.16, ease: "power2.out", overwrite: true });

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof window.AudioContext !== "function") return;
      audioContext ??= new AudioContext();

      const play = () => {
        if (audioContext.state !== "running") return;
        const now = audioContext.currentTime + 0.01;
        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(720, now);
        oscillator.frequency.exponentialRampToValueAtTime(420, now + 0.018);
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(0.018, now + 0.002);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);
        oscillator.connect(gain).connect(audioContext.destination);
        oscillator.start(now);
        oscillator.stop(now + 0.024);
        oscillator.onended = () => {
          oscillator.disconnect();
          gain.disconnect();
        };
      };
      if (audioContext.state === "suspended") {
        void audioContext.resume().then(play).catch(() => {});
      } else {
        play();
      }
    };

    const logoObserver = new MutationObserver(updateLogoContrast);
    const footerLogo = document.querySelector(".footer-wordmark");
    if (footerLogo) logoObserver.observe(footerLogo, {
      attributes: true, attributeFilter: ["aria-busy", "data-logo-stage"],
    });

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", updateLogoContrast, { passive: true });
    document.addEventListener("pointerdown", pressEmptySpace);
    document.addEventListener("pointerdown", unlockAudio, { passive: true });
    document.addEventListener("pointerover", hoverSound, { passive: true });
    document.addEventListener("click", clickSound, true);
    window.addEventListener("blur", hide);
    window.addEventListener("pageshow", hide);
    window.addEventListener("pagehide", hide);
    const handleVisibility = () => {
      if (document.hidden) hide();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    document.addEventListener("pointerout", leave);
    document.addEventListener("pointercancel", hide);
    finePointer.addEventListener("change", hide);

    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      logoObserver.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", updateLogoContrast);
      document.removeEventListener("pointerdown", pressEmptySpace);
      document.removeEventListener("pointerdown", unlockAudio);
      document.removeEventListener("pointerover", hoverSound);
      document.removeEventListener("click", clickSound, true);
      window.removeEventListener("blur", hide);
      window.removeEventListener("pageshow", hide);
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", handleVisibility);
      document.removeEventListener("pointerout", leave);
      document.removeEventListener("pointercancel", hide);
      finePointer.removeEventListener("change", hide);
      cancelAnimationFrame(animationFrame);
      gsap.killTweensOf(shape);
      void audioContext?.close();
    };
  }, []);

  return (
    <div ref={cursorRef} className="custom-cursor" aria-hidden="true">
      <span ref={shapeRef} className="custom-cursor-shape" />
      <span className="custom-cursor-label">Click</span>
    </div>
  );
}

export default function App() {
  return (
    <>
      <SmoothScroll />
      <ThemeController />
      <RevealAnimations />
      <CustomCursor />
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div id="top" />
      <Header />
      <FontSwitcher />
      <main id="main">
        <Hero />
        <ExpertsSection />
        <ResearchSection />
        <EnterpriseSection />
        <BlogSection />
        <PressSection />
      </main>
      <Footer />
    </>
  );
}
