import { start, snapshot, play } from './game.js';
import express from 'express';
import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { Server } from 'socket.io';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sides = ['white', 'black'];

export function lobby() {
  const app = express();
  const http = createServer(app);
  const io = new Server(http, { maxHttpBufferSize: 4096 });
  const rooms = new Map();
  app.get('/health', (_, res) => res.json({ ok: true }));
  app.use('/three', express.static(import.meta.dirname + '/node_modules/three/build'));
  app.use(express.static(import.meta.dirname + '/public'));

  function createCode() {
    let code;
    do {
      code = Array.from({length: 6}, () => alphabet[randomInt(alphabet.length)]).join('');
    } while (rooms.has(code));
    return code;
  }

  function broadcast(code, room) {
    const players = sides.map(side => room[side]?.name ?? null);
    const full = players.every(Boolean);
    if (!full) room.game = null;
    else room.game ??= start();
    const game = snapshot(room.game);
    for (const side of sides) {
      room[side]?.emit('state', {code, side, players, full, game});
    }
  }

  io.on('connection', socket => {
    function leave() {
      const { code, side } = socket.data;
      const room = rooms.get(code);
      if (!room || room[side] !== socket) return;
      delete room[side];
      socket.data = {};
      if (!room.white && !room.black) rooms.delete(code);
      else broadcast(code, room);
      if (socket.connected) socket.emit('state', null);
    }
    socket.on('disconnect', leave);
    socket.on('leave', leave);
    socket.on('move', data => {
      const {code,side} = socket.data;
      const room = rooms.get(code);
      if (!room || room[side] !== socket) return;
      if (data?.code !== code || !play(room.game,side,data)) {
        socket.emit('notice','Hamle geçersiz. Sırayı ve hedefi kontrol et.');
        return;
      }
      broadcast(code,room);
    });
    socket.on('enter', data => {
      const fail = message => socket.emit('notice', message);
      if (socket.data.code) return fail('Önce mevcut odadan ayrıl.');
      const name = typeof data?.name === 'string' ? data.name.trim() : '';
      if (!/^[\p{L}\p{N} _.-]{1,18}$/u.test(name)) return fail('Ad için 1–18 harf, rakam, boşluk, nokta, tire veya alt çizgi kullan.');
      let code;
      if (data.mode === 'create') {
        code = createCode();
        rooms.set(code, {});
      } else if (data.mode === 'join' && typeof data.code === 'string') {
        code = data.code.trim().toUpperCase();
      }
      const room = rooms.get(code);
      if (!room) return fail('Oda bulunamadı. Kodu kontrol et.');
      const side = sides.find(s => !room[s]);
      if (!side) return fail('Oda dolu. İki oyuncu bağlı.');
      socket.data = {code, side};
      socket.name = name;
      room[side] = socket;
      broadcast(code, room);
    });
  });
  return {http, io};
}
if (import.meta.main) {
  const port = Number(process.env.PORT || 3000);
  lobby().http.listen(port, '0.0.0.0', () => console.log('TİTAN • Port', port));
}
