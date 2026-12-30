import {combat} from './combat.js';
import { pilotMode } from './pilot.js';
import { robots } from './robots.js';
import { createScene } from './scene.js';
const el = id => document.getElementById(id);
const socket = io();
let current, selected=null, draw, flat=false;
const position = i => 'abcdefgh'[i%8]+(1+Math.floor(i/8));
const team = side => side==='white'?'Beyaz':'Siyah';
const viewport=el('viewport');
let pilot=null,battle=null,resultTimer;
socket.on('duel',first=>{
  if (!current?.game || battle) return;
  pilot?.stop();
  pilot=null;
  battle=combat({draw,socket,current,first,position});
});
socket.on('combat',data=>battle?.receive(data));
function show(state) {
  battle?.stop();
  battle=null;
  const outcome=el('outcome');
  if (!state?.game) outcome.hidden=true;
  if (state?.game?.last?.duel) {
    const {winner,hp,held}=state.game.last.duel;
    outcome.hidden=false;
    outcome.textContent=(winner===state.side?'Düelloyu kazandın. ':'Düelloyu kaybettin. ')+team(winner)+(held?' kareyi korudu. ':' kareyi aldı. ')+hp+' can kaldı.';
    clearTimeout(resultTimer);
    resultTimer=setTimeout(()=>outcome.hidden=true,6500);
  }
  pilot?.stop();
  pilot=null;
  current=state;
  selected=null;
  document.body.classList.toggle('playing',!!state?.game);
  el('arena').hidden=el('match').hidden=!state?.game;
  el('entry').hidden = !!state;
  el('room').hidden = !state;
  el('msg').textContent = '';
  if (!state) return;
  el('setup').hidden=!state.host || state.full;
  el('key').textContent = state.code;
  el('status').textContent = 'Rakip bekleniyor';
  el('hint').textContent = 'Kodu arkadaşınla paylaş. İkinci pilot katılınca yeni maç başlar.';
  if (state.game) updateBoard();
  ['white','black'].forEach((side,i) => {
    el(side).textContent = (state.players[i] ?? 'Boş') + (side === state.side ? ' (sen)' : '');
  });
}
function network() {
  el('net').textContent = socket.connected ? '● Çevrim içi' : '○ Yeniden bağlanıyor…';
  document.querySelectorAll('form button').forEach(b => b.disabled = !socket.connected);
}
socket.on('connect', network);
socket.on('connect_error', network);
socket.on('disconnect', () => {
  network();
  show(null);
  el('msg').textContent = 'Bağlantı kesildi. Bağlanınca odaya tekrar gir.';
});
socket.on('state', show);
socket.on('notice', msg => {
  pilot?.stop();
  pilot=null;
  selected=null;
  if (current?.game) highlight();
  el('msg').textContent=msg;
});
socket.on('position', pos=>pilot?.receive(pos));
el('entry').onsubmit = e => {
  e.preventDefault();
  if (!socket.connected) return;
  const mode = e.submitter?.value || 'create';
  const code = el('code').value.trim();
  if (mode === 'join' && code.length !== 6) {
    el('msg').textContent = '6 karakterli oda kodunu gir.';
    return;
  }
  const color=el('entry').elements.color.value;
  socket.emit('enter',{mode:mode==='bot'?'create':mode,bot:mode==='bot',color,code,name:el('name').value});
};
el('code').onkeydown = e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    el('entry').requestSubmit(document.querySelector('[value=join]'));
  }
};
el('swap').onclick=()=>socket.emit('setup','switch');
el('addBot').onclick=()=>socket.emit('setup','bot');
el('leave').onclick = () => socket.emit('leave');
el('copy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(el('key').textContent);
    el('msg').textContent = 'Kod kopyalandı.';
  } catch {
    el('msg').textContent = 'Kodu seçip Ctrl+C ile kopyala.';
  }
};

function updateBoard() {
  const {side,game:g}=current;
  const mine=g.turn===side && !g.winner;
  if (draw===undefined) {
    try { draw=createScene(viewport); }
    catch (e) {
      console.warn(e);
      draw=null;
      viewport.classList.add('basic');
      el('view').hidden=true;
    }
  }
  viewport.classList.toggle('flat',flat);
  draw?.(g.board,side,flat);
  el('status').textContent=g.winner ? team(g.winner)+' kazandı' : mine ? 'Hamle sırası sende' : current.bot ? 'ATLAS düşünüyor…' : 'Rakibin sırası';
  const last=g.last;
  el('last').textContent=last ? g.ply+'. hamle · '+robots[last.type].name+' '+position(last.from)+(last.capture?' × ':' → ')+position(last.to)+(last.promoted?' = Vezir':'') : 'İlk hamle beyazın';
  if (last?.duel?.held) el('last').textContent=g.ply+'. hamle · '+position(last.from)+' → '+position(last.to)+' · Saldırı püskürtüldü';
  el('hint').textContent=(draw?'':'WebGL açılamadı. 2D görünüm etkin. ')+(g.winner?'Şah alındı. Yeni maç için odadan ayrılıp tekrar katıl.':mine?'Robotunu seç. WASD ile yürü, hedefte E ile onayla. Esc ile geri dön.':'Rakibinin hamlesi otomatik görünecek.');
  el('grid').replaceChildren();
  for (let j=0;j<64;j++) {
    const i=side==='white' ? j^56 : j^7;
    const p=g.board[i], cell=document.createElement('button');
    cell.className='cell';
    cell.id=position(i);
    cell.title=position(i)+(p?' · '+team(p.side)+' '+robots[p.type].name+' · '+p.hp+' can':'');
    cell.setAttribute('aria-label',cell.title);
    if ((i%8+Math.floor(i/8))%2===0) cell.classList.add('dark');
    if (p) {
      cell.classList.add(p.side);
      if (!draw) cell.textContent=robots[p.type].symbol;
      const badge=document.createElement('em');
      badge.textContent=robots[p.type].name[0];
      cell.append(badge);
      if (mine && p.side===side) cell.classList.add('can');
    }
    if (last && [last.from,last.to].includes(i)) cell.classList.add('recent');
    for (const [show,cls,value] of [[j>=56,'letter',cell.id[0]],[j%8===0,'rank',cell.id[1]]]) {
      if (!show) continue;
      const label=document.createElement('span');
      label.className=cls;
      label.textContent=value;
      cell.append(label);
    }
    cell.onclick=()=>{
      if (pilot) return pilot.choose(i);
      if (!mine || !socket.connected || p?.side!==side) return;
      el('msg').textContent='';
      selected=i;
      highlight();
      if (!g.moves[i].length) {
        el('msg').textContent='Bu robotun gidebileceği kare yok.';
        return;
      }
      cell.blur();
      pilot=pilotMode({draw,socket,current,from:i,position,cancel:()=>{
        pilot=null;
        selected=null;
        highlight();
      }});
    };
    el('grid').append(cell);
  }
  highlight();
}
function highlight() {
  const g=current.game, p=g.board[selected];
  const choices=g.moves[selected]||[];
  for (let i=0;i<64;i++) {
    const cell=el(position(i));
    cell.classList.toggle('chosen',selected===i);
    cell.classList.toggle('target',choices.includes(i));
    cell.classList.toggle('enemy',choices.includes(i) && !!g.board[i]);
  }
  el('selection').textContent=p ? robots[p.type].name+' · '+position(selected)+' · '+p.hp+' can · '+choices.length+' hedef' : g.winner?'Maç bitti':team(g.turn)+' oynuyor';
}
document.addEventListener('keydown',e=>{
  if (!pilot && e.key==='Escape' && current?.game) {selected=null;highlight();}
});
el('view').onclick=()=>{
  flat=!flat;
  el('view').textContent=flat?'Eğik görünüm':'Üstten görünüm';
  updateBoard();
};
