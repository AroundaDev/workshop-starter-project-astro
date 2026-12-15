/*
 * Motion tokens: every duration, curve and distance the animations use.
 * Values follow the designer's v3 feedback ("calmer motion"), taken from design/nora-landing-motion.html.
 * CSS-only motion (hover, header line, tabs) uses the --duration-* / --ease-* tokens in tokens.css.
 */
export const M = {
	/* curves */
	ease: 'power2.out', // default entrance (v3: calmer than power3)
	out: 'power3.out', // text lines, counters, menu
	move: 'power3.inOut', // things travelling across: digits, photo mask
	soft: 'power2.inOut', // state changes: FAQ height, live UI exits
	breathe: 'sine.inOut', // the ringing dot

	/* durations, seconds */
	flick: 0.2, // a label disappearing before it changes
	quick: 0.4, // a label coming back, menu header
	item: 0.5, // mobile menu link
	grow: 0.65, // mobile menu background growing out of the header bar
	exit: 0.6, // live UI state leaving
	enter: 0.9, // default entrance
	reveal: 1.1, // blocks and headings on scroll
	long: 1.2, // hero title, hero tiles, counters
	countLong: 2, // hero and "How it works" counters

	/* queues, seconds between items */
	stagger: 0.14, // blocks, hero tiles, hero title lines
	lines: 0.12, // h2 lines
	words: 0.11, // live-call transcript, word by word
	digits: 0.07, // price digits
	items: 0.06, // mobile menu links
	exitSpeed: 2.4, // closing plays the opening backwards this many times faster (~300 ms)

	/* distances */
	rise: 28, // px a block rises when it appears
	riseSm: 24, // px for hero text and menu items

	/* scroll */
	start: 'top 86%', // when a block starts to appear
	headerOffset: -96, // anchor links stop below the sticky header
	scrollTo: 1.1, // seconds for an anchor scroll
};
