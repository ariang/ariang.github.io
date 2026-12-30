// The course bar: the page as a run from Glarus to Zürich. Scroll progress is
// distance, each section is a checkpoint, and the runner only runs while you scroll.
(function () {
	'use strict';

	var bar = document.querySelector('.course');
	if (!bar) return;

	var track = bar.querySelector('.course__track');
	var fill = bar.querySelector('.course__fill');
	var line = bar.querySelector('.course__line');
	var done = bar.querySelector('.course__done');
	var runner = bar.querySelector('.course__runner');
	var checkpoints = Array.prototype.slice.call(bar.querySelectorAll('.course__checkpoints li'));
	var hero = document.querySelector('.hero');

	// Elevation profile in viewBox units (0 = top, 40 = bottom): valley start,
	// a long climb, a summit, rolling descent, and a flat finish by the lake.
	var N = 200;
	var prof = [];
	for (var i = 0; i < N; i++) {
		var t = i / (N - 1);
		var climb = Math.exp(-Math.pow((t - 0.42) / 0.14, 2)) * 26;
		var hills = Math.exp(-Math.pow((t - 0.15) / 0.06, 2)) * 6 + Math.exp(-Math.pow((t - 0.7) / 0.07, 2)) * 9;
		var texture = Math.sin(t * 61) * 1.2 + Math.sin(t * 23 + 1) * 1.5;
		prof.push(36 - climb - hills - texture * (0.4 + climb / 25));
	}

	function pathTo(count) {
		var d = '';
		for (var i = 0; i < count; i++) {
			d += (i ? ' L' : 'M') + ((i / (N - 1)) * 1000).toFixed(1) + ' ' + prof[i].toFixed(2);
		}
		return d;
	}
	var full = pathTo(N);
	line.setAttribute('d', full);
	fill.setAttribute('d', full + ' L1000 40 L0 40 Z');

	function heightAt(p) {
		var f = p * (N - 1);
		var i = Math.floor(f);
		var j = Math.min(N - 1, i + 1);
		return prof[i] + (prof[j] - prof[i]) * (f - i);
	}

	var targets = checkpoints.map(function (li) {
		return document.querySelector(li.querySelector('a').getAttribute('href'));
	});

	var maxScroll = 1;
	function layout() {
		maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
		var h = track.clientHeight;
		checkpoints.forEach(function (li, k) {
			var p = Math.min(1, targets[k].offsetTop / maxScroll);
			li.style.left = (p * 100).toFixed(2) + '%';
			li.style.top = ((heightAt(p) / 40) * h).toFixed(1) + 'px';
			li.dataset.at = p;
		});
		update(true);
	}

	var lastY = window.scrollY;
	var stride = 0;
	var frame = 'b';
	var ticking = false;

	function update(force) {
		ticking = false;
		var y = window.scrollY;
		var p = Math.min(1, Math.max(0, y / maxScroll));

		bar.classList.toggle('is-visible', y > hero.offsetHeight * 0.45);

		var w = track.clientWidth;
		var h = track.clientHeight;
		var rx = p * w;
		var ry = (heightAt(p) / 40) * h;
		runner.style.translate = rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px';

		var dy = y - lastY;
		if (dy !== 0) {
			runner.classList.toggle('is-back', dy < 0);
			stride += Math.abs(dy);
			if (stride > 36) {
				stride = 0;
				frame = frame === 'a' ? 'b' : 'a';
			}
		}
		if (force || dy !== 0) window.PIXEL.show(runner, window.PIXEL.RUNNER[frame]);
		lastY = y;

		done.setAttribute('d', pathTo(Math.max(2, Math.round(p * (N - 1)) + 1)));
		checkpoints.forEach(function (li) {
			li.classList.toggle('is-passed', p >= parseFloat(li.dataset.at) - 0.002);
		});
	}

	window.addEventListener('scroll', function () {
		if (!ticking) {
			ticking = true;
			requestAnimationFrame(function () { update(false); });
		}
	}, { passive: true });
	window.addEventListener('resize', layout);
	window.addEventListener('load', layout);

	// settle into the standing pose when scrolling stops
	var idle;
	window.addEventListener('scroll', function () {
		clearTimeout(idle);
		idle = setTimeout(function () {
			frame = 'b';
			window.PIXEL.show(runner, window.PIXEL.RUNNER.b);
		}, 180);
	}, { passive: true });

	layout();
})();
