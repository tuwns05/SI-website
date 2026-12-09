import { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

export interface ParallaxSlide {
  title: string;
  desc: string;
}

export interface ParallaxBannerSectionProps {
  id?: string;
  imageSrc: string;
  imageAlt: string;
  eyebrow?: string;
  slides: ParallaxSlide[];
  autoplayMs?: number;
}

const SLIDE_EASE = [0.22, 1, 0.36, 1] as const;

const slideVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? 36 : -36,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.62, ease: SLIDE_EASE },
  },
  exit: (dir: number) => ({
    opacity: 0,
    x: dir >= 0 ? -24 : 24,
    scale: 0.985,
    transition: { duration: 0.22, ease: SLIDE_EASE },
  }),
};

/**
 * Full-bleed Parallax Banner Section with vertical scroll parallax (-22%..22%, 190% height),
 * dark atmospheric overlay, and an interactive 3-slide AnimatePresence text slider.
 */
export function ParallaxBannerSection({
  id,
  imageSrc,
  imageAlt,
  eyebrow,
  slides,
  autoplayMs = 5600,
}: ParallaxBannerSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-22%', '22%']);

  const count = slides.length;
  const activeSlide = slides[index] ?? slides[0];

  const stepTo = (nextIdx: number, nextDir: number) => {
    if (count <= 1) return;
    setDir(nextDir);
    setIndex((nextIdx + count) % count);
  };

  useEffect(() => {
    if (paused || prefersReduced || count <= 1) return;
    const timer = window.setTimeout(() => {
      setDir(1);
      setIndex((prev) => (prev + 1) % count);
    }, autoplayMs);
    return () => window.clearTimeout(timer);
  }, [index, paused, prefersReduced, count, autoplayMs]);

  return (
    <section
      ref={sectionRef}
      id={id}
      tabIndex={0}
      aria-roledescription="carousel"
      aria-label={eyebrow || activeSlide?.title || 'Parallax Banner'}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false);
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepTo(index - 1, -1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepTo(index + 1, 1);
        }
      }}
      className="relative flex min-h-[clamp(380px,44vh,420px)] select-none items-center justify-center overflow-hidden bg-[#0b1626] text-white outline-none"
    >
      <motion.img
        src={imageSrc}
        alt={imageAlt}
        style={{ y: prefersReduced ? '0%' : y }}
        className="pointer-events-none absolute -top-[45%] left-0 h-[190%] w-full object-cover opacity-65 will-change-transform"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-gradient-to-b from-[#081220]/35 via-[#081220]/50 to-[#081220]/40"
      />

      {count > 1 && (
        <button
          type="button"
          onClick={() => stepTo(index - 1, -1)}
          aria-label="Nội dung trước"
          className="absolute left-7 top-1/2 z-[2] hidden h-20 w-12 -translate-y-1/2 cursor-pointer place-items-center text-white/85 transition-colors hover:text-white sm:grid"
        >
          <svg width="24" height="58" viewBox="0 0 24 58" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M20 4L4 29l16 25" />
          </svg>
        </button>
      )}

      <div className="relative z-[2] max-w-[1116px] px-6 text-center drop-shadow-[0_2px_18px_rgba(8,18,32,0.38)] sm:px-20">
        {eyebrow && (
          <p className="mb-3.5 text-[13px] font-medium uppercase tracking-[0.08em] text-white/75">
            {eyebrow}
          </p>
        )}

        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={index}
            custom={dir}
            variants={prefersReduced ? undefined : slideVariants}
            initial={prefersReduced ? false : 'enter'}
            animate="center"
            exit={prefersReduced ? undefined : 'exit'}
          >
            <h2 className="mb-5 text-[clamp(24px,2.2vw,30px)] font-normal leading-[1.2] tracking-[-0.25px] text-white">
              {activeSlide?.title}
            </h2>
            <p className="text-[14px] font-normal leading-[24px] text-white/95">
              {activeSlide?.desc}
            </p>
          </motion.div>
        </AnimatePresence>

        {count > 1 && (
          <div className="mt-7 inline-flex items-center gap-2" role="tablist">
            {slides.map((s, i) => (
              <button
                key={s.title}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`${s.title}`}
                onClick={() => stepTo(i, i < index ? -1 : 1)}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  i === index ? 'w-9 bg-white' : 'w-2.5 bg-white/30 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        )}
      </div>

      {count > 1 && (
        <button
          type="button"
          onClick={() => stepTo(index + 1, 1)}
          aria-label="Nội dung tiếp theo"
          className="absolute right-7 top-1/2 z-[2] hidden h-20 w-12 -translate-y-1/2 cursor-pointer place-items-center text-white/85 transition-colors hover:text-white sm:grid"
        >
          <svg width="24" height="58" viewBox="0 0 24 58" fill="none" stroke="currentColor" strokeWidth="1.4">
            <path d="M4 4l16 25L4 54" />
          </svg>
        </button>
      )}
    </section>
  );
}

export default ParallaxBannerSection;
