import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { io } from 'socket.io-client';
import { lobby } from '../server.js';

test('Lobi, kapasite, ayrılma ve temizlik', {timeout:10000}, async t => {
  const server = lobby();
  server.http.listen(0,'127.0.0.1');
  await once(server.http,'listening');
  const url = 'http://127.0.0.1:' + server.http.address().port;
  const clients = Array.from({length:3}, () => io(url,{autoConnect:false}));
  t.after(() => {
    clients.forEach(c => c.close());
    server.io.close();
  });
  assert.deepEqual(await (await fetch(url+'/health')).json(),{ok:true});
  await Promise.all(clients.map(c => once(c.connect(),'connect')));
  const [a,b,c] = clients;
  async function enter(client, name, code, event='state') {
    const result = once(client,event);
    client.emit('enter',{name,code,mode:code?'join':'create',side:'white'});
    return (await result)[0];
  }
  assert.match(await enter(a,' ','','notice'),/Ad/);
  const {code,side} = await enter(a,'Alp');
  assert.equal(side,'white');
  assert.match(code,/^[A-Z2-9]{6}$/);
  assert.match(await enter(a,'Alp',code,'notice'),/ayrıl/);
  const first = once(a,'state');
  const second = await enter(b,'Çağrı',code.toLowerCase());
  assert.equal(second.side,'black');
  assert.equal(second.full,true);
  assert.deepEqual((await first)[0].players,second.players);
  assert.match(await enter(c,'Can',code,'notice'),/dolu/);
  const rejected=once(b,'notice');
  b.emit('move',{code,from:52,to:36,ply:0});
  assert.match((await rejected)[0],/geçersiz/);
  const synced=Promise.all([once(a,'state'),once(b,'state')]);
  a.emit('move',{code,from:12,to:28,ply:0,hp:900});
  const [[white],[black]]=await synced;
  assert.deepEqual(white.game,black.game);
  assert.equal(white.game.turn,'black');
  assert.equal(white.game.board[28].hp,second.game.board[12].hp);
  const left = once(b,'state');
  a.emit('leave');
  assert.deepEqual((await left)[0].players,[null,'Çağrı']);
  const restart=await enter(c,'Can',code);
  assert.equal(restart.side,'white');
  assert.equal(restart.game.ply,0);
  const alone = once(c,'state');
  b.disconnect();
  assert.equal((await alone)[0].full,false);
  c.emit('leave');
  await once(c,'state');
  assert.match(await enter(c,'Can',code,'notice'),/bulunamadı/);
});
