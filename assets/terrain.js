// A projected point cloud. Draw it once so the page stays idle when nobody is interacting.
(() => {
  const canvas = document.querySelector('#terrain');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const { sin, exp, cos, max, min, pow } = Math;
  const bell = v => exp(-v * v);
  let seed = 2871;
  const random = () => ((seed = seed * 16807 % 2147483647) - 1) / 2147483646;
  const clamp = x => min(1, max(0, x));
  const light = (x, y, size, color) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0, 70, 190, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - size, y - size, 2 * size, 2 * size);
  };
  const dot = (x, y, r) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  };
  ctx.scale(canvas.width / 900, canvas.height / 510);
  ctx.globalCompositeOperation = 'lighter';
  light(575, 206, 302, 'rgba(0, 82, 170, .20)');
  light(660, 316, 250, 'rgba(0, 92, 185, .14)');

  // The height field has three overlapping ridges with varying slopes.
  function surface(x, z) {
    const u = x - 130 * z + 24 * sin(4 * z);
    const wave = 13 * sin(u / 54 + z * 6) + 6 * sin(u / 29 - z * 2);
    const ridge = 254 * bell((u - 543) / 148) * bell((z + .07 + .12 * sin(x / 70)) / .43);
    const back = 114 * bell((u - 344) / 120) * bell((z + .46) / .36);
    const right = 161 * bell((u - 910) / 164) * bell((z + .39) / .4);
    const front = 117 * bell((x - 304) / 192) * bell((z - .48 + .25 * sin(x / 100)) / .41)
                + 141 * bell((x - 854) / 186) * bell((z - .55 + .14 * sin(x / 97)) / .35);
    const height = ridge + back + right + front;
    return 381 + z * 134 - height + wave * (.55 + height / 230);
  }

  // Dust above the surface gives the silhouette a softer edge.
  for (let i = 0; i < 4800; i++) {
    const x = random() * 900;
    const z = random() * 1.5 - .83;
    const y = surface(x, z) - pow(random(), 2.2) * 148;
    const star = random();
    ctx.globalAlpha = (.1 + .47 * random()) * clamp((x - 32) / 275) * clamp(y / 69);
    ctx.fillStyle = star < .9 ? '#228de0' : '#81edff';
    dot(x, y, .35 + pow(star, 5) * .84);
    if (star > .97) light(x, y, 5, '#1085dd');
  }

  // Project equally spaced samples in depth order.
  for (let row = 0; row < 206; row++) {
    const z = (row - 103) / 103;
    const stride = 3.85 + 1.18 * z;
    const last = [];
    const band = .77 + .23 * sin(row * 1.7);
    for (let col = -280; col <= 280; col++) {
      const x = 540 + col * stride + 88 * z + sin(z * 5 + col * .02) * 18;
      if (x < 0 || x > 903) continue;
      const y = surface(x, z);
      const depth = (surface(x, z + .01) - y) / 6;
      const t = clamp((x - 64) / 235) * clamp((488 - y) / 95) * clamp((z + 1) * 3) * clamp((1 - z) * 4);
      const a = t * band * (.58 + .42 * random()) * (.23 + .77 * clamp((depth + .08) * 6));
      const tone = clamp((309 - y) / 202 + .40 * sin(x / 112 + z * 5 + 1.3) + .38);
      const color = 'rgb(' + (7 + tone * 74) + ',' + (100 + tone * 148) + ',255)';
      ctx.globalAlpha = a;
      ctx.fillStyle = color;
      const r = (.61 + .45 * random()) * (1.02 + .33 * z);
      dot(x, y, r);
      if (row % 2 === 0) last.push([x, y]);
      if (random() < .026) {
        ctx.globalAlpha = a * .76;
        dot(x, y, r * 1.37);
        light(x, y, r * 6.5, 'rgba(30,163,255,.72)');
      }
    }
    if (last.length) {
      ctx.globalAlpha = .25 * clamp((z + .95) * 5) * clamp((1 - z) * 3);
      ctx.lineWidth = .55;
      ctx.strokeStyle = z > .06 ? '#077dff' : '#35dfff';
      ctx.beginPath();
      for (const [x, y] of last) ctx.lineTo(x, y);
      ctx.stroke();
    }
  }
})();
