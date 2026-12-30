import {arena,robots} from './robots.js';
import {arenaView} from './arena.js';

export function combat({draw,socket,current,first,position}) {
  const side=current.side,enemy=side==='white'?'black':'white';
  const host=document.getElementById('viewport');
  const panel=document.createElement('section');
  panel.id='fight';
  panel.innerHTML=`
   <div class="duelHead">
     <div id="own"><strong></strong><progress></progress><output></output></div>
     <div id="clock"></div>
     <div id="opponent"><strong></strong><progress></progress><output></output></div>
   </div>
   <div id="aim">＋</div><div id="hit"></div><div id="count"></div>
   <canvas id="radar" width="180" height="180"></canvas>
   <div id="power"></div><div id="help"></div>
   <div id="controls">WASD　Hareket　 /　 Sol tık　Ateş　 /　 Q　Özel yetenek　 /　 Esc　Fareyi bırak</div>`;
  document.body.append(panel);
  document.body.classList.add('dueling');
  const get=id=>panel.querySelector('#'+id);
  const radar=get('radar'),ctx=radar.getContext('2d');
  if (!draw) panel.classList.add('mapOnly');
  const view=draw && arenaView(draw.renderer,side,first.players);
  const listeners=new AbortController(), keys=new Set();
  const on=(e,type,fn)=>e.addEventListener(type,fn,{signal:listeners.signal});
  const spec=robots[first.players[side].type];
  const role=side===first.attack?'Saldıran':'Savunan';
  const label=role+'  /  '+position(first.to);
  let state=first,frame,yaw=first.players[side].yaw,pitch=0,fire=false;
  let lockAt=performance.now();
  let hitUntil=0,hurtUntil=0,flash=0,enemyFlash=0;
  const me={...first.players[side]},them={...first.players[enemy]};
  function send(skill=false) {
    if (!socket.connected) return;
    socket.emit('combatInput',{id:first.id,yaw,pitch,fire,skill,
      f:Number(keys.has('KeyW'))-Number(keys.has('KeyS')),
      r:Number(keys.has('KeyD'))-Number(keys.has('KeyA'))});
  }
  function receive(data) {
    if (data.id!==first.id) return;
    const a=data.players[side],b=data.players[enemy],now=performance.now();
    if (a.hp<state.players[side].hp) hurtUntil=now+230;
    if (a.shots!==state.players[side].shots) {
      flash=now+90;
      if (a.hit>0) {
        hitUntil=now+260;
        get('hit').textContent='−'+a.hit;
      }
    }
    if (b.shots!==state.players[enemy].shots) enemyFlash=now+90;
    state=data;
    for(const [id,p] of [['own',a],['opponent',b]]) {
      const info=robots[p.type],box=get(id);
      box.querySelector('strong').textContent=(p===a?label:'Rakip')+' · '+info.name;
      box.querySelector('progress').max=info.hp;
      box.querySelector('progress').value=p.hp;
      box.querySelector('output').textContent=p.hp+' / '+info.hp+(p.guard>0?'  ·  '+info.skill:'');
    }
    get('clock').textContent=Math.ceil(arena.seconds-Math.max(0,state.time))+' sn';
    get('count').textContent=state.time<0?Math.ceil(-state.time):'';
    get('power').textContent=spec.weapon+'   /   Q  '+spec.skill+'  ·  '+(a.guard>0?'Aktif '+a.guard.toFixed(1)+' sn':a.cool>0?a.cool.toFixed(1)+' sn':'Hazır');
    get('power').classList.toggle('guard',a.guard>0);
    get('help').textContent=document.pointerLockElement===host?'':'Fare kontrolü için sahneye tıkla';
  }
  function paint() {
    ctx.fillStyle='#081420';
    ctx.fillRect(0,0,180,180);
    ctx.strokeStyle='#274558';
    for(let i=10;i<=170;i+=20) {
      ctx.strokeRect(i,10,0,160);ctx.strokeRect(10,i,160,0);
    }
    for (const p of [them,me]) {
      ctx.save();
      ctx.translate(90+8*p.x,90+8*p.z);
      ctx.rotate(p===me?yaw:p.yaw);
      ctx.fillStyle=p===me?'#63f1ff':'#ff794a';
      ctx.beginPath();ctx.moveTo(0,-9);ctx.lineTo(6,6);ctx.lineTo(0,3);ctx.lineTo(-6,6);ctx.fill();
      ctx.restore();
    }
  }
  function tick(now) {
    for(const [p,s] of [[me,side],[them,enemy]]) {
      const next=state.players[s];
      p.x+=(next.x-p.x)*.58;p.z+=(next.z-p.z)*.58;
      p.yaw=next.yaw;p.pitch=next.pitch;p.guard=next.guard;
    }
    me.flash=flash-now;them.flash=enemyFlash-now;
    panel.classList.toggle('hurt',hurtUntil>now);
    get('hit').hidden=hitUntil<now;
    get('aim').style.color=flash>now?'#ffaf68':'white';
    view?.render(me,them,yaw,pitch);
    paint();
    frame=requestAnimationFrame(tick);
  }
  on(host,'mousedown',e=>{
    if (e.button!==0) return;
    if (document.pointerLockElement!==host) {
      lockAt=performance.now();
      try {host.requestPointerLock?.()?.catch(()=>{});} catch {}
    }
    fire=true;send();
  });
  on(window,'mouseup',e=>{if (e.button===0) {fire=false;send();}});
  on(window,'mousemove',e=>{
    if (document.pointerLockElement!==host && !(e.buttons&1)) return;
    // Ignore the pointer warp some browsers report on lock.
    if (performance.now()-lockAt<350 && Math.hypot(e.movementX,e.movementY)>120) return;
    yaw+=e.movementX*.0024;
    pitch=draw?Math.max(-1.22,Math.min(1.22,pitch+e.movementY*.0024)):0;
  });
  on(window,'keydown',e=>{
    if (!['KeyW','KeyA','KeyS','KeyD','KeyQ'].includes(e.code) || e.repeat) return;
    e.preventDefault();
    keys.add(e.code);
    send(e.code==='KeyQ');
  });
  on(window,'keyup',e=>{if (keys.delete(e.code)) send();});
  function release(){fire=false;keys.clear();send();}
  on(window,'blur',release);
  on(document,'pointerlockchange',()=>{lockAt=performance.now();if (document.pointerLockElement!==host) release();});
  const timer=setInterval(()=>send(),50);
  receive(first);
  frame=requestAnimationFrame(tick);
  return {receive,stop(){
    listeners.abort();clearInterval(timer);cancelAnimationFrame(frame);
    if (document.pointerLockElement===host) document.exitPointerLock();
    panel.remove();
    document.body.classList.remove('dueling');
    view?.dispose();
  }};
}
