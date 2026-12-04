const folios = [
  ['晨汀', '#efdcb4', '#719183', '#3b7272', '#2a4e44', '#ba6e52', 25, 790, 0],
  ['松坞', '#e6deb8', '#819674', '#69856a', '#304d40', '#cc945a', 31, 238, 1],
  ['晚关', '#efceab', '#aa8a70', '#887c65', '#4c5b4c', '#a84e3b', 41, 660, 2],
  ['双溪', '#e3e3bc', '#739c8d', '#307a83', '#244e48', '#bd7e45', 63, 532, 0],
  ['石桥', '#e3d7b0', '#95896d', '#497c77', '#4c5d45', '#b26b54', 78, 814, 2],
  ['涧碧', '#d9e5cc', '#6d9997', '#3f747d', '#214b4b', '#b88b5f', 98, 294, 1],
  ['雨隐', '#dce1ca', '#7d8b90', '#526f79', '#364d4e', '#969d85', 127, 410, 0],
  ['归帆', '#f0d6ad', '#af8d77', '#5c8982', '#3a5c50', '#c06949', 162, 750, 1],
  ['月渡', '#c9d6cf', '#526b80', '#355e76', '#303f5b', '#f2e5ba', 195, 747, 0],
  ['铜峡', '#ecd5ae', '#a38c6a', '#577873', '#584b3a', '#a45641', 229, 290, 2],
  ['重岭', '#cbdbd2', '#6d8b8f', '#456d76', '#203b43', '#ddbb84', 281, 600, 1],
  ['江海', '#eadfb3', '#689487', '#347b7b', '#284f4c', '#af6149', 324, 812, 2],
];

const illustrations = new Map();
export const folioName = (index) => folios[index][0];

export function folioArt(index) {
  if (illustrations.has(index)) return illustrations.get(index);
  const [, paper, mountain, river, ink, sun, seed, orb, motif] = folios[index];
  let state = seed;
  const rand = () => (state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const n = (value) => Math.round(value);
  const marks = [];
  function ridge(base, height, stride, mirror, shade, opacity) {
    const points = [];
    for (let x = -20; x < 1130; x += stride) {
      const p = (mirror ? 1100 - x : x) / 1100;
      const crag = .25 + .47 * Math.abs(Math.sin(5.25 * p + seed)) + .28 * rand();
      const bank = .43 + .57 * Math.abs(Math.cos(p * Math.PI));
      points.push([x, n(base - height * crag * bank)]);
    }
    const d = `M${points.map(([x, y]) => `${x} ${y}`).join('L')}L1130 580H-20Z`;
    if (height > 200) for (let i = 1; i < points.length; i++) {
      const [x, y] = points[i];
      if (y > base - 80 || rand() < .2) continue;
      marks.push(`M${x} ${y + 3}l${n(-24 + rand() * 44)} ${n(15 + rand() * 44)} -${n(8 + rand() * 21)} ${n(12 + rand() * 34)}`);
    }
    return `<path d="${d}" fill="${shade}" opacity="${opacity}" stroke="${ink}" stroke-opacity=".35" stroke-width="1.6" stroke-linejoin="round"/>`;
  }
  const far = ridge(264, 166, 46, false, mountain, .41);
  const middle = ridge(344, 233, 44, true, 'url(#mineral)', .80);
  const near = ridge(383, 280, 50, index % 2, 'url(#near)', .87);
  const ripples = Array.from({ length: 88 }, () => {
    const x = n(rand() * 1090), y = n(367 + rand() * 205);
    return `M${x} ${y}q${n(6 + rand() * 30)} -${n(1 + rand() * 3)} ${n(20 + rand() * 65)} 0`;
  });
  const stipple = Array.from({ length: 80 }, () => {
    const x = n(rand() * 1100), y = n(318 + rand() * 29);
    return `M${x} ${y}v-${n(2 + rand() * 8)}`;
  });
  const emblem = motif === 0 ? '<path d="M-45 13q45-42 93-2-20 24-68 20Z" fill="#8c5235"/><path d="M-50 11q58 12 108-5-23 31-70 26Z" fill="#4b3d2e"/><path d="M24 8v-30l17 13-17-1"/>' : motif === 1
    ? '<path d="M-36 12h72m-13 0v-21m-44 21v-21M-37-8q25-4 37-22 14 19 36 22Z" fill="#705645"/>'
    : '<path d="M-42 22q30-52 84-4l-5 12Q2-2-35 29z" fill="#9f8c61"/><path d="M-38 20q35-38 76-3M-30 12l5 7m7-15 4 8m9-12 2 9m10-9v8m12-5-2 9"/>';
  const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="580" viewBox="0 0 1100 580">
    <defs>
      <linearGradient id="sky" x2="0" y2="100%"><stop stop-color="${paper}"/><stop offset="1" stop-color="#f5e7c2"/></linearGradient>
      <linearGradient id="mineral" x2="22%" y2="100%"><stop stop-color="${ink}"/><stop offset="1" stop-color="${mountain}"/></linearGradient>
      <linearGradient id="near" x2="43%" y2="100%"><stop stop-color="${ink}"/><stop offset="1" stop-color="${river}"/></linearGradient>
      <linearGradient id="water" x2="14%" y2="100%"><stop stop-color="${paper}"/><stop offset=".48" stop-color="${river}"/><stop offset="1" stop-color="${ink}"/></linearGradient>
      <linearGradient id="fog"><stop stop-color="#f6eed2" stop-opacity="0"/><stop offset=".43" stop-color="#f6eed2" stop-opacity=".75"/><stop offset="1" stop-color="#f6eed2" stop-opacity="0"/></linearGradient>
      <radialGradient id="light"><stop stop-color="${sun}" stop-opacity=".44"/><stop offset="1" stop-color="${sun}" stop-opacity="0"/></radialGradient>
      <filter id="fiber"><feTurbulence type="fractalNoise" baseFrequency=".56" numOctaves="3" seed="${seed}"/><feColorMatrix type="saturate" values="0"/></filter>
    </defs>
    <path fill="url(#sky)" d="M0 0h1100v580H0z"/>
    <ellipse cx="${orb}" cy="109" rx="211" ry="142" fill="url(#light)"/>
    <circle cx="${orb}" cy="107" r="${index === 8 ? 43 : 50}" fill="${sun}"/>
    <circle cx="${orb}" cy="107" r="58" fill="none" stroke="${sun}" opacity=".42"/>
    ${far}<path fill="url(#fog)" d="M1 220Q250 156 503 206t597-14l-40 60q-390 5-593-5T1 249Z"/>
    ${middle}<path fill="url(#fog)" d="M32 270q310-51 562-14t476-12l-71 71q-226 2-420-10T32 295Z"/>
    ${near}<path d="${marks.join('')}" fill="none" stroke="${paper}" stroke-opacity=".19" stroke-width="1.6"/>
    <path d="M0 352q231-28 401 8t314-5q180-45 385-19v244H0z" fill="url(#water)"/>
    <path d="M0 376q168-34 369-4t359-9q194-44 372-21M0 397q205-13 339 2t381-16q206-50 380-34" fill="none" stroke="${paper}" stroke-opacity=".51" stroke-width="2"/>
    <path d="${ripples.join('')}" fill="none" stroke="${paper}" stroke-opacity=".27" stroke-linecap="round" stroke-width="1.25"/>
    <path d="${stipple.join('')}" fill="none" stroke="${ink}" opacity=".58"/>
    <path d="M0 451q127-7 181 37t211 69l48 23H0Zm1100 20q-128-18-235 48l-99 61h334z" fill="${ink}" opacity=".84"/>
    <g transform="translate(${motif ? 837 : 608} ${motif ? 347 : 435})" stroke="${ink}" stroke-width="2" stroke-linejoin="round">${emblem}</g>
    <path fill="#887858" d="M0 0h1100v580H0z" filter="url(#fiber)" opacity=".18" style="mix-blend-mode:multiply"/>
  </svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(picture)}`;
  illustrations.set(index, url);
  return url;
}
