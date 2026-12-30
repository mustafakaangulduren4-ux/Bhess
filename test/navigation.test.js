import test from 'node:test';
import assert from 'node:assert/strict';
import {start} from '../game.js';
import {begin,steer,advance,location} from '../navigation.js';

test('Seçim, engelli taş ve sıra doğrulaması',()=>{
  const g=start();
  for(const i of [0,3,4,16,48,64,-1,NaN]) assert.equal(begin(g,'white',i),null);
  assert.equal(begin(g,'black',48),null);
  assert.ok(begin(g,'white',1));
});
test('Yürüyüş hız sınırı, zaman aşımı, saha sınırı ve geçerli kare',()=>{
  const g=start(),nav=begin(g,'white',12);
  assert.equal(steer(nav,{dx:Infinity,dz:0},0),false);
  steer(nav,{dx:1,dz:1},0);
  advance(nav,.2,200);
  assert.ok(Math.abs(Math.hypot(nav.x-.5,nav.z-2.5)-nav.speed*.2)<.001);
  const prev=location(nav);
  advance(nav,.2,600);
  assert.deepEqual(location(nav),prev);
  for(let i=0;i<100;i++) {
    steer(nav,{dx:0,dz:-1},i*100);
    advance(nav,.1,i*100);
    if (i===4) assert.equal(location(nav).ready,true);
  }
  assert.equal(nav.z,-3.8);
  assert.equal(location(nav).ready,false);
  assert.equal(g.board[12].type,'pawn');
  assert.equal(g.ply,0);
});
test('Siyah piyon ve at ile hızlı geçiş yalnızca yasal hedefte tamamlanır',()=>{
  for(const [side,from,to] of [['black',51,35],['white',1,18]]) {
    const g=start();
    g.turn=side;
    const nav=begin(g,side,from);
    assert.equal(steer(nav,{action:'dash',to:0},0),false);
    assert.ok(steer(nav,{action:'dash',to},0));
    advance(nav,.1,100);
    assert.equal(location(nav).ready,false);
    for(let i=0;i<10;i++) advance(nav,.05,150+i*50);
    assert.equal(location(nav).square,to);
    assert.equal(location(nav).ready,true);
  }
});
