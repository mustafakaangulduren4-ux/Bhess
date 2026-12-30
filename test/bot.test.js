import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {io} from 'socket.io-client';
import {lobby} from '../server.js';
import {chooseMove} from '../bot.js';
import {piece,start,play} from '../game.js';

test('ATLAS rakip şahı alır ve biten maçta oynamaz',()=>{
  const game=start();
  game.board.fill(null);
  game.board[0]=piece('white','rook');
  game.board[8]=piece('black','king');
  game.board[1]=piece('black','queen');
  const move=chooseMove(game);
  assert.equal(move.to,8);
  assert.ok(play(game,'white',move));
  assert.equal(chooseMove(game),null);
});

test('Oda sahibi renk seçer, misafir değiştiremez, bot boş yeri alır', {timeout:8000},async t=>{
  const {http,io:server}=lobby();
  http.listen(0,'127.0.0.1');
  await once(http,'listening');
  const url='http://127.0.0.1:'+http.address().port;
  const a=io(url),b=io(url);
  t.after(()=>{a.close();b.close();server.close();});
  const act=async(s,event,data,reply='state')=>{
    const result=once(s,reply);
    s.emit(event,data);
    return (await result)[0];
  };
  const host=await act(a,'enter',{name:'A',mode:'create',color:'black'});
  assert.ok(host.host);
  assert.equal(host.side,'black');
  const full=once(a,'state');
  const guest=await act(b,'enter',{name:'B',mode:'join',code:host.code,color:'black',bot:true});
  assert.equal(guest.side,'white');
  assert.equal(guest.host,false);
  assert.equal(guest.bot,null);
  assert.equal((await full)[0].game.turn,'white');
  b.emit('setup','switch');
  b.emit('setup','bot');
  const waiting=once(a,'state');
  await act(b,'leave');
  assert.deepEqual((await waiting)[0].players,[null,'A']);
  assert.equal((await act(a,'setup','switch')).side,'white');
  const solo=await act(a,'setup','bot');
  assert.equal(solo.bot,'black');
  assert.match(await act(b,'enter',{name:'B',mode:'join',code:host.code},'notice'),/dolu/);
  await act(a,'leave');
  assert.match(await act(b,'enter',{name:'B',mode:'join',code:host.code},'notice'),/bulunamadı/);
  const second=await act(a,'enter',{name:'A',mode:'create',bot:true,color:'black'});
  assert.equal(second.bot,'white');
  const [next]=await once(a,'state');
  assert.equal(next.game.ply,1);
  assert.equal(next.game.turn,'black');
});
