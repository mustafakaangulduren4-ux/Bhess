import {robots,supportsDuel} from './robots.js';
const el=id=>document.getElementById(id);
const clamp=(n,a,b)=>Math.max(a,Math.min(n,b));

export function pilotMode({draw,socket,current,from,position,cancel}) {
  const {game,side,code}=current, unit=game.board[from], legal=game.moves[from];
  const white=side==='white', host=el('viewport'), grid=el('grid');
  const keys=new Set(), listeners=new AbortController();
  const on=(obj,name,fn)=>obj.addEventListener(name,fn,{signal:listeners.signal,passive:false});
  const send=(action,extra={})=>{
    if (socket.connected) socket.emit('move',{action,code,from,ply:game.ply,...extra});
  };
  let yaw=white?0:Math.PI,pitch=.29,third=false,closed=false,locked=false;
  let server={x:from%8-3.5,z:3.5-Math.floor(from/8),square:from,ready:false};
  let x=server.x,z=server.z,target=legal[0],pending=false,frame,lastTime=performance.now();
  let dirty=true,lastInput=0,warning='';
  const arrow=document.createElement('div');
  arrow.id='arrow';
  arrow.textContent='▲';
  grid.append(arrow);
  document.body.classList.add('piloting');
  draw?.enter(from,game.board,legal);
  el('unit').textContent=robots[unit.type].name+'  /  '+position(from)+'  ·  '+unit.hp+' can';
  const cell=i=>el(position(i));
  function hud() {
    el('mode').textContent=(draw?(third?'ÜÇÜNCÜ ŞAHIS':'KOKPİT'):'2D')+'   /   '+(white?'BEYAZ':'SİYAH');
    el('telemetry').textContent='Konum '+position(server.square)+'   ·   Hızlı hedef '+position(target);
    const prompt=el('prompt');
    prompt.classList.toggle('ready',server.ready);
    prompt.textContent=warning || (pending?'Onay bekleniyor…':server.fast?'Hızlı geçiş…':
      server.ready?'E  ·  '+position(server.square)+(supportsDuel(unit,game.board[server.square])?' · Düelloya gir':game.board[server.square]?' üzerindeki rakibi al':' karesine hamle yap'):
      'Boşluk  →  '+position(target)+(locked?'':'   /   Fareyle bakmak için sahneye tıkla'));
    for (const i of legal) cell(i).classList.toggle('aim',i===target);
    grid.querySelector('.here')?.classList.remove('here');
    cell(server.square).classList.add('here');
    dirty=true;
  }
  function choose(i) {
    if (!legal.includes(i)) return;
    target=i;
    warning='';
    hud();
  }
  function cycle(dir) {
    choose(legal[(legal.indexOf(target)+dir+legal.length)%legal.length]);
  }
  function walk() {
    if (closed || pending) return;
    const f=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));
    const r=Number(keys.has('KeyD'))-Number(keys.has('KeyA'));
    const len=Math.hypot(f,r)||1;
    send('walk',{dx:clamp((f*Math.sin(yaw)+r*Math.cos(yaw))/len,-1,1),
                 dz:clamp((-f*Math.cos(yaw)+r*Math.sin(yaw))/len,-1,1)});
    lastInput=performance.now();
  }
  function tick(now) {
    if (closed) return;
    const k=1-Math.exp(-Math.max(0,now-lastTime)/35);
    lastTime=now;
    if (keys.size && now-lastInput>=90) walk();
    if (dirty || Math.hypot(x-server.x,z-server.z)>.001) {
      x+=(server.x-x)*k;
      z+=(server.z-z)*k;
      draw?.pilot({x,z,yaw,pitch,third,target});
      arrow.style.left=(50+(white?1:-1)*x*12.5)+'%';
      arrow.style.top=(50+(white?1:-1)*z*12.5)+'%';
      arrow.style.transform='translate(-50%,-50%) rotate('+(yaw-(white?0:Math.PI))+'rad)';
      dirty=false;
    }
    frame=requestAnimationFrame(tick);
  }
  function stop() {
    if (closed) return;
    closed=true;
    listeners.abort();
    cancelAnimationFrame(frame);
    if (document.pointerLockElement===host) document.exitPointerLock();
    arrow.remove();
    grid.querySelectorAll('.aim,.here').forEach(e=>e.classList.remove('aim','here'));
    document.body.classList.remove('piloting');
    draw?.exit();
  }
  function abort() {
    if (closed || pending) return;
    send('cancel');
    stop();
    cancel();
  }
  function lock() {
    if (!draw || closed || !host.requestPointerLock) return;
    try { host.requestPointerLock()?.catch(()=>{}); } catch {}
  }
  on(document,'pointerlockchange',()=>{
    const was=locked;
    locked=document.pointerLockElement===host;
    if (was && !locked) return abort();
    if (locked) hud();
  });
  on(host,'click',e=>{if (!grid.contains(e.target)) lock();});
  on(document,'mousemove',e=>{
    if (!locked && !(e.buttons&1)) return;
    yaw+=e.movementX*.0025;
    pitch=clamp(pitch+e.movementY*.0025,-.95,1.45);
    dirty=true;
  });
  on(window,'wheel',e=>{
    e.preventDefault();
    if (e.deltaY) cycle(Math.sign(e.deltaY));
  });
  on(window,'keydown',e=>{
    const key=e.code;
    if (!['KeyW','KeyA','KeyS','KeyD','KeyV','KeyE','Space','Escape','Tab'].includes(key)) return;
    e.preventDefault();
    if (e.repeat || pending) return;
    warning='';
    if (key==='Escape') return abort();
    if (key==='Tab') return cycle(e.shiftKey?-1:1);
    if (key==='KeyV') third=!third;
    else if (key==='Space') {
      keys.clear();
      send('dash',{to:target});
    } else if (key==='KeyE') {
      if (server.ready) {
        pending=true;
        send('confirm',{to:server.square});
      } else warning='Önce işaretli bir kareye ulaş.';
    } else {
      keys.add(key);
      walk();
    }
    hud();
  });
  on(window,'keyup',e=>{if (keys.delete(e.code)) walk();});
  on(window,'blur',()=>{keys.clear();walk();});
  send('select');
  hud();
  lock();
  frame=requestAnimationFrame(tick);
  return {stop,choose,receive(pos){
    if (pos.ply!==game.ply || pos.from!==from) return;
    server=pos;
    warning='';
    hud();
  }};
}
