/*
 * Motion engine for the landing page (GSAP + ScrollTrigger + SplitText, Lenis).
 *
 * How it switches on:
 *  1. BaseLayout sets class "anim" on <html> before the page paints (unless the visitor
 *     asked for reduced motion). While "anim" is set and "anim-on" is not, things that
 *     will animate in stay hidden, so nothing flashes.
 *  2. Once fonts are ready this file adds "anim-on" and runs every animation.
 *  3. Safety net: if "anim-on" did not arrive within 2.5 s, BaseLayout removes "anim"
 *     and the page shows as the plain static version.
 *
 * Sections hook in with onMotion(ctx => { ... }); without motion, their static
 * behaviour (tabs, toggles, menu) keeps working on its own.
 *
 * Markers: L1 = base level · L2 = expressive level.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { M } from './tokens';

export { gsap, ScrollTrigger, SplitText, M };

export interface MotionCtx {
	lenis: Lenis | null;
	scrollToEl: (el: Element, offset?: number, duration?: number) => void;
}

const root = document.documentElement;
const queue: ((ctx: MotionCtx) => void)[] = [];
let ctx: MotionCtx | null = null;
let refreshFrame = 0;

const refreshSoon = () => {
	cancelAnimationFrame(refreshFrame);
	refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
};

/** Run `cb` once motion is on. Never runs under reduced motion or after the safety net. */
export const onMotion = (cb: (ctx: MotionCtx) => void) => {
	if (ctx) {
		cb(ctx);
		refreshSoon();
	} else queue.push(cb);
};

/** True while animations are running (used by static scripts to step aside). */
export const motionOn = () => root.classList.contains('anim-on');

const fmt = new Intl.NumberFormat('en-US');

/** L1 · counter: a number counts up from 0 */
export const countUp = (el: Element, to: number, { pre = '', dur = M.long } = {}) => {
	const o = { v: 0 };
	return gsap.to(o, {
		v: to,
		duration: dur,
		ease: M.out,
		onUpdate: () => {
			el.textContent = pre + fmt.format(Math.round(o.v));
		},
	});
};

/* ---------- L1 · blocks rise in on scroll, one after another ---------- */
const initReveals = () => {
	const reveals = gsap.utils.toArray<HTMLElement>('[data-reveal]');
	// blocks with an h2 only fade: their heading lines rise on their own (no double motion)
	gsap.set(reveals, { autoAlpha: 0, y: (_i: number, el: Element) => (el.querySelector('h2') ? 0 : M.rise), transition: 'none' });
	ScrollTrigger.batch(reveals, {
		start: M.start,
		once: true,
		onEnter: (els) =>
			gsap.to(els, {
				autoAlpha: 1,
				y: 0,
				duration: M.reveal,
				stagger: M.stagger,
				ease: M.ease,
				overwrite: true,
				onComplete: () => gsap.set(els, { clearProps: 'transform,opacity,visibility,transition' }),
			}),
	});
};

/* ---------- L1 · section headings rise line by line from a mask ---------- */
const initHeadings = () => {
	document.querySelectorAll<HTMLElement>('main h2').forEach((h) => {
		SplitText.create(h, {
			type: 'lines',
			mask: 'lines',
			linesClass: 'split-line',
			autoSplit: true,
			onSplit: (self) =>
				gsap.from(self.lines, {
					yPercent: 105,
					duration: M.reveal,
					stagger: M.lines,
					ease: M.out,
					scrollTrigger: { trigger: h, start: M.start, once: true },
				}),
		});
	});
};

/* ---------- L1 · smooth scroll (Lenis) synced with ScrollTrigger ---------- */
const initLenis = () => {
	const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
	lenis.on('scroll', ScrollTrigger.update);
	gsap.ticker.add((t) => lenis.raf(t * 1000));
	gsap.ticker.lagSmoothing(0);
	return lenis;
};

const boot = async () => {
	if (!root.classList.contains('anim')) return; // reduced motion: static page
	await document.fonts.ready; // SplitText measures real lines
	if (!root.classList.contains('anim')) return; // safety net already showed the page

	gsap.registerPlugin(ScrollTrigger, SplitText);
	gsap.defaults({ ease: M.ease, duration: M.enter });
	root.classList.add('anim-on');

	const lenis = initLenis();
	const scrollToEl: MotionCtx['scrollToEl'] = (el, offset = M.headerOffset, duration = M.scrollTo) =>
		lenis.scrollTo(el as HTMLElement, { offset, duration, force: true });
	ctx = { lenis, scrollToEl };

	// anchor links glide instead of jumping
	document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach((a) =>
		a.addEventListener('click', (e) => {
			const id = a.getAttribute('href') ?? '';
			if (id.length < 2) return;
			const target = document.querySelector(id);
			if (!target) return;
			e.preventDefault();
			scrollToEl(target);
		}),
	);

	initReveals();
	initHeadings();
	queue.splice(0).forEach((cb) => cb(ctx!));

	// layout settles after images
	addEventListener('load', () => ScrollTrigger.refresh());
	ScrollTrigger.refresh();
};

boot();
