// Pixel sprites shared by the poster, the course bar and the trail game.
window.PIXEL = (function () {
	'use strict';

	var COLORS = {
		h: '#3b2a20', // hair
		r: '#d52b1e', // headband
		s: '#f1c29a', // skin
		k: '#000000',
		y: '#ffcc00', // running shirt
		w: '#ffffff', // race bib
		b: '#3f6b79'  // shorts
	};

	var HEAD = [
		'....hhhh....',
		'...rrrrrr...',
		'....sssk....',
		'....ssss....'
	];

	var RUNNER = {
		// stride
		a: HEAD.concat([
			'...yyyyys...',
			'..syywwy....',
			'....ywwy....',
			'....yyyy....',
			'....bbbb....',
			'...ss..ss...',
			'..ss....ss..',
			'.kk......kk.',
			'............'
		]),
		// passing
		b: HEAD.concat([
			'....yyyy....',
			'....ywwys...',
			'...sywwy....',
			'....yyyy....',
			'....bbbb....',
			'.....ss.....',
			'.....sss....',
			'....kk.s....',
			'.......kk...'
		]),
		// airborne
		jump: HEAD.concat([
			'..syyyyys...',
			'....ywwy....',
			'....ywwy....',
			'....yyyy....',
			'....bbbb....',
			'...sss.ss...',
			'..ss.....s..',
			'..kk.....kk.',
			'............'
		])
	};

	var BUG = [
		'..k..k..',
		'...kk...',
		'kyykyyyk',
		'.ykykyky',
		'kyyykyyk',
		'.kk..kk.'
	];

	function draw(ctx, rows, x, y) {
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

	function show(canvas, rows) {
		var ctx = canvas.getContext('2d');
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		draw(ctx, rows, 0, 0);
	}

	return { RUNNER: RUNNER, BUG: BUG, draw: draw, show: show };
})();
