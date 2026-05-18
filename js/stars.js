// Jothi-Soft Starfield Engine
(function () {
  const canvas = document.getElementById('starfield');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, stars = [], shootingStars = [];

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomBetween(a, b) { return a + Math.random() * (b - a); }

  function createStar() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: randomBetween(0.3, 1.8),
      alpha: randomBetween(0.3, 1),
      speed: randomBetween(0.0002, 0.001),
      phase: Math.random() * Math.PI * 2,
      color: Math.random() > 0.85 ? '#f5c518' : Math.random() > 0.7 ? '#00d4ff' : '#ffffff'
    };
  }

  function initStars(n) {
    stars = Array.from({ length: n }, createStar);
  }

  function createShootingStar() {
    return {
      x: Math.random() * W,
      y: Math.random() * H * 0.5,
      len: randomBetween(80, 200),
      speed: randomBetween(6, 14),
      angle: Math.PI / 4 + randomBetween(-0.2, 0.2),
      alpha: 1,
      life: 0,
      maxLife: randomBetween(30, 60)
    };
  }

  function drawStar(s, t) {
    const flicker = 0.6 + 0.4 * Math.sin(t * s.speed * 1000 + s.phase);
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = s.color;
    ctx.globalAlpha = s.alpha * flicker;
    ctx.fill();
  }

  function drawShootingStar(ss) {
    const progress = ss.life / ss.maxLife;
    const alpha = (1 - progress) * 0.9;
    const x2 = ss.x - Math.cos(ss.angle) * ss.len;
    const y2 = ss.y - Math.sin(ss.angle) * ss.len;
    const grad = ctx.createLinearGradient(x2, y2, ss.x, ss.y);
    grad.addColorStop(0, 'transparent');
    grad.addColorStop(1, `rgba(255,255,200,${alpha})`);
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(ss.x, ss.y);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 1.5;
    ctx.globalAlpha = 1;
    ctx.stroke();
  }

  let lastShoot = 0;

  function animate(t) {
    ctx.clearRect(0, 0, W, H);

    // Stars
    stars.forEach(s => drawStar(s, t));

    // Shooting stars
    if (t - lastShoot > randomBetween(2000, 5000)) {
      shootingStars.push(createShootingStar());
      lastShoot = t;
    }
    shootingStars = shootingStars.filter(ss => ss.life < ss.maxLife);
    shootingStars.forEach(ss => {
      drawShootingStar(ss);
      ss.x += Math.cos(ss.angle) * ss.speed;
      ss.y += Math.sin(ss.angle) * ss.speed;
      ss.life++;
    });

    ctx.globalAlpha = 1;
    requestAnimationFrame(animate);
  }

  window.addEventListener('resize', () => { resize(); initStars(200); });
  resize();
  initStars(200);
  requestAnimationFrame(animate);
})();
