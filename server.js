import {startDuel,control,step,resolve} from './duel.js';
import {chooseMove} from './bot.js';
import {begin,steer,advance,location} from './navigation.js';
import { start, snapshot, play } from './game.js';
import express from 'express';
import { createServer } from 'node:http';
import { randomInt } from 'node:crypto';
import { Server } from 'socket.io';

const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const sides = ['white', 'black'];

const opposite=side=>side==='white'?'black':'white';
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

  function perform(code,room,move) {
    const game=room.game;
    if (room.duel) return false;
    const d=startDuel(game,move);
    if (!d) {
      if (!play(game,game.turn,move)) return false;
      broadcast(code,room);
      return true;
    }
    room.duel=d;
    function publish(event) {
      const {id,players,time,attack,from,to}=d;
      for (const side of sides) room[side]?.emit(event,{id,players,time,attack,from,to});
    }
    publish('duel');
    let last=performance.now();
    room.loop=setInterval(()=>{
      const now=performance.now();
      const winner=step(d,Math.min(.1,(now-last)/1000),room.bot);
      last=now;
      if (!winner) return publish('combat');
      clearInterval(room.loop);
      room.duel=null;
      resolve(game,d,winner);
      broadcast(code,room);
    },1000/30);
    return true;
  }

  function broadcast(code, room) {
    const players = sides.map(side => room.bot===side ? 'ATLAS · BOT' : room[side]?.name ?? null);
    const full = players.every(Boolean);
    if (!full) room.game = null;
    else room.game ??= start();
    const game = snapshot(room.game);
    for (const side of sides) {
      room[side]?.emit('state', {code,side,players,full,game,bot:room.bot,host:side===room.host});
    }
    if (room.bot && room.game?.turn===room.bot && !room.game.winner && !room.timer) {
      room.timer=setTimeout(()=>{
        room.timer=null;
        if (rooms.get(code)!==room || room.game?.turn!==room.bot) return;
        const move=chooseMove(room.game);
        if (move) perform(code,room,move);
      },750);
    }
  }

  io.on('connection', socket => {
    let nav=null, timer=null;
    function reset() {
      clearInterval(timer);
      timer=null;
      nav=null;
    }
    function sendPosition() {
      socket.emit('position',{...location(nav),from:nav.from,ply:nav.game.ply});
    }
    function run() {
      if (timer) return;
      let prev=performance.now();
      timer=setInterval(()=>{
        if (rooms.get(socket.data.code)?.game!==nav.game) return reset();
        const now=performance.now();
        advance(nav,Math.min(.08,(now-prev)/1000),now);
        prev=now;
        sendPosition();
        if (!nav.dash && !nav.dx && !nav.dz) {
          clearInterval(timer);
          timer=null;
        }
      },1000/30);
    }
    function leave() {
      reset();
      const { code, side } = socket.data;
      const room = rooms.get(code);
      if (!room || room[side] !== socket) return;
      clearInterval(room.loop);
      room.duel=null;
      delete room[side];
      socket.data = {};
      if (!room.white && !room.black) {
        clearTimeout(room.timer);
        rooms.delete(code);
      } else {
        room.host=opposite(side);
        broadcast(code, room);
      }
      if (socket.connected) socket.emit('state', null);
    }
    socket.on('disconnect', leave);
    socket.on('leave', leave);
    socket.on('setup', action=>{
      const {code,side}=socket.data;
      const room=rooms.get(code);
      if (!room || room[side]!==socket || room.host!==side || room.game) return;
      if (action==='switch') {
        delete room[side];
        socket.data.side=room.host=opposite(side);
        room[room.host]=socket;
      } else if (action==='bot') room.bot=opposite(side);
      else return;
      broadcast(code,room);
    });
    socket.on('combatInput',input=>{
      const {code,side}=socket.data;
      const room=rooms.get(code);
      if (room?.duel && room[side]===socket) control(room.duel,side,input);
    });
    socket.on('move', data => {
      const {code,side}=socket.data;
      const room=rooms.get(code), game=room?.game;
      if (room?.duel) return;
      const invalid=()=>socket.emit('notice','Hamle geçersiz. Sırayı ve hedefi kontrol et.');
      if (!game || room[side]!==socket || data?.code!==code || data.ply!==game.ply ||
          game.turn!==side || game.winner) return invalid();
      if (data.action==='select') {
        reset();
        nav=begin(game,side,data.from);
        if (!nav) return invalid();
        nav.game=game;
        return sendPosition();
      }
      if (!nav || nav.game!==game || nav.from!==data.from) return invalid();
      if (data.action==='cancel') return reset();
      if (data.action==='walk' || data.action==='dash') {
        if (!steer(nav,data,performance.now())) return invalid();
        run();
        return;
      }
      const {square,ready}=location(nav);
      if (data.action!=='confirm' || !ready || data.to!==square ||
          !perform(code,room,{from:nav.from,to:square,ply:data.ply})) return invalid();
      reset();
    });
    socket.on('enter', data => {
      const fail = message => socket.emit('notice', message);
      if (socket.data.code) return fail('Önce mevcut odadan ayrıl.');
      const name = typeof data?.name === 'string' ? data.name.trim() : '';
      if (!/^[\p{L}\p{N} _.-]{1,18}$/u.test(name)) return fail('Ad için 1–18 harf, rakam, boşluk, nokta, tire veya alt çizgi kullan.');
      let code;
      if (data.mode === 'create') {
        code = createCode();
        const host=data.color==='black'?'black':'white';
        rooms.set(code,{host,bot:data.bot===true?opposite(host):null});
      } else if (data.mode === 'join' && typeof data.code === 'string') {
        code = data.code.trim().toUpperCase();
      }
      const room = rooms.get(code);
      if (!room) return fail('Oda bulunamadı. Kodu kontrol et.');
      const side = data.mode==='create' ? room.host : sides.find(s => !room[s] && s!==room.bot);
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
