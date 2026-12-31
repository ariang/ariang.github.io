// Hand-drawn notes ink themselves in once, the first time they scroll into view.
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
