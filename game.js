import { robots } from './public/robots.js';

const back = ['rook','knight','bishop','queen','king','bishop','knight','rook'];
const straight = [[1,0],[-1,0],[0,1],[0,-1]];
const diagonal = [[1,1],[-1,1],[1,-1],[-1,-1]];
const jumps = [[2,1],[1,2],[-1,2],[-2,1],[2,-1],[1,-2],[-1,-2],[-2,-1]];
const inside = n => n >= 0 && n < 8;
export const piece = (side,type) => ({side,type,hp:robots[type].hp});

export function start() {
  // 0 = a1, 63 = h8
  const board = Array(64).fill(null);
  for (let x=0;x<8;x++) {
    board[x] = piece('white',back[x]);
    board[x+8] = piece('white','pawn');
    board[x+48] = piece('black','pawn');
    board[x+56] = piece('black',back[x]);
  }
  return {board,turn:'white',winner:null,ply:0,last:null};
}

export function targets(board,from) {
  const p = board[from];
  if (!p) return [];
  const x = from%8, y = Math.floor(from/8), result = [];
  if (p.type === 'pawn') {
    const d = p.side === 'white' ? 1 : -1;
    if (!inside(y+d)) return [];
    const next = from+d*8;
    if (!board[next]) {
      result.push(next);
      if (y === (d===1 ? 1 : 6) && !board[next+d*8]) result.push(next+d*8);
    }
    for (const dx of [-1,1]) {
      const enemy = board[next+dx];
      if (inside(x+dx) && enemy && enemy.side !== p.side) result.push(next+dx);
    }
    return result;
  }
  const directions = {rook:straight,bishop:diagonal,knight:jumps}[p.type] || [...straight,...diagonal];
  const range = ['king','knight'].includes(p.type) ? 1 : 7;
  for (const [dx,dy] of directions) {
    for (let i=1;i<=range;i++) {
      const a=x+i*dx, b=y+i*dy;
      if (!inside(a) || !inside(b)) break;
      const to=b*8+a;
      if (board[to]?.side === p.side) break;
      result.push(to);
      if (board[to]) break;
    }
  }
  return result;
}

export function snapshot(game) {
  if (!game) return null;
  const moves = game.board.map((p,i) =>
    !game.winner && p?.side === game.turn ? targets(game.board,i) : []);
  return {...game,moves};
}

export function play(game,side,data) {
  if (!game || game.winner || game.turn !== side || data?.ply !== game.ply) return false;
  const {from,to} = data;
  if (![from,to].every(i=>Number.isInteger(i) && i>=0 && i<64)) return false;
  const p = game.board[from], victim = game.board[to];
  if (p?.side !== side || !targets(game.board,from).includes(to)) return false;
  const promoted = p.type === 'pawn' && (to<8 || to>=56);
  game.board[to] = promoted ? piece(side,'queen') : p;
  game.board[from] = null;
  game.last = {from,to,type:p.type,capture:victim?.type || null,promoted};
  game.ply++;
  if (victim?.type === 'king') game.winner = side;
  else game.turn = side === 'white' ? 'black' : 'white';
  return true;
}
