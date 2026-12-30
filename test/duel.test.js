import test from 'node:test';
import assert from 'node:assert/strict';
import {start,piece} from '../game.js';
import {startDuel,control,step,resolve} from '../duel.js';
import {arena,robots} from '../public/robots.js';

function match(a='pawn',b='pawn',from=28,to=35) {
  const game=start();
  game.board.fill(null);
  game.board[from]=piece('white',a);
  game.board[to]=piece('black',b);
  return {game,d:startDuel(game,{from,to,ply:0})};
}
function input(d,side,fields={}) {
  control(d,side,{id:d.id,f:0,r:0,yaw:side==='white'?0:Math.PI,pitch:0,fire:true,...fields});
}
function battle(d,side,bot) {
  for (let i=0;i<1600;i++) {
    if (side) input(d,side);
    const winner=step(d,1/30,bot);
    if (winner) return winner;
  }
  assert.fail('Düello bitmedi');
}
test('Yalnızca geçerli piyon ve kale saldırısı düello başlatır',()=>{
  assert.ok(match('pawn','rook').d);
  assert.ok(match('rook','pawn',27,35).d);
  assert.ok(match('rook','rook',27,35).d);
  assert.equal(match('rook','pawn').d,null);
  assert.equal(match('pawn','king').d,null);
  assert.equal(match('pawn','queen').d,null);
});
test('Geri sayım, geçersiz girdi, ıskalama ve atış aralığı',()=>{
  const {d}=match();
  input(d,'white');
  step(d,.05);
  assert.equal(d.players.black.hp,100);
  d.time=0;
  input(d,'white',{yaw:Math.PI/2});
  step(d,.03);
  assert.equal(d.players.black.hp,100);
  input(d,'white');
  step(d,.03);
  assert.equal(d.players.black.hp,100);
  step(d,.25);
  assert.equal(d.players.black.hp,88);
  input(d,'white',{hp:999,damage:999,yaw:NaN});
  input(d,'white',{id:'old',damage:999});
  assert.equal(d.players.white.hp,100);
  assert.equal(d.inputs.white.yaw,0);
});
test('Siper hasarı azaltır ve piyon hareketini durdurur',()=>{
  const {d}=match();
  d.time=0;
  input(d,'white');
  input(d,'black',{skill:true,fire:false,f:1});
  step(d,.03);
  assert.equal(d.players.black.hp,97);
  assert.equal(d.players.black.z,-6);
  assert.ok(d.players.black.cool>0);
});
test('Kalkan önden korur, arkadan delinir',()=>{
  const {d}=match('pawn','rook');
  d.time=0;
  input(d,'white');
  input(d,'black',{skill:true,fire:false});
  step(d,.03);
  assert.equal(d.players.black.hp,240);
  input(d,'black',{yaw:0,fire:false});
  step(d,.28);
  assert.equal(d.players.black.hp,228);
});
test('Saldıran kazanırsa kalan canla hedefe geçer',()=>{
  const {d,game}=match('rook','pawn',27,35);
  d.players.white.hp=183;
  const winner=battle(d,'white');
  assert.equal(winner,'white');
  assert.ok(resolve(game,d,winner));
  assert.equal(game.board[27],null);
  assert.equal(game.board[35].hp,183);
  assert.equal(game.turn,'black');
  assert.equal(resolve(game,d,winner),false);
});
test('Savunan ATLAS saldıranı yok eder, konumunu ve sırayı alır',()=>{
  const {d,game}=match('pawn','rook');
  const winner=battle(d,null,'black');
  assert.equal(winner,'black');
  resolve(game,d,winner);
  assert.equal(game.board[28],null);
  assert.equal(game.board[35].side,'black');
  assert.equal(game.turn,'black');
  assert.equal(game.ply,1);
});
test('ATLAS saldırırken ateş eder, hareket eder ve kazanabilir',()=>{
  const {d}=match();
  assert.equal(battle(d,null,'white'),'white');
  assert.notEqual(d.players.white.x,0);
});
test('Süre dolunca can oranı, eşitlikte savunan kazanır',()=>{
  const {d}=match('pawn','rook');
  d.time=arena.seconds-.01;
  assert.equal(step(d,.03),'black');
  d.players.black.hp=robots.rook.hp-1;
  assert.equal(step(d,.03),'white');
});
test('Çifte yıkımda savunan 1 canla kalır',()=>{
  const {d}=match();
  d.time=0;
  for (const side of ['white','black']) {
    d.players[side].hp=1;
    input(d,side);
  }
  assert.equal(step(d,.03),'black');
  assert.equal(d.players.black.hp,1);
});
test('Piyon düelloyla son sıraya ulaşınca vezir olur',()=>{
  const {d,game}=match('pawn','rook',48,57);
  resolve(game,d,battle(d,'white'));
  assert.equal(game.board[57].type,'queen');
});
