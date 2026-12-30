// Pixel hiker: walks into the poster on load, and stars in the trail game.
(function () {
	'use strict';

	var COLORS = {
		r: '#d52b1e', // hat
		s: '#f1c29a', // skin
		k: '#000000',
		y: '#ffcc00', // shirt
		g: '#1f3d30', // backpack
		b: '#3f6b79', // trousers
		w: '#ffffff'
	};

	var BODY = [
		'....rrrr....',
		'...rrrrrr...',
		'....rrrrrrr.',
		'....sssks...',
		'....sssss...',
		'..gggyyyy...',
		'..gggyyyys..',
		'..gggyyyys..',
		'..gggyyyy...'
	];
	var LEGS_A = ['.....bbbb...', '....bb..bb..', '...bb....bb.', '...kk....kk.'];
	var LEGS_B = ['.....bbbb...', '.....bbbb...', '......bb....', '......kkk...'];
	var LEGS_JUMP = ['.....bbbb...', '....bbbbbb..', '....kk..kk..', '............'];
	var HIKER = {
		a: BODY.concat(LEGS_A),
		b: BODY.concat(LEGS_B),
		jump: BODY.concat(LEGS_JUMP)
	};

	var BUG = [
		'..k..k..',
		'...kk...',
		'kyykyyyk',
		'.ykykyky',
		'kyyykyyk',
		'.kk..kk.'
	];

	var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	function drawSprite(ctx, rows, x, y) {
		for (var r = 0; r < rows.length; r++) {
			var row = rows[r];
			for (var c = 0; c < row.length; c++) {
				var col = COLORS[row[c]];
				if (col) {
					ctx.fillStyle = col;
					ctx.fillRect(Math.round(x) + c, Math.round(y) + r, 1, 1);
				}
			}
		}
	}

	/* ---------- Hero hiker ---------- */

	var heroCanvas = document.querySelector('.hiker__sprite');
	if (heroCanvas) {
		var hctx = heroCanvas.getContext('2d');
		var showFrame = function (rows) {
			hctx.clearRect(0, 0, heroCanvas.width, heroCanvas.height);
			drawSprite(hctx, rows, 0, 0);
		};
		showFrame(HIKER.a);
		if (!reduceMotion) {
			var WALK_START = 1400;
			var WALK_TIME = 3000;
			var t0 = performance.now();
			var walk = function (now) {
				var t = now - t0 - WALK_START;
				if (t > WALK_TIME) {
					showFrame(HIKER.a);
					return;
				}
				if (t > 0) showFrame(Math.floor(t / 160) % 2 ? HIKER.b : HIKER.a);
				requestAnimationFrame(walk);
			};
			requestAnimationFrame(walk);
		}
	}

	/* ---------- Trail game ---------- */

	var stage = document.querySelector('.game__stage');
	if (!stage) return;

	var canvas = stage.querySelector('canvas');
	var ctx = canvas.getContext('2d');
	var W = canvas.width;
	var H = canvas.height;
	var GROUND = 80;
	var HIKER_X = 28;
	var GRAVITY = 820;
	var JUMP_V = -235;

	var scoreEl = document.querySelector('[data-score]');
	var bestEl = document.querySelector('[data-best]');
	var statusEl = document.querySelector('[data-status]');

	var best = 0;
	try {
		best = parseInt(localStorage.getItem('trail-best'), 10) || 0;
	} catch (e) {}
	bestEl.textContent = best;

	// Background ridges, precomputed so they tile seamlessly.
	var RIDGE_W = 640;
	var far = [];
	var near = [];
	for (var i = 0; i < RIDGE_W; i++) {
		var a = (i / RIDGE_W) * Math.PI * 2;
		far.push(Math.round(40 + 11 * Math.sin(a * 3) + 7 * Math.sin(a * 7 + 1) + 3 * Math.sin(a * 17)));
		near.push(Math.round(64 + 5 * Math.sin(a * 4 + 2) + 2 * Math.sin(a * 11)));
	}

	var state = 'ready'; // ready | running | paused | over
	var hikerY, velY, bugs, speed, distance, nextBug, last, raf, visible = true;

	function reset() {
		hikerY = 0;
		velY = 0;
		bugs = [];
		speed = 90;
		distance = 0;
		nextBug = 140;
	}

	function score() {
		return Math.floor(distance / 12);
	}

	function drawScene(stepFrame) {
		ctx.fillStyle = '#bfdce5';
		ctx.fillRect(0, 0, W, H);

		// pixel sun
		ctx.fillStyle = '#ffcc00';
		ctx.fillRect(196, 10, 10, 10);
		ctx.fillRect(194, 12, 14, 6);
		ctx.fillRect(198, 8, 6, 14);

		var farOff = Math.floor(distance * 0.2);
		var nearOff = Math.floor(distance * 0.5);
		for (var x = 0; x < W; x++) {
			var fh = far[(x + farOff) % RIDGE_W];
			ctx.fillStyle = '#93b3c2';
			ctx.fillRect(x, fh, 1, GROUND - fh);
			if (fh < 37) {
				ctx.fillStyle = '#f3f7f7';
				ctx.fillRect(x, fh, 1, 37 - fh);
			}
			var nh = near[(x + nearOff) % RIDGE_W];
			ctx.fillStyle = '#2b5240';
			ctx.fillRect(x, nh, 1, GROUND - nh);
		}

		// meadow and trail
		ctx.fillStyle = '#7ea35a';
		ctx.fillRect(0, GROUND, W, H - GROUND);
		ctx.fillStyle = '#d52b1e';
		var dashOff = Math.floor(distance) % 12;
		for (var d = -dashOff; d < W; d += 12) {
			ctx.fillRect(d, GROUND + 4, 6, 1);
		}

		for (var b = 0; b < bugs.length; b++) {
			drawSprite(ctx, BUG, bugs[b].x, GROUND - BUG.length);
		}

		var frame = hikerY < 0 ? HIKER.jump : (stepFrame ? HIKER.b : HIKER.a);
		drawSprite(ctx, frame, HIKER_X, GROUND - frame.length + hikerY);
	}

	function hit(bug) {
		var hx1 = HIKER_X + 3, hx2 = HIKER_X + 9;
		var hy2 = GROUND + hikerY;
		var bx1 = bug.x + 1, bx2 = bug.x + 7;
		var by1 = GROUND - BUG.length + 1;
		return hx1 < bx2 && hx2 > bx1 && hy2 > by1;
	}

	function tick(now) {
		var dt = Math.min(0.05, (now - last) / 1000);
		last = now;

		speed = Math.min(220, speed + dt * 4);
		distance += speed * dt;

		velY += GRAVITY * dt;
		hikerY = Math.min(0, hikerY + velY * dt);
		if (hikerY === 0) velY = 0;

		nextBug -= speed * dt;
		if (nextBug <= 0) {
			bugs.push({ x: W + 4 });
			if (Math.random() < 0.18 && speed > 130) bugs.push({ x: W + 12 });
			nextBug = 80 + Math.random() * 110 + speed * 0.25;
		}
		for (var i = bugs.length - 1; i >= 0; i--) {
			bugs[i].x -= speed * dt;
			if (bugs[i].x < -10) bugs.splice(i, 1);
		}

		scoreEl.textContent = score();
		drawScene(Math.floor(distance / 14) % 2);

		for (var j = 0; j < bugs.length; j++) {
			if (hit(bugs[j])) return gameOver();
		}
		raf = requestAnimationFrame(tick);
	}

	function start() {
		state = 'running';
		statusEl.textContent = 'Jump with space or a tap.';
		last = performance.now();
		raf = requestAnimationFrame(tick);
	}

	function gameOver() {
		state = 'over';
		var s = score();
		if (s > best) {
			best = s;
			bestEl.textContent = best;
			try {
				localStorage.setItem('trail-best', String(best));
			} catch (e) {}
			statusEl.textContent = 'A bug got you, but that’s a new best: ' + s + '. Press space or tap to go again.';
		} else {
			statusEl.textContent = 'A bug got you at ' + s + '. Press space or tap to go again.';
		}
	}

	function pause() {
		if (state !== 'running') return;
		cancelAnimationFrame(raf);
		state = 'paused';
		statusEl.textContent = 'Paused. Press space or tap to carry on.';
	}

	function input() {
		if (state === 'ready') {
			start();
		} else if (state === 'over') {
			reset();
			start();
		} else if (state === 'paused') {
			start();
		}
		if (state === 'running' && hikerY === 0) velY = JUMP_V;
	}

	stage.addEventListener('pointerdown', function (e) {
		e.preventDefault();
		stage.focus();
		input();
	});
	stage.addEventListener('keydown', function (e) {
		if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Enter') {
			e.preventDefault();
			input();
		}
	});
	// keyboard "click" on a button fires on keyup; handled above, so swallow it
	stage.addEventListener('click', function (e) {
		e.preventDefault();
	});
	stage.addEventListener('blur', pause);
	document.addEventListener('visibilitychange', function () {
		if (document.hidden) pause();
	});
	if ('IntersectionObserver' in window) {
		new IntersectionObserver(function (entries) {
			visible = entries[0].isIntersecting;
			if (!visible) pause();
		}).observe(stage);
	}

	reset();
	drawScene(0);
})();
