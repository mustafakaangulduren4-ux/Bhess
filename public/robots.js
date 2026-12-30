// Tahtada hız = speed / 4 kare/sn. Düelloda speed birim/sn.
export const robots = {
  pawn:   {name:'Piyon', symbol:'♟', height:0.65, hp:100, speed:7, damage:12, interval:0.23, guard:2, cooldown:7, radius:.62, skill:"Siper", weapon:"Seri tüfek"},
  knight: {name:'At',    symbol:'♞', height:0.85, hp:145, speed:6, damage:20},
  bishop: {name:'Fil',   symbol:'♝', height:0.92, hp:120, speed:5, damage:24},
  rook:   {name:'Kale',  symbol:'♜', height:0.98, hp:240, speed:3, damage:30, interval:0.85, guard:2.5, cooldown:10, radius:.96, skill:"Kalkan duvarı", weapon:"Ağır top"},
  queen:  {name:'Vezir', symbol:'♛', height:1.02, hp:185, speed:6, damage:28},
  king:   {name:'Şah',   symbol:'♚', height:1.10, hp:210, speed:4, damage:22}
};

export const supportsDuel=(a,b)=>!!(robots[a?.type]?.weapon && robots[b?.type]?.weapon);
export const arena={limit:10,seconds:45,countdown:3,scale:2.6,eye:1.12};
