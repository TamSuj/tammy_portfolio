"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
} from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import uberLogo from "../../app/assets/uber.jpg";
import linkedinLogo from "../../app/assets/linkedin.png";
import agodaLogo from "../../app/assets/agoda.png";
import caltechLogo from "../../app/assets/caltech.jpg";
import { StaticImageData } from "next/image";

type Timeline = {
  company: string;
  title: string;
  content: string;
  logo: StaticImageData;
};

const timelineData: Timeline[] = [
  {
    company: "LinkedIn | Current",
    title: "Software Engineer",
    content: "Creating economic opportunity for every member of the global workforce 🛠️",
    logo: linkedinLogo
  },
  {
    company: "Uber",
    title: "Software Engineer Intern",
    content: "Uber Eats - Crafted a paymentless checkout system for 1 of Australia's biggest grocery chain 🛒",
    logo: uberLogo
  },
  {
    company: "LinkedIn",
    title: "Software Engineer Intern",
    content: "LinkedIn Ads - Shipped new ads incentives type, cut fraud 💸",
    logo: linkedinLogo
  },
  {
    company: "Agoda",
    title: "Software Engineer Intern",
    content:"Created data lineage visualization tool for bookings storage, reduced query time by 20X 📊",
    logo: agodaLogo
  },
  {
    company: "Caltech",
    title: "Software Engineer Intern",
    content: "Launched a Python package to detect internal methionine and generates TIS sequence to control gene expressions 🧬",
    logo: caltechLogo
  },
];

// Dot center: left-2 (8px) + half of w-3 (6px) = 14px from the row's left edge.
const DOT_CENTER_X = 14;
const DOT_CENTER_Y = 26; // top-5 (20px) + half of h-3 (6px)
const ACCENT = "#171717"; // matches the site's existing neutral-900 text color

function TimelineItem({
  entry,
  index,
  active,
  setRef,
}: {
  entry: Timeline;
  index: number;
  active: boolean;
  setRef: (el: HTMLDivElement | null) => void;
}) {
  const localRef = useRef<HTMLDivElement>(null);
  // Only gates the one-time-per-visit entrance fade; has no bearing on the spotlight.
  const entered = useInView(localRef, { once: false, amount: 0.3 });
  const state = !entered ? "hidden" : active ? "active" : "visible";

  return (
    <motion.div
      ref={(el) => {
        localRef.current = el;
        setRef(el);
      }}
      initial="hidden"
      animate={state}
      variants={{
        hidden: { opacity: 0, y: 30 },
        visible: { opacity: 0.65, y: 0 },
        active: { opacity: 1, y: 0, transition: { duration: 0.3, delay: 0 } },
      }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      className="relative mb-12 pl-8 md:pl-10"
    >
      {/* Company Logo - Rounded Rectangle */}
      {/* Hidden on mobile, visible on md+ — never transformed, so it can't drift from the line */}
      <div className="hidden md:block absolute left-[-56px] top-0 w-12 h-12 rounded-lg overflow-hidden bg-white border-2 border-neutral-200 shadow-sm z-10">
        <Image
          src={entry.logo}
          alt={`${entry.title} logo`}
          width={48}
          height={48}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Glow halo: a separate element behind the dot, so it never fights the dot's
          own Tailwind `ring` box-shadow for the same CSS property. */}
      <motion.div
        aria-hidden
        animate={{ opacity: active ? 1 : 0 }}
        transition={{ duration: 0.4 }}
        className="absolute rounded-full pointer-events-none"
        style={{
          left: DOT_CENTER_X - 12,
          top: DOT_CENTER_Y - 12,
          width: 24,
          height: 24,
          background: `${ACCENT}26`,
        }}
      />

      {/* Timeline dot — scales from its own center, so it always stays put on the line */}
      <motion.div
        animate={{
          backgroundColor: active ? ACCENT : "#d4d4d4",
          scale: active ? 1.3 : 1,
        }}
        transition={{ duration: 0.4 }}
        className="absolute left-2 top-5 h-3 w-3 rounded-full ring-2 md:ring-4 ring-white z-20"
      />

      {/* Content */}
      <h4 className="text-lg font-normal text-neutral-900">
        {entry.title}
      </h4>
      <p className="mb-2 text-sm text-neutral-500">{entry.company}</p>
      <motion.div
        animate={{ scale: active ? 1.02 : 1 }}
        transition={{ duration: 0.3 }}
        style={{ transformOrigin: "left center" }}
      >
        <Card
          className={`border bg-white shadow-sm transition-colors duration-300 ${
            active ? "border-neutral-900/50 shadow-md" : "border-neutral-200"
          }`}
        >
          <CardContent className="px-5 py-4">
            <p className="leading-relaxed text-neutral-600">
              {entry.content}
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

export default function Timeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Each item's dot-center position, as a fraction of the container's own height —
  // the same unit the raw scroll progress below is measured in, so the two can
  // never drift apart the way two independently-derived scroll signals could.
  const fractionsRef = useRef<number[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);

  const rawProgress = useMotionValue(0);
  const fillHeight = useSpring(rawProgress, {
    stiffness: 300,
    damping: 40,
    mass: 0.2,
  });

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      if (!container) return;
      const total = container.offsetHeight;
      if (!total) return;
      fractionsRef.current = itemRefs.current.map((el) =>
        el ? (el.offsetTop + DOT_CENTER_Y) / total : 0
      );
    };

    const update = () => {
      const container = containerRef.current;
      if (!container) return;
      const rect = container.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const p = Math.min(1, Math.max(0, (viewportCenter - rect.top) / rect.height));
      rawProgress.set(p);
    };

    measure();
    update();

    const onScrollOrResize = () => {
      measure();
      update();
    };
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [rawProgress]);

  // Active item = whichever dot-fraction the (same, smoothed) fill line is
  // currently closest to — so text/card highlighting can never outrun the line.
  useMotionValueEvent(fillHeight, "change", (v) => {
    const fractions = fractionsRef.current;
    if (fractions.length === 0 || v <= 0) {
      setActiveIndex(-1);
      return;
    }
    let closest = 0;
    let bestDist = Infinity;
    fractions.forEach((f, i) => {
      const d = Math.abs(v - f);
      if (d < bestDist) {
        bestDist = d;
        closest = i;
      }
    });
    setActiveIndex(closest);
  });

  return (
    <div className="w-full">
      <div ref={containerRef} className="relative mx-auto max-w-3xl">
        {/* Track, centered under the dot column */}
        <div className="absolute left-[13px] inset-y-0 w-[2px] rounded-full bg-neutral-200" />
        {/* Scroll-driven fill */}
        <motion.div
          style={{ scaleY: fillHeight, transformOrigin: "top" }}
          className="absolute left-[13px] inset-y-0 w-[2px] rounded-full"
        >
          <div className="h-full w-full rounded-full" style={{ backgroundColor: ACCENT }} />
        </motion.div>

        {timelineData.map((entry, index) => (
          <TimelineItem
            key={index}
            entry={entry}
            index={index}
            active={index === activeIndex}
            setRef={(el) => {
              itemRefs.current[index] = el;
            }}
          />
        ))}
      </div>
    </div>
  );
}
