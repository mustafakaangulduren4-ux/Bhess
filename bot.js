import {targets,play} from './game.js';

const value={pawn:100,knight:320,bishop:335,rook:500,queen:900,king:100000};
function options(game) {
  const moves=[];
  game.board.forEach((p,from)=>{
    if (p?.side!==game.turn) return;
    for (const to of targets(game.board,from)) moves.push({from,to,ply:game.ply});
  });
  return moves;
}

function gain(board,{from,to}) {
  return (value[board[to]?.type]||0) +
    (board[from].type==='pawn' && (to<8 || to>=56) ? 800 : 0);
}

// Her aday için rakibin en değerli cevabını da hesaba kat.
export function chooseMove(game) {
  if (!game || game.winner) return null;
  let best=null,score=-Infinity;
  for (const move of options(game)) {
    const next={...game,board:game.board.slice()};
    play(next,game.turn,move);
    if (next.winner) return move;
    let risk=0;
    for (const reply of options(next)) risk=Math.max(risk,gain(next.board,reply));
    const center=7-Math.abs(move.to%8-3.5)-Math.abs(Math.floor(move.to/8)-3.5);
    const progress=(game.turn==='white'?1:-1)*(Math.floor(move.to/8)-Math.floor(move.from/8));
    const rating=gain(game.board,move)-risk+center*3+progress*2+Math.random()*5;
    if (rating>score) { best=move; score=rating; }
  }
  return best;
}
