const notes = {
  home: '我是小渠匠！广西兴安的灵渠连通湘江和漓江，两千多年前就能让粮船越岭。',
  lock: '遇到陡门啦！古人用闸门蓄水，让船随水位升降；在这里，点一下红门试试。',
  split: '看，那是铧嘴！它像一把犁，把来水分向南北两渠。试着让两个出口都见水。',
};

export function canalGuide(scene) {
  const message = notes[scene];
  if (!message) return '';
  return `<aside class="canal-guide" aria-label="小渠匠讲灵渠">
    <svg class="guide-mascot" viewBox="0 0 84 94" fill="none" aria-hidden="true">
      <ellipse cx="42" cy="90" rx="32" ry="3" fill="#234335" opacity=".25"/>
      <g class="guide-doll" stroke="#3c4636" stroke-width="2" stroke-linejoin="round">
        <path d="M25 63q17-13 33 1l9 19q-24 10-50 0Z" fill="#66896c"/>
        <path d="m31 59 25 20m0-21L33 79m-10 1q19 5 38 0" stroke="#f1dda9" stroke-width="3"/>
        <path d="M26 85v5h12v-4m9 0v4h12v-5" fill="#574738"/>
        <path d="m62 69 9-6 4 5-10 9" fill="#e8b98f"/><path d="M76 86V46" stroke="#8c623d" stroke-width="4"/>
        <path d="M19 29q0-19 23-19t23 19v22H19Z" fill="#3a4234"/>
        <ellipse cx="42" cy="43" rx="22" ry="21" fill="#f4cc9d"/>
        <path d="m22 32 14-10 5 4 10-5 12 12" fill="#3a4234"/>
        <path d="M9 29q31-22 65 0-31 9-65 0Z" fill="#b88a44"/><path d="M23 21 38 4q5-4 9 0l14 17Z" fill="#e5c574"/>
        <path d="m30 18 12-12 10 13" stroke="#aa7838"/>
        <g class="guide-eyes" fill="#394535" stroke="none"><circle cx="34" cy="43" r="2.1"/><circle cx="51" cy="43" r="2.1"/></g>
        <path d="${scene === 'lock' ? 'M39 51q3-5 6 0-3 4-6 0Z' : 'M38 51q4 5 9 0'}" stroke-linecap="round"/>
        <path d="M28 48h3m22 0h3" stroke="#d48375" stroke-linecap="round"/>
      </g>
    </svg>
    <div><strong>小渠匠</strong><p>${message}</p></div>
    <button class="text-button guide-dismiss" data-action="dismiss-guide" aria-label="略过小渠匠介绍">略过</button>
  </aside>`;
}
