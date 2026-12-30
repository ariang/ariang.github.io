// Two scroll effects: the poster's mountain layers drift apart, and the
// hiking trail draws itself down the page. Both are skipped for reduced motion.
(function () {
	if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

	var hero = document.querySelector('.hero');
	var layers = [
		[document.querySelector('.layer--far'), 0.35],
		[document.querySelector('.layer--mid'), 0.2],
		[document.querySelector('.layer--near'), 0.08]
	];
	var title = document.querySelector('.hero h1');
	var main = document.querySelector('main');
	var reveal = document.querySelector('.trail__reveal');
	var ticking = false;

	function update() {
		ticking = false;
		var y = window.scrollY;

		if (y < hero.offsetHeight) {
			layers.forEach(function (l) {
				l[0].style.translate = '0 ' + (y * l[1]).toFixed(1) + 'px';
			});
			title.style.translate = '0 ' + (y * 0.28).toFixed(1) + 'px';
		}

		var start = main.offsetTop - window.innerHeight * 0.6;
		var progress = (y - start) / (main.offsetHeight - window.innerHeight * 0.4);
		progress = Math.min(1, Math.max(0, progress));
		reveal.setAttribute('height', (progress * 1000).toFixed(1));
	}

	window.addEventListener('scroll', function () {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(update);
		}
	}, { passive: true });
	window.addEventListener('resize', update);
	update();
})();
