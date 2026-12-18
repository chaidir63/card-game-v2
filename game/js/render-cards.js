/* Original vector artwork; no fonts, images, or external assets are fetched. */
(function(P) {
  const svg = (body, cls = '', box = '0 0 120 100') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${body}</svg>`;
  P.shape = function(suit, cls = '') {
    const paths = {
      lantern: '<path d="M21 12h22M25 8h14M24 16Q12 30 24 46h16Q52 30 40 16Z"/><path d="M29 20v21m7-21v21M22 49h20M32 49v7"/>',
      kite: '<path d="M32 5 53 27 32 48 11 27Z"/><path d="M32 5v43M11 27h42M32 48q-13 9 3 12"/>',
      parcel: '<path d="m8 20 24-12 24 12v27L32 59 8 47Z"/><path d="m8 20 24 12 24-12M32 32v27M21 14l24 12v13l-8 4V30"/>',
      moon: '<path d="M45 8A25 25 0 1 0 53 46 23 23 0 0 1 45 8Z"/><path d="m48 18 2 5 5 2-5 2-2 5-2-5-5-2 5-2Z"/>'
    };
    return svg(`<g fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${paths[suit]}</g>`, `suit-shape ${cls}`, '0 0 64 64');
  };
  P.art = function(card) {
    const color = P.suit(card.suit).color;
    const drawing = {
      letter: '<path d="m17 35 43-22 43 22v46H17Z" fill="#fff5d9"/><path d="m17 35 43 29 43-29M17 81l29-27m57 27L75 54"/><path d="M27 19 7 24m19 5H5"/><circle cx="62" cy="55" r="12" fill="#f46b56"/><path d="m56 55 4 4 8-9" stroke="#fff5d9"/>',
      boot: '<path d="m43 19 35 7-8 33 28 10q12 4 8 16H28V72l10-18Z" fill="#fff5d9"/><path d="m43 19 35 7-3 14-36-7m7 10 23 5m-25 3 23 5M28 78h77"/><path d="M19 29H7m16 12H4m16 12H9"/><path d="m89 20 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#efb32f"/>',
      bird: '<path d="M50 50Q10 15 12 6q39 3 55 34 29-16 33 4l12 5-13 8Q84 86 50 70L20 80l9-21Z" fill="#fff5d9"/><path d="M60 52Q37 34 30 25m32 29Q35 54 26 47"/><circle cx="90" cy="44" r="3" fill="#334246"/><path d="M58 70v10m14-7v7"/><rect x="48" y="79" width="34" height="15" rx="3" fill="#f5bd42"/>',
      tea: '<path d="M29 39h52v24q-1 22-26 22T29 63Z" fill="#fff5d9"/><path d="M81 44h9q25 12-9 24M20 87h71M41 29q-10-9 1-20m15 20q-9-9 1-20m15 20q-9-9 1-20"/><path d="m49 56 6-5 6 5-6 11Z" fill="#f16e59"/>',
      gift: '<path d="M23 43h75v44H23Z" fill="#fff5d9"/><path d="M17 32h87v17H17Z" fill="#f9cf68"/><path d="M53 32h15v55H53Z" fill="#ef765b"/><path d="M60 32Q18 26 32 12q16-11 28 20 10-29 27-20 17 15-27 20Z" fill="#fff5d9"/><path d="m12 63-7 5m102-46 7-5"/>',
      wind: '<path d="M8 43h69q28 0 20-20-8-16-21-2M19 58h75q28 0 18 20-8 14-18 2M8 72h47q17 0 15 13" fill="none" stroke-width="7"/><path d="m16 15 17 4-10 14Z" fill="#fff5d9"/><path d="m43 11 19 4-13 15Z" fill="#f8cb67"/>'
    };
    return svg(`<circle cx="60" cy="51" r="44" fill="${color}" opacity=".28"/><g stroke="#293f42" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${drawing[card.art]}</g>`, 'card-art');
  };
  P.renderCard = function(id, opts = {}) {
    const c = P.card(id), s = P.suit(c.suit);
    const tag = opts.static ? 'div' : 'button';
    return `<${tag} class="card ${c.suit} ${opts.compact ? 'compact' : ''} ${opts.selected ? 'selected' : ''} ${opts.fresh ? 'just-dealt' : ''}" style="--suit:${s.color};--suit-ink:${s.ink};--i:${opts.index || 0}" ${opts.static ? '' : `data-card="${opts.index}" aria-pressed="${!!opts.selected}"`} aria-label="${c.name}, ${s.name}, cost ${c.cost}, power ${c.value}${c.heal ? ', heals 2' : ''}${c.draw ? ', draw 1' : ''}">
      <div class="card-top"><span class="cost">${c.cost}</span><span class="card-suit">${s.name}</span>${opts.key ? `<kbd>${opts.key}</kbd>` : ''}</div>
      ${P.art(c)}<strong class="card-name">${c.name}</strong>
      <div class="card-bottom"><span class="power">${c.value}<small>POWER</small></span>${P.shape(c.suit)}<span class="card-perk">${c.heal ? '+2<br>SPIRIT' : c.draw ? '+1<br>CARD' : '✦<br>DELIVER'}</span></div>
    </${tag}>`;
  };
  P.cardBack = i => `<div class="card-back" style="--i:${i}"><div class="back-sigil">${P.shape('parcel')}<span>POSTAL<br>AUTHORITY</span></div></div>`;
  P.portrait = function(who, cls = '') {
    const courier = who === 'courier';
    const body = courier
      ? '<path d="M25 200q-2-64 50-76h56q54 19 49 76" fill="#168e83"/><path d="m49 140 28 60h28l-29-65" fill="#f9ba48"/><path d="M62 63Q45 21 100 22q47-2 42 44l-8 26H65Z" fill="#3c4140"/><path d="M64 63v35q3 41 38 41 37-1 38-43V63" fill="#e6a37d"/><path d="M57 65q-4-38 44-39 47 0 49 40Z" fill="#f46b59"/><path d="M47 62h111v12H47Z" fill="#f4b63a"/><path d="m92 40 10-8 11 8-11 10Z" fill="#fff1c7"/><path d="M62 76q-8 16 0 30m79-31q10 19-2 31" fill="none"/><path d="M84 92h2m33 0h2"/><path d="M92 112q11 12 23-1" fill="#fff6db"/><path d="m88 135 14 17 16-17-6 35-11-13-10 13Z" fill="#fff1d5"/><rect x="121" y="159" width="60" height="40" rx="5" fill="#f8bd55"/><path d="m126 163 23 17 26-17M149 180v19"/>'
      : '<path d="M24 200q-2-64 52-75h52q55 13 53 75" fill="#805bb2"/><path d="m74 131 29 28 27-28-12 69H87Z" fill="#fff1d5"/><path d="m96 151 13 0 5 17-10 25-11-25Z" fill="#f06f59"/><path d="M64 65v32q3 41 39 41 34-3 36-43V65" fill="#e5b190"/><path d="M60 67q-6-42 40-44 49-1 43 44" fill="#383f43"/><path d="m57 55 6-34q37-17 78 0l6 34Z" fill="#7958ab"/><path d="M52 55h102v14H52Z" fill="#513b75"/><path d="m91 33 12-11 13 11-13 12Z" fill="#ffcf68"/><rect x="70" y="80" width="29" height="19" rx="7" fill="#fff3d3"/><rect x="107" y="80" width="29" height="19" rx="7" fill="#fff3d3"/><path d="M99 86h8m-25 3h3m34 0h3M95 117h18"/><path d="m40 155-17 30 30 15 19-34Z" fill="#e9b594"/><path d="m35 170 19-43 34 15-19 43Z" fill="#fff3d3"/><path d="m45 150 23 10m-27-1 22 10"/>';
    return svg(`<circle cx="102" cy="102" r="91" fill="${courier ? '#ffcd61' : '#efb8c3'}"/><g stroke="#293f42" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${body}</g><circle cx="32" cy="48" r="5" fill="#fff6dc"/><path d="m170 87 4 8 8 4-8 4-4 8-4-8-8-4 8-4Z" fill="#fff6dc"/>`, `portrait ${cls}`, '0 0 205 205');
  };
})(Parade);
