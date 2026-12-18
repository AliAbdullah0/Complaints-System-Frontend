"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  MotionConfig,
  motion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Clock,
  Layers,
  MessageSquareCheck,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import HexagonLogo from "@/components/HexagonLogo";

const EASE_OUT = [0.22, 1, 0.36, 1] as const;

const METRICS = [
  { value: "2", label: "Dedicated Portals (Student & Staff)" },
  { value: "Gemini", label: "AI Resolution & Triage Agent" },
  { value: "5s", label: "Auto-Collapsing Focus Sidebar" },
];

const REVIEWS = [
  {
    quote:
      "I reported a recurring hostel Wi-Fi outage and watched every department handoff happen live. It was resolved in under three hours without a single follow-up email.",
    author: "Aarav M.",
    role: "Computer Science Student",
  },
  {
    quote:
      "The 7-day overdue queue and Gemini clustering let our staff spot three identical Block C network tickets immediately instead of triaging them one by one.",
    author: "Elena K.",
    role: "IT Operations Staff",
  },
  {
    quote:
      "Having category suggestions right in the intake drawer plus department analytics in one dark workspace cut our weekly triage backlog in half.",
    author: "Marcus R.",
    role: "Campus Facilities Lead",
  },
  {
    quote:
      "Switching between personal complaint tracking and official staff replies feels effortless. Students always know exactly where their ticket stands.",
    author: "Priya S.",
    role: "Student Council Liaison",
  },
];

function ScrollWords({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 0.45, 1], [24, 0, -14]);
  const opacity = useTransform(
    scrollYProgress,
    [0, 0.22, 0.88, 1],
    [0.25, 1, 1, 0.9]
  );

  const words = text.split(" ");

  return (
    <motion.div ref={ref} style={{ y, opacity }} className={className}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          initial={{ opacity: 0, y: 14, filter: "blur(3px)" }}
          whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{
            duration: 0.48,
            delay: idx * 0.04,
            ease: EASE_OUT,
          }}
          className="mr-[0.26em] inline-block last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </motion.div>
  );
}

function AvatarBadge({
  label,
  ring,
  bg,
  isCenter = false,
}: {
  label: string;
  ring: string;
  bg: string;
  isCenter?: boolean;
}) {
  return (
    <div
      className="flex h-16 w-16 items-center justify-center rounded-full p-[3px] shadow-[0_8px_24px_rgba(10,5,24,0.45)] sm:h-[74px] sm:w-[74px]"
      style={{ background: ring }}
    >
      <div
        className="flex h-full w-full flex-col items-center justify-center rounded-full text-center"
        style={{ background: bg }}
      >
        {isCenter ? (
          <span className="font-display text-sm font-black tracking-tight text-[#271c40]">
            {label}
          </span>
        ) : (
          <>
            <span className="h-3.5 w-3.5 rounded-full bg-white/85 shadow-sm" />
            <span className="mt-1 text-[10px] font-semibold tracking-tight text-white/95">
              {label}
            </span>
          </>
        )}
      </div>
    </div>
  );
}

function StarRow() {
  return (
    <div className="flex items-center gap-1" aria-label="5 out of 5 stars">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="#fec2df"
          stroke="#fec2df"
          strokeWidth="1.5"
          style={{
            filter: "drop-shadow(0 0 8px rgba(254, 194, 223, 0.55))",
          }}
          aria-hidden="true"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

export default function LandingPage() {
  const heroRef = useRef<HTMLElement>(null);
  const feature1Ref = useRef<HTMLDivElement>(null);
  const feature2Ref = useRef<HTMLDivElement>(null);
  const [reviewOffset, setReviewOffset] = useState(0);

  // Scope landing body styles strictly while LandingPage is active (safe with Next.js 16 <Activity>)
  useEffect(() => {
    document.body.classList.add("landing-active");
    return () => {
      document.body.classList.remove("landing-active");
    };
  }, []);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const { scrollYProgress: feat1Progress } = useScroll({
    target: feature1Ref,
    offset: ["start end", "end start"],
  });

  const { scrollYProgress: feat2Progress } = useScroll({
    target: feature2Ref,
    offset: ["start end", "end start"],
  });

  // 4-plane hero parallax matching source.html layers
  const orbY = useTransform(heroProgress, [0, 1], [0, 160]);
  const cloudY = useTransform(heroProgress, [0, 1], [0, 120]);
  const factoryY = useTransform(heroProgress, [0, 1], [0, 75]);
  const valleyY = useTransform(heroProgress, [0, 1], [0, -35]);
  const mountainY = useTransform(heroProgress, [0, 1], [0, -95]);
  const titleY = useTransform(heroProgress, [0, 1], [0, 190]);
  const titleOpacity = useTransform(heroProgress, [0, 0.72], [1, 0.14]);

  const feat1ImgY = useTransform(feat1Progress, [0, 1], [22, -22]);
  const feat2ImgY = useTransform(feat2Progress, [0, 1], [22, -22]);

  const visibleReviews = [
    REVIEWS[reviewOffset % REVIEWS.length],
    REVIEWS[(reviewOffset + 1) % REVIEWS.length],
    REVIEWS[(reviewOffset + 2) % REVIEWS.length],
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="landing-shell overflow-x-hidden selection:bg-[#94c4ff] selection:text-[#271c40]">
        {/* 1. WISHLABS HERO + 4-LAYER PARALLAX (CLOUD / FACTORY / VALLEY / MOUNTAIN) */}
        <section
          ref={heroRef}
          className="hero-sky relative flex min-h-[860px] flex-col justify-between overflow-hidden text-white sm:min-h-[960px]"
        >
          {/* Exact 85px Top Nav */}
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE_OUT }}
            className="relative z-40 mx-auto flex h-[85px] w-full max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-[78px]"
          >
            <Link
              href="/"
              className="flex items-center gap-2.5 text-white transition hover:opacity-90"
            >
              <HexagonLogo size={26} />
              <span className="font-display text-base font-bold tracking-tight lowercase">
                resolve
              </span>
            </Link>

            <nav
              aria-label="Primary"
              className="flex items-center gap-6 text-sm font-medium text-white/95 sm:gap-9"
            >
              <a
                href="#features"
                className="hidden transition hover:text-[#f1d3fd] sm:inline"
              >
                Features
              </a>
              <a
                href="#workflow"
                className="hidden transition hover:text-[#f1d3fd] sm:inline"
              >
                Workflow
              </a>
              <Link
                href="/login"
                className="transition hover:text-[#f1d3fd]"
              >
                Sign in
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 font-display text-xs font-bold text-[#271c40] shadow-sm transition hover:bg-[#faf7f0] sm:text-sm"
              >
                Open Dashboard
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </nav>
          </motion.header>

          {/* Exact Glowing Sun Orb (#728bf3 + #fd8fd4 ring) */}
          <motion.div
            aria-hidden="true"
            style={{ y: orbY }}
            className="hero-sun-orb pointer-events-none absolute left-1/2 top-[185px] z-0 h-[340px] w-[340px] -translate-x-1/2 sm:top-[205px] sm:h-[460px] sm:w-[460px]"
          />

          {/* 4-Layer Parallax Landscape Stack matching source.html */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-[55px] bottom-0 z-10 overflow-hidden sm:top-[75px]"
          >
            {/* Layer 1: Pink Cloud Horizon (remains behind wordmark/mountain on scroll) */}
            <motion.div
              style={{ y: cloudY }}
              className="absolute inset-x-0 top-0 flex justify-center"
            >
              <Image
                src="/ref/hero-cloud.png"
                alt=""
                width={1147}
                height={2048}
                priority
                className="h-auto w-[960px] max-w-none select-none sm:w-full"
              />
            </motion.div>

            {/* Layer 2: Purple Factory Silhouette on Clouds */}
            <motion.div
              style={{ y: factoryY }}
              className="absolute inset-x-0 top-0 z-[1] flex justify-center"
            >
              <Image
                src="/ref/hero-factory.png"
                alt=""
                width={1150}
                height={2048}
                priority
                className="h-auto w-[960px] max-w-none select-none sm:w-full"
              />
            </motion.div>

            {/* Layer 3: Misty Purple Valley */}
            <motion.div
              style={{ y: valleyY }}
              className="absolute inset-x-0 top-0 z-[2] flex justify-center"
            >
              <Image
                src="/ref/hero-valley.png"
                alt=""
                width={1147}
                height={2048}
                priority
                className="h-auto w-[960px] max-w-none select-none sm:w-full"
              />
            </motion.div>

            {/* Layer 4: Foreground Purple Mountain Ridge (public/hero.avif) */}
            <motion.div
              style={{ y: mountainY }}
              className="absolute inset-x-0 top-[-65px] z-[3] flex justify-center sm:top-[-100px]"
            >
              <Image
                src="/hero.avif"
                alt=""
                width={1536}
                height={2743}
                priority
                className="h-auto w-[960px] max-w-none select-none sm:w-full"
              />
            </motion.div>
          </div>

          {/* Monumental Wordmark + Dashboard Button */}
          <motion.div
            style={{ y: titleY, opacity: titleOpacity }}
            className="relative z-20 mx-auto w-full max-w-[1200px] px-6 pt-12 sm:px-10 sm:pt-16"
          >
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08, ease: EASE_OUT }}
              className="font-display mb-1 text-lg font-medium tracking-[-0.02em] text-white/95 sm:ml-2 sm:text-2xl"
            >
              Welcome to
            </motion.p>

            <motion.h1
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.75, delay: 0.14, ease: EASE_OUT }}
              className="hero-wordmark text-center text-white drop-shadow-[0_12px_40px_rgba(24,10,55,0.22)]"
            >
              resolve
            </motion.h1>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.25, ease: EASE_OUT }}
              className="mt-8 flex flex-col items-start justify-between gap-6 sm:mt-10 sm:flex-row sm:items-end"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-display text-sm font-bold text-[#271c40] shadow-[0_14px_34px_rgba(7,4,31,0.34)] transition hover:-translate-y-0.5 hover:bg-[#faf7f0]"
                >
                  Go to Dashboard
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#271c40]/35 px-5 py-3 font-display text-sm font-semibold text-white backdrop-blur-md transition hover:bg-[#271c40]/55"
                >
                  Create account
                </Link>
              </div>

              <p className="font-display max-w-xs text-left text-lg font-medium leading-[1.2] tracking-[-0.03em] text-white drop-shadow-[0_2px_14px_rgba(7,4,31,0.45)] sm:text-right sm:text-2xl">
                We turn campus complaints into instant resolutions.
              </p>
            </motion.div>
          </motion.div>

          {/* Clean Gradient Transition to #FAF7F0 */}
          <div className="pointer-events-none relative z-20 mt-44 h-40 bg-gradient-to-b from-transparent via-[#1c1036]/55 to-[#faf7f0] sm:mt-56" />
        </section>

        {/* 2. METRICS ROW (source.html: "Only the real numbers here.") */}
        <section className="mx-auto max-w-[1040px] px-6 py-20 text-center sm:py-24">
          <h2 className="font-display text-4xl font-bold leading-[1.12] tracking-[-0.05em] text-[#271c40] sm:text-[56px] lg:text-[64px]">
            <ScrollWords text="Only the real numbers here." />
          </h2>

          <div className="mt-12 grid grid-cols-1 divide-y divide-[#271c40]/12 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {METRICS.map((item, idx) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.1,
                  ease: EASE_OUT,
                }}
                className="py-6 sm:px-6 sm:py-2"
              >
                <div className="font-display text-4xl font-bold tracking-[-0.04em] text-[#271c40] sm:text-5xl">
                  {item.value}
                </div>
                <p className="mt-2 text-xs font-medium tracking-[-0.01em] text-[#666666] sm:text-sm">
                  {item.label}
                </p>
              </motion.div>
            ))}
          </div>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, delay: 0.15, ease: EASE_OUT }}
            className="font-display mx-auto mt-16 max-w-2xl text-lg leading-[1.35] tracking-[-0.02em] text-[#271c40]/80 sm:text-2xl"
          >
            We don&apos;t bury campus issues in forms. We build a workspace
            students and staff return to.{" "}
            <span className="font-bold text-[#271c40]">
              The clarity follows.
            </span>
          </motion.p>
        </section>

        {/* 3. 2x2 DEEP PLUM BENTO GRID (#271C40 cards) */}
        <section id="features" className="mx-auto max-w-[1040px] px-6 pb-24">
          <div className="grid gap-5 md:grid-cols-12">
            {/* Card 1 (Top Left, 7 cols): 3-Device Showcase */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              whileHover={{ y: -4 }}
              className="plum-card flex flex-col justify-between overflow-hidden rounded-[24px] px-7 pt-7 text-white md:col-span-7"
            >
              <div>
                <span className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d3c2ff]">
                  IT&apos;S A SYSTEM.
                </span>
                <h3 className="font-display mt-2 max-w-md text-2xl font-medium leading-[1.18] tracking-[-0.03em] text-white/90 sm:text-[28px]">
                  Building campus{" "}
                  <span className="font-extrabold text-white">clarity</span>,
                  one resolution at a time.
                </h3>
              </div>

              <div className="mt-7 -mb-4 grid grid-cols-3 items-end gap-2.5 sm:gap-3.5">
                {/* Left Phone */}
                <div className="h-[195px] rounded-t-[24px] border-[3px] border-[#121212] bg-white p-2.5 text-[#271c40] shadow-xl sm:h-[222px]">
                  <div className="mx-auto mb-2 h-1.5 w-8 rounded-full bg-[#121212]" />
                  <p className="font-display text-center text-[9px] font-bold tracking-tight">
                    New Ticket?
                  </p>
                  <div className="mt-2 rounded-xl bg-gradient-to-br from-[#fec2df] via-[#f1d3fd] to-[#94c4ff] p-2">
                    <div className="h-16 rounded-lg bg-white/80 p-1.5">
                      <div className="h-1.5 w-10 rounded bg-[#271c40]/75" />
                      <div className="mt-1 h-1.5 w-14 rounded bg-[#271c40]/30" />
                      <div className="mt-3 flex gap-1">
                        <span className="rounded bg-[#271c40] px-1.5 py-0.5 text-[7px] font-semibold text-white">
                          Wi-Fi
                        </span>
                        <span className="rounded bg-white px-1.5 py-0.5 text-[7px] font-semibold text-[#271c40]">
                          Lab
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Middle Phone */}
                <div className="h-[208px] rounded-t-[24px] border-[3px] border-[#121212] bg-gradient-to-b from-[#497def] via-[#708ff5] to-[#fec2df] p-2.5 text-white shadow-2xl sm:h-[234px]">
                  <div className="mx-auto mb-2 h-1.5 w-8 rounded-full bg-[#121212]" />
                  <div className="mt-1 grid grid-cols-3 gap-1.5 px-1">
                    <div className="flex aspect-square items-center justify-center rounded-lg bg-[#ff81b2] text-[8px] font-bold shadow">
                      R
                    </div>
                    <div className="flex aspect-square items-center justify-center rounded-lg bg-white/95 text-[8px] font-bold text-[#4a3a82] shadow">
                      AI
                    </div>
                    <div className="flex aspect-square items-center justify-center rounded-lg bg-[#271c40] text-[8px] font-bold shadow">
                      +
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-1.5 px-1 opacity-45">
                    <div className="aspect-square rounded-lg bg-white/40" />
                    <div className="aspect-square rounded-lg bg-white/40" />
                    <div className="aspect-square rounded-lg bg-white/40" />
                  </div>
                  <div className="mt-3 rounded-xl border border-white/25 bg-[#271c40]/45 p-2 backdrop-blur-sm">
                    <div className="text-[8px] font-semibold">Live Queue</div>
                    <div className="mt-1 h-1.5 w-full rounded-full bg-white/30">
                      <div className="h-1.5 w-3/4 rounded-full bg-[#c0ff73]" />
                    </div>
                  </div>
                </div>

                {/* Right Phone */}
                <div className="relative h-[195px] overflow-hidden rounded-t-[24px] border-[3px] border-[#121212] bg-gradient-to-b from-[#4a3a82] via-[#6b50cf] to-[#271c40] shadow-xl sm:h-[222px]">
                  <div className="relative z-10 mx-auto mt-2.5 h-1.5 w-8 rounded-full bg-[#121212]" />
                  <div className="font-display relative z-10 px-2.5 pt-2 text-[9px] font-semibold text-white/95">
                    Insights
                  </div>
                  <Image
                    src="/hero.avif"
                    alt="Resolve mountain preview"
                    width={1536}
                    height={2743}
                    className="absolute inset-x-0 bottom-0 h-auto w-full object-cover opacity-90"
                  />
                </div>
              </div>
            </motion.div>

            {/* Card 2 (Top Right, 5 cols): Pink Headline + Signature Cutout */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT }}
              whileHover={{ y: -4 }}
              className="plum-card flex flex-col justify-between overflow-hidden rounded-[24px] p-7 text-white md:col-span-5"
            >
              <div>
                <h3 className="font-display bg-gradient-to-r from-[#ff81b2] to-[#fec2df] bg-clip-text text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-transparent sm:text-4xl">
                  Report it.
                  <br />
                  Resolve it.
                </h3>
              </div>

              <div className="mt-6">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-bl-[41px] rounded-br-2xl rounded-tl-none rounded-tr-[41px] border border-[#d3c2ff]/15 shadow-[0_16px_40px_rgba(7,4,31,0.45)]">
                  <Image
                    src="/featuure.avif"
                    alt="Resolve cloud architecture illustration"
                    width={2982}
                    height={2343}
                    className="h-full w-full scale-110 object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-[#94c4ff]/20 via-transparent to-[#ff81b2]/25" />
                </div>
              </div>
            </motion.div>

            {/* Card 3 (Bottom Left, 5 cols): ONE CAMPUS + Overlapping Glowing Circles */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.12, ease: EASE_OUT }}
              whileHover={{ y: -4 }}
              className="plum-card flex flex-col justify-between overflow-hidden rounded-[24px] px-7 pt-7 text-white md:col-span-5"
            >
              <div>
                <span className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d3c2ff]">
                  ONE CAMPUS
                </span>
                <h3 className="font-display mt-2 text-2xl font-medium leading-[1.2] tracking-[-0.03em] text-white/90 sm:text-[26px]">
                  Keep your focus.
                  <br />
                  Get the platform.
                  <br />
                  Find your{" "}
                  <span className="font-extrabold text-white">team.</span>
                </h3>
              </div>

              <div className="mt-7 -mb-3 flex flex-col items-center gap-2.5">
                <div className="flex items-center justify-center gap-3">
                  <AvatarBadge
                    label="IT Desk"
                    ring="linear-gradient(135deg, #ff81b2, #6b50cf)"
                    bg="linear-gradient(160deg, #4a3a82, #271c40)"
                  />
                  <AvatarBadge
                    label="Hostel"
                    ring="linear-gradient(135deg, #94c4ff, #708ff5)"
                    bg="linear-gradient(160deg, #2b458f, #271c40)"
                  />
                  <AvatarBadge
                    label="Admin"
                    ring="linear-gradient(135deg, #d3c2ff, #ff81b2)"
                    bg="linear-gradient(160deg, #4a3a82, #271c40)"
                  />
                </div>
                <div className="flex items-center justify-center gap-2.5">
                  <AvatarBadge
                    label="Labs"
                    ring="linear-gradient(135deg, #708ff5, #e891e3)"
                    bg="linear-gradient(160deg, #3a2d6b, #271c40)"
                  />
                  <AvatarBadge
                    label="Staff"
                    ring="linear-gradient(135deg, #ff81b2, #d3c2ff)"
                    bg="linear-gradient(160deg, #612648, #271c40)"
                  />
                  <AvatarBadge
                    label="YOU"
                    isCenter
                    ring="linear-gradient(135deg, #f1d3fd, #94c4ff)"
                    bg="linear-gradient(160deg, #ffffff, #f1d3fd)"
                  />
                  <AvatarBadge
                    label="Gemini"
                    ring="linear-gradient(135deg, #94c4ff, #ff81b2)"
                    bg="linear-gradient(160deg, #271c40, #121212)"
                  />
                </div>
              </div>
            </motion.div>

            {/* Card 4 (Bottom Right, 7 cols): Tall Berry Phone Mockup */}
            <motion.div
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.16, ease: EASE_OUT }}
              whileHover={{ y: -4 }}
              className="plum-card overflow-hidden rounded-[24px] px-7 pt-7 text-white md:col-span-7"
            >
              <div className="grid h-full items-stretch gap-6 sm:grid-cols-12">
                <div className="pb-7 sm:col-span-5">
                  <span className="font-display text-[11px] font-semibold uppercase tracking-[0.16em] text-[#d3c2ff]">
                    BUILT WITH GEMINI
                  </span>
                  <h3 className="font-display mt-2 text-2xl font-medium leading-[1.2] tracking-[-0.03em] text-white/90 sm:text-[26px]">
                    <span className="font-extrabold text-white">Resolve</span>{" "}
                    is built on live AI triage tech.
                  </h3>
                </div>

                <div className="sm:col-span-7">
                  <div className="flex h-full flex-col justify-between rounded-t-[32px] border-[4px] border-[#121212] bg-gradient-to-b from-[#963153]/75 via-[#4e1836] to-[#1a0b1d] px-5 pt-4 pb-6 shadow-2xl">
                    <div>
                      <div className="mx-auto mb-4 h-1.5 w-14 rounded-full bg-[#121212]" />
                      <p className="font-display text-xl font-bold leading-tight tracking-[-0.03em] text-[#fec2df]">
                        #1 Fast
                        <br />
                        <span className="text-white">campus triage</span>
                        <br />
                        <span className="text-white">with Gemini AI</span>
                      </p>

                      <div className="mt-4 rounded-xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm">
                        <div className="flex items-center gap-2 text-[11px] font-semibold text-white">
                          <span className="flex h-4 w-4 items-center justify-center rounded bg-[#ff81b2] text-[9px] font-bold text-[#271c40]">
                            R
                          </span>
                          Resolve: 3 Block C IT tickets grouped
                        </div>
                        <p className="mt-1 text-[10px] text-white/75">
                          Suggested fix ready for staff review
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 flex items-end justify-between border-t border-white/10 pt-3">
                      <div className="flex gap-5">
                        <div>
                          <div className="font-display text-xs font-bold text-white">
                            5s
                          </div>
                          <div className="text-[9px] text-white/65">
                            Auto-hide UI
                          </div>
                        </div>
                        <div>
                          <div className="font-display text-xs font-bold text-white">
                            2 Roles
                          </div>
                          <div className="text-[9px] text-white/65">
                            Student &amp; Staff
                          </div>
                        </div>
                      </div>
                      <span className="font-display text-xs font-bold tracking-tight text-white/90">
                        resolve
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 4. TWO-ROW ALTERNATING FEATURE SHOWCASE (source.html Feature section) */}
        <section id="workflow" className="mx-auto max-w-[1040px] px-6 pb-24">
          <div className="mb-16 text-center">
            <h2 className="font-display text-4xl font-bold leading-[1.15] tracking-[-0.05em] text-[#271c40] sm:text-[56px]">
              <ScrollWords text="Fast resolution doesn't happen by accident." />
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.12, ease: EASE_OUT }}
              className="mx-auto mt-4 max-w-lg text-base leading-[1.6] tracking-[-0.02em] text-[#666666]"
            >
              From automatic category suggestions at intake to staff-only
              analytics and Gemini pattern detection, every step clears campus
              backlogs.
            </motion.p>
          </div>

          {/* Row 1: Text Left + featuure.avif Right */}
          <div
            ref={feature1Ref}
            className="grid items-center gap-10 pb-20 md:grid-cols-12"
          >
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              className="space-y-6 md:col-span-6"
            >
              <div>
                <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-[#271c40] sm:text-3xl">
                  Built for structured triage.
                </h3>
                <p className="font-display mt-2.5 text-lg leading-[1.3] tracking-[-0.03em] text-[#271c40]/80">
                  Students get live clarity on every status change. Staff see
                  overdue tickets and department volume at a glance.
                </p>
              </div>

              <ul className="space-y-4 text-base tracking-[-0.02em] text-[#666666]">
                {[
                  {
                    Icon: Layers,
                    text: "Automatic category suggestion while composing complaints",
                  },
                  {
                    Icon: Clock,
                    text: "7-day overdue flagging keeps stalled tickets visible",
                  },
                  {
                    Icon: BarChart3,
                    text: "Department volume charts, keywords, and resolution rates",
                  },
                ].map(({ Icon, text }, idx) => (
                  <motion.li
                    key={text}
                    initial={{ opacity: 0, x: -12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08,
                      ease: EASE_OUT,
                    }}
                    className="flex items-center gap-3.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaecf0] text-[#271c40]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{text}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>

            <motion.div style={{ y: feat1ImgY }} className="md:col-span-6">
              <div className="overflow-hidden rounded-[24px] border border-[#271c40]/10 shadow-[0_28px_70px_-24px_rgba(74,58,130,0.45)]">
                <Image
                  src="/featuure.avif"
                  alt="Resolve cloud architecture illustration"
                  width={2982}
                  height={2343}
                  className="aspect-[5/4] w-full object-cover"
                />
              </div>
            </motion.div>
          </div>

          {/* Row 2: feature-sunset.jpg Left + Text Right */}
          <div
            ref={feature2Ref}
            className="grid items-center gap-10 md:grid-cols-12"
          >
            <motion.div
              style={{ y: feat2ImgY }}
              className="order-2 md:order-1 md:col-span-6"
            >
              <div className="overflow-hidden rounded-[24px] border border-[#271c40]/10 shadow-[0_28px_70px_-24px_rgba(150,49,83,0.4)]">
                <Image
                  src="/ref/feature-sunset.jpg"
                  alt="Sunset valley horizon"
                  width={1987}
                  height={2484}
                  className="aspect-[5/4] w-full object-cover"
                />
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 24 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: EASE_OUT }}
              className="order-1 space-y-6 md:order-2 md:col-span-6"
            >
              <div>
                <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-[#271c40] sm:text-3xl">
                  We build with live AI intelligence.
                </h3>
                <p className="font-display mt-2.5 text-lg leading-[1.3] tracking-[-0.03em] text-[#271c40]/80">
                  Gemini reads your live ticket queue, surfaces recurring
                  campus patterns, and recommends concrete next actions.
                </p>
              </div>

              <ul className="space-y-4 text-base tracking-[-0.02em] text-[#666666]">
                {[
                  {
                    Icon: Sparkles,
                    text: "Gemini AI assistant grounded in real complaint records",
                  },
                  {
                    Icon: Zap,
                    text: "5-second auto-collapsing focus sidebar for calm workflows",
                  },
                  {
                    Icon: ShieldCheck,
                    text: "Role-protected portals for students and campus staff",
                  },
                ].map(({ Icon, text }, idx) => (
                  <motion.li
                    key={text}
                    initial={{ opacity: 0, x: 12 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{
                      duration: 0.45,
                      delay: idx * 0.08,
                      ease: EASE_OUT,
                    }}
                    className="flex items-center gap-3.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#eaecf0] text-[#271c40]">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span>{text}</span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* 5. TESTIMONIALS (source.html: "What our users are saying") */}
        <section className="mx-auto max-w-[1040px] px-6 pb-24">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-lg">
              <h2 className="font-display text-3xl font-bold leading-[1.15] tracking-[-0.05em] text-[#271c40] sm:text-[44px]">
                <ScrollWords text="What our users are saying" />
              </h2>
              <p className="mt-3 text-base leading-[1.6] tracking-[-0.02em] text-[#666666]">
                Students and staff rely on Resolve every day to make campus
                support transparent and fast.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                aria-label="Previous testimonials"
                onClick={() =>
                  setReviewOffset(
                    (prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length
                  )
                }
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#271c40]/15 bg-white text-[#271c40] transition hover:bg-[#271c40] hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next testimonials"
                onClick={() =>
                  setReviewOffset((prev) => (prev + 1) % REVIEWS.length)
                }
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#271c40] text-white transition hover:bg-[#4a3a82]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {visibleReviews.map((review, idx) => (
              <motion.article
                key={review.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.08,
                  ease: EASE_OUT,
                }}
                className="plum-card flex flex-col justify-between rounded-[24px] p-7 text-white"
              >
                <p className="font-body text-sm leading-[1.6] tracking-[-0.01em] text-white/90">
                  &ldquo;{review.quote}&rdquo;
                </p>

                <div className="mt-7 space-y-3">
                  <StarRow />
                  <div>
                    <div className="font-display text-sm font-bold text-[#fec2df]">
                      {review.author}
                    </div>
                    <div className="text-xs text-white/65">{review.role}</div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </section>

        {/* 6. FLOATING CLOUD FACTORY CTA (public/footer.avif) */}
        <section
          id="cta"
          className="mx-auto max-w-4xl px-6 pb-24 pt-4 text-center"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.65, ease: EASE_OUT }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="mx-auto w-72 select-none sm:w-[400px]"
            >
              <Image
                src="/footer.avif"
                alt="Floating cloud factory"
                width={1024}
                height={615}
                className="h-auto w-full"
              />
            </motion.div>

            <h2 className="font-display mt-4 text-4xl font-bold leading-[1.15] tracking-[-0.05em] text-[#271c40] sm:text-[56px]">
              <ScrollWords text="Ready to resolve faster?" />
            </h2>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.55, delay: 0.15, ease: EASE_OUT }}
              className="mx-auto mt-3 max-w-md text-base leading-[1.6] tracking-[-0.02em] text-[#666666]"
            >
              Open the dark workspace with panel lighting, 5-second auto-hide
              sidebar, and Gemini AI triage built for your campus.
            </motion.p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#271c40] px-7 py-3 font-display text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#4a3a82]"
              >
                Open Resolve Dashboard
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-full border border-[#271c40]/15 bg-white px-6 py-3 font-display text-sm font-semibold text-[#271c40] transition hover:bg-[#271c40]/5"
              >
                <MessageSquareCheck className="h-4 w-4" aria-hidden="true" />
                Sign in
              </Link>
            </div>
          </motion.div>
        </section>

        {/* 7. ROUNDED-TOP SCENIC HORIZON FOOTER (source.html footer-bg.png) */}
        <footer className="footer-scenic relative min-h-[540px] text-white sm:min-h-[640px]">
          <Image
            src="/ref/footer-bg.png"
            alt=""
            fill
            sizes="100vw"
            className="pointer-events-none object-cover object-bottom select-none"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2343a6]/65 via-[#2343a6]/10 to-black/35" />

          <div className="relative z-10 mx-auto flex h-full min-h-[540px] max-w-[1200px] flex-col justify-between px-6 py-14 sm:min-h-[640px] sm:px-10">
            <div className="flex flex-col justify-between gap-10 sm:flex-row">
              <div>
                <Link
                  href="/"
                  className="flex items-center gap-2.5 text-[#d3c2ff]"
                >
                  <HexagonLogo size={26} />
                  <span className="font-display text-2xl font-extrabold tracking-tight lowercase text-[#d3c2ff]">
                    resolve
                  </span>
                </Link>
                <p className="font-display mt-2 text-xl tracking-[-0.02em] text-[#d3c2ff]">
                  Resolve without limits
                </p>
              </div>

              <div className="flex gap-14 text-sm">
                <div className="flex flex-col gap-2.5">
                  <span className="font-display font-bold text-white">
                    Portals
                  </span>
                  <Link
                    href="/dashboard"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Dashboard
                  </Link>
                  <Link
                    href="/complaints"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Complaints
                  </Link>
                  <Link
                    href="/analytics"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Staff Analytics
                  </Link>
                </div>
                <div className="flex flex-col gap-2.5">
                  <span className="font-display font-bold text-white">
                    Platform
                  </span>
                  <Link
                    href="/agent"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Gemini AI Agent
                  </Link>
                  <Link
                    href="/login"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="text-white/85 transition hover:text-[#f1d3fd]"
                  >
                    Sign up
                  </Link>
                </div>
              </div>
            </div>

            <div className="pt-20 text-center text-xs font-medium text-[#faf7f0]/95">
              Resolve Complaint Intelligence · Built for Campus Clarity
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
