import test from 'node:test';
import assert from 'node:assert/strict';
import {start,play,snapshot,piece,targets} from '../game.js';
import {robots} from '../public/robots.js';

const empty=()=>Array(64).fill(null);
test('32 taş, doğru dizilim, 20 ilk hamle',()=>{
  const g=start();
  assert.equal(g.board.filter(Boolean).length,32);
  assert.equal(g.board[3].type,'queen');
  assert.equal(g.board[60].type,'king');
  assert.equal(snapshot(g).moves.flat().length,20);
  assert.deepEqual(targets(g.board,1),[18,16]);
  assert.deepEqual(targets(g.board,0),[]);
});
test('Tüm hareket türleri, sınırlar ve rok yasağı',()=>{
  for(const [type,count] of Object.entries({knight:8,bishop:13,king:8,queen:27,rook:14,pawn:1})){
    const b=empty();
    b[27]=piece('white',type);
    assert.equal(targets(b,27).length,count);
  }
  const b=empty();
  b[4]=piece('white','king');
  b[7]=piece('white','rook');
  assert.ok(!targets(b,4).includes(6));
  b[5]=piece('black','bishop');
  assert.deepEqual(targets(b,7).sort((x,y)=>x-y),[5,6,15,23,31,39,47,55,63]);
});
test('Piyon engel, çapraz alma, kenar ve geçerken alma yasağı',()=>{
  const b=empty();
  b[8]=piece('white','pawn');
  for(const n of [15,16,17]) b[n]=piece('black','pawn');
  assert.deepEqual(targets(b,8),[17]);
  b[32]=piece('white','pawn');
  b[33]=piece('black','pawn');
  assert.deepEqual(targets(b,32),[40]);
});
test('İki tarafta da otomatik vezir ve sunucu canı',()=>{
  for(const [turn,from,to] of [['white',48,56],['black',9,1]]){
    const g={...start(),turn,board:empty()};
    g.board[from]=piece(turn,'pawn');
    assert.ok(play(g,turn,{from,to,ply:0,hp:99999}));
    assert.deepEqual(g.board[to],{side:turn,type:'queen',hp:robots.queen.hp});
  }
});
test('Yanlış sıra, sahte hamle ve eski durum reddi',()=>{
  const g=start();
  for(const [side,from,to,ply] of [['black',48,40,0],['white',48,40,0],['white',8,40,0],['white',8,16,9],['white',-1,2,0],['white','8',16,0]]){
    assert.equal(play(g,side,{from,to,ply}),false);
    assert.deepEqual(g,start());
  }
});
test('Şah tehdidi maçı bitirmez, şah alınırsa maç kilitlenir',()=>{
  const g={...start(),board:empty()};
  g.board[0]=piece('white','king');
  g.board[8]=piece('black','king');
  g.board[63]=piece('black','rook');
  assert.ok(play(g,'white',{from:0,to:8,ply:0}));
  assert.equal(g.winner,'white');
  assert.equal(snapshot(g).moves.flat().length,0);
  assert.equal(play(g,'black',{from:63,to:62,ply:1}),false);
});
