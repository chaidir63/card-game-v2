/* Four shapes, twelve deliveries each: the complete 48-card collection. */
(function(P) {
  P.suits = [
    { id: 'lantern', name: 'Lantern', color: '#efa820', ink: '#6b3900', shape: '◈', verb: 'Light the way' },
    { id: 'kite', name: 'Kite', color: '#15a997', ink: '#00564e', shape: '◆', verb: 'Break seals' },
    { id: 'parcel', name: 'Parcel', color: '#f26e59', ink: '#96382e', shape: '▣', verb: 'Carry the day' },
    { id: 'moon', name: 'Moon', color: '#9b78d2', ink: '#5d378a', shape: '☾', verb: 'Take a shortcut' }
  ];
  P.types = [
    { name: 'Dawn Post', art: 'letter', cost: 1, value: 3, effect: 'A little hello goes far.' },
    { name: 'Roof Runner', art: 'boot', cost: 1, value: 4, effect: 'Made for the scenic route.' },
    { name: 'Sky Express', art: 'bird', cost: 2, value: 6, effect: 'Special wing delivery.' },
    { name: 'Tea Break', art: 'tea', cost: 1, value: 2, heal: 2, effect: 'Restore 2 spirit when played.' },
    { name: 'Special Cargo', art: 'gift', cost: 2, value: 7, effect: 'Handle with a whole lot of care.' },
    { name: 'Tailwind', art: 'wind', cost: 1, value: 2, draw: 1, effect: 'Draw 1. Keep moving!' }
  ];
  P.pool = P.suits.flatMap((suit, s) => Array.from({ length: 12 }, (_, i) => {
    const type = P.types[i % 6];
    const upgraded = i >= 6;
    return { ...type, id: s * 12 + i, suit: suit.id, value: type.value + (upgraded ? 1 : 0),
      name: type.name + (upgraded ? ' +' : ''), upgraded };
  }));
  P.card = id => P.pool[id];
  P.suit = id => P.suits.find(s => s.id === id);
  P.stops = ['Apricot Alley', 'Paperbird Market', 'Tangerine Terrace', 'Little Lantern Row',
    'Kitehouse Crossing', 'Peach Bell Plaza', 'The Tea Gardens', 'Coral Chimneys',
    'Mooncake Heights', 'Marigold Station', 'Cloud Nine Court', 'Sunrise Central'];
})(Parade);
