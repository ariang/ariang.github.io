// Hand-drawn notes ink themselves in once, the first time they scroll into view.
// The running flip-book only plays while it is on screen.
(function () {
	'use strict';
	var flip = document.querySelector('.flip');
	if (flip && 'IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			flip.classList.toggle('is-playing', entries[0].isIntersecting);
		}).observe(flip);
	}
})();

(function () {
	'use strict';
	var doodles = document.querySelectorAll('.doodle');
	if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
		doodles.forEach(function (d) { d.classList.add('is-drawn'); });
		return;
	}
	document.documentElement.classList.add('doodles-ready');
	var io = new IntersectionObserver(function (entries) {
		entries.forEach(function (e) {
			if (e.isIntersecting) {
				e.target.classList.add('is-drawn');
				io.unobserve(e.target);
			}
		});
	}, { threshold: 0.6 });
	doodles.forEach(function (d) { io.observe(d); });
})();
