const fs = require('fs');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
sizes.forEach(s => {
  const half = s / 2;
  const fontSize = Math.floor(s * 0.42);
  const content = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 ${s} ${s}">
  <defs>
    <radialGradient id="g" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#9d5cf5"/>
      <stop offset="100%" stop-color="#3b0d8c"/>
    </radialGradient>
  </defs>
  <circle cx="${half}" cy="${half}" r="${half}" fill="url(#g)"/>
  <circle cx="${half}" cy="${half}" r="${half - 4}" fill="none" stroke="#f5c518" stroke-width="2" opacity="0.4"/>
  <text x="50%" y="52%" font-size="${fontSize}" font-family="serif" fill="#f5c518" text-anchor="middle" dominant-baseline="middle" font-weight="bold">JS</text>
  <text x="50%" y="78%" font-size="${Math.floor(s * 0.13)}" font-family="sans-serif" fill="#c084fc" text-anchor="middle" dominant-baseline="middle">ASTRO</text>
</svg>`;
  fs.writeFileSync(`icons/icon-${s}.svg`, content);
});
console.log('Icons created!');
