import { targets } from './game.js';
import { robots } from './public/robots.js';

const center = i => ({x:i%8-3.5,z:3.5-Math.floor(i/8)});
const clamp = n => Math.max(-3.8,Math.min(3.8,n));

export function begin(game,side,from) {
  if (!game || game.winner || side!==game.turn || !Number.isInteger(from) ||
      from<0 || from>63 || game.board[from]?.side!==side) return null;
  const legal=targets(game.board,from);
  if (!legal.length) return null;
  return {from,...center(from),legal,speed:robots[game.board[from].type].speed/4,
          dx:0,dz:0,dash:null,until:0};
}

export function steer(nav,input,now) {
  const {dx,dz,to}=input;
  if (input.action==='dash') {
    if (!nav.legal.includes(to)) return false;
    nav.dash=center(to);
    nav.dx=nav.dz=0;
  } else {
    if (![dx,dz].every(n=>Number.isFinite(n) && Math.abs(n)<=1)) return false;
    const scale=Math.max(1,Math.hypot(dx,dz));
    nav.dx=dx/scale;
    nav.dz=dz/scale;
    nav.dash=null;
    nav.until=now+400;
  }
  return true;
}

export function advance(nav,dt,now) {
  if (nav.dash) {
    const dx=nav.dash.x-nav.x, dz=nav.dash.z-nav.z;
    const k=Math.min(1,dt*9/(Math.hypot(dx,dz)||.0001));
    nav.x+=dx*k;
    nav.z+=dz*k;
    if (k===1) nav.dash=null;
  } else {
    if (now>nav.until) nav.dx=nav.dz=0;
    nav.x=clamp(nav.x+nav.dx*dt*nav.speed);
    nav.z=clamp(nav.z+nav.dz*dt*nav.speed);
  }
}

export function location(nav) {
  const square=Math.floor(nav.x+4)+8*(7-Math.floor(nav.z+4));
  return {x:nav.x,z:nav.z,square,ready:!nav.dash && nav.legal.includes(square),fast:!!nav.dash};
}
