// Abstract illustrations for the papers, drawn locally and only as they enter the viewport.
(() => {
  const styles = {
    sails:     ['planes', 183, 224],
    exsd:      ['curves', 263, 193],
    path:      ['curves',  22, 326],
    session:   ['orbits', 171, 197],
    attention: ['curves', 190, 230],
    cip:       ['orbits', 330, 255],
    cache:     ['planes', 262, 200],
    dtgs:      ['cloud',   30, 295],
    enhancer:  ['cloud',  193, 254],
    thermal:   ['cloud',   49, 346],
    plus:      ['cloud',  170, 219]
  };
  function draw(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const key = canvas.dataset.art;
    const [pattern, h1, h2] = styles[key];
    const { cos, sin, PI } = Math;
    const tau = 2 * PI;
    let seed = h1;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const color = (h, alpha, l = 61) => 'hsla(' + h + ',100%,' + l + '%,' + alpha + ')';
    function point(x, y, r, fill) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, tau);
      ctx.fill();
    }
    function glow(x, y, r, hue, power) {
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, color(hue, power, 48));
      gradient.addColorStop(1, color(hue, 0, 48));
      point(x, y, r, gradient);
    }
    function spark(x, y, h, r = 1.4) {
      glow(x, y, r * 6, h, .5);
      point(x, y, r, color(h, .95, 80));
    }
    function stroke(hue, alpha, width) {
      ctx.lineWidth = width;
      ctx.strokeStyle = color(hue, alpha);
      ctx.stroke();
    }
    ctx.scale(canvas.width / 210, canvas.height / 128);
    ctx.translate(105, 64);
    ctx.globalCompositeOperation = 'lighter';
    glow(-40, -8, 114, h1, .11);
    glow(45, 13, 98, h2, .15);
    for (let i = 0; i < 300; i++) point(210 * rand() - 105, 128 * rand() - 64, .55 * rand(), color(h1, .5 * rand()));

    if (pattern === 'planes') {
      // Sparse activations projected between low-dimensional grids.
      ctx.rotate(key === 'cache' ? .54 : -.06);
      for (let layer = 0; layer < 3; layer++) {
        const h = h2 + (h1 - h2) * layer / 2;
        const y = 25 - layer * 25;
        glow(0, y, 45, h, .1);
        for (let i = -7; i <= 7; i++) {
          const a = 38 * i / 7;
          const b = 13 * i / 7;
          const edge = Math.abs(i) === 7;
          ctx.beginPath();
          ctx.moveTo(a - 38, y - b - 13);
          ctx.lineTo(a + 38, y - b + 13);
          ctx.moveTo(a - 38, y + b + 13);
          ctx.lineTo(a + 38, y + b - 13);
          stroke(h, edge ? .9 : .46, edge ? .88 : .38);
        }
        for (let p = 0; p < 55; p++) {
          const a = Math.floor(rand() * 15) - 7;
          const b = Math.floor(rand() * 15) - 7;
          const x = 38 * (a + b) / 7;
          const v = y + 13 * (b - a) / 7;
          if (p < 9 && layer < 2) {
            ctx.beginPath();
            ctx.moveTo(x, v);
            ctx.lineTo(x, v - 25);
            stroke(h, .72, .62);
            spark(x, v - 25, h, 1.1);
            spark(x, v, h, 1.6);
          } else point(x, v, .65, color(h, .95, 75));
        }
      }
    }
    if (pattern === 'curves') {
      for (let i = 0; i < 32; i++) {
        const t = i / 31;
        const h = h1 * (1 - t) + (key === 'path' ? h2 - 360 : h2) * t;
        ctx.beginPath();
        for (let x = -106; x <= 106; x += 2) {
          const u = x / 35;
          const y = key === 'path' ? 29 * sin(u * 1.6 + t * 3) * (.8 + .2 * cos(u)) - x * .21 :
            key === 'exsd' ? 27 * cos(u + 1.5 * (t - .5)) - 15 + 53 * (t - .35) + 7 * sin(2 * u + t * 4) :
            24 * sin(u * 1.5 + t * 4) + 12 * sin(u * 3 + t) + 33 * (t - .5);
          ctx.lineTo(x, y);
          if (i % 8 === 0 && rand() < .033) spark(x, y, h);
        }
        stroke(h, i % 8 ? .58 : .96, i % 8 ? .62 : 1.4);
      }
    }
    if (pattern === 'orbits') {
      for (let i = 0; i < 18; i++) {
        const h = h1 + (h2 - h1) * i / 17;
        ctx.save();
        ctx.rotate((i - 9) / 14);
        ctx.beginPath();
        ctx.ellipse(0, 0, 72, 18 + i * .7, 0, 0, tau);
        stroke(h, .43, .6);
        const a = rand() * tau;
        spark(72 * cos(a), (18 + i * .7) * sin(a), h, .9 + rand() * 1.5);
        ctx.restore();
      }
      glow(0, 0, 25, h1, .4);
      for (let i = 0; i < 310; i++) {
        const a = rand() * tau, r = Math.sqrt(rand()) * 15;
        point(cos(a) * r, sin(a) * r, rand(), color(h1, .9));
      }
    }
    if (pattern === 'cloud') {
      ctx.rotate(key === 'thermal' ? .32 : -.31);
      for (let i = 0; i < 135; i++) {
        const a = tau * i / 135;
        for (let j = 0; j < 28; j++) {
          const b = tau * j / 28 + 2 * a;
          const r = 51 + (18 + 7 * cos(a * 3)) * cos(b);
          const x = r * cos(a);
          const y = r * sin(a) * .53 + 16 * sin(b) + 8 * cos(a * (key === 'plus' ? 4 : 2));
          const h = h1 + (h2 > 280 ? h2 - 360 - h1 : h2 - h1) * (.5 + x / 154);
          point(x, y, .65 + .24 * cos(b), color(h, .48 + .35 * sin(a + b)));
          if (rand() < .009) spark(x, y, h, rand() * 1.4);
        }
      }
    }
  }
  const figures = document.querySelectorAll('.figure');
  if (!('IntersectionObserver' in window)) return figures.forEach(draw);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      draw(entry.target);
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '240px' });
  figures.forEach(canvas => observer.observe(canvas));
})();
