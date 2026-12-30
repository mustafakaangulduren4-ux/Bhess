import * as T from '/three/three.module.js';
import { robots } from './robots.js';

const cube = new T.BoxGeometry();
const drum = new T.CylinderGeometry(.5,.5,1,12);
const spike = new T.ConeGeometry(.5,1,4);
const materials = new Map();
function part(root, color, x,y,z, w,h,d, shape=cube, lit=false) {
  const key = color + ':' + lit;
  if (!materials.has(key)) materials.set(key,lit ? new T.MeshBasicMaterial({color}) :
    new T.MeshStandardMaterial({color,metalness:.32,roughness:.52}));
  const mesh = new T.Mesh(shape,materials.get(key));
  mesh.position.set(x,y,z);
  mesh.scale.set(w,h,d);
  root.add(mesh);
  return mesh;
}

export function robot(type,side) {
  const root = new T.Group();
  const white = side==='white';
  const plate = white ? 0xdcebf4 : 0x41485b;
  const edge = white ? 0x749ab1 : 0x202337;
  const light = white ? 0x36f5ff : 0xff672e;
  const joint = 0x101a28;
  const box = (...args)=>part(root,...args);
  const glow = (x,y,z,w,h,d)=>box(light,x,y,z,w,h,d,cube,true);
  const heavy = type==='rook', small=type==='pawn';
  const width = heavy ? .46 : .34;
  box(joint,0,.045,0,.79,.09,.79,drum);
  box(light,0,.09,0,.77,.025,.77,drum,true);
  box(edge,0,.115,0,.70,.035,.70,drum);
  for (const s of [-1,1]) {
    box(joint,s*.115,.29,0,.13,.32,.14);
    box(plate,s*.13,.21,.04,.17,.15,.27);
    box(edge,s*.13,.30,.075,.15,.12,.16);
    const arm = s*(width/2+.085);
    box(joint,arm,.51,0,.12,.30,.14);
    box(plate,arm,.645,0,heavy?.23:.17,heavy?.27:.16,heavy?.39:.26).rotation.z=-s*.14;
    box(edge,arm,.445,.10,heavy?.21:.145,.19,.21);
    glow(arm,.737,0,.042,.018,.17);
    if (heavy) {
      box(joint,arm,.81,.025,.175,.14,.32);
      box(plate,arm,.9,0,.18,.05,.25);
      glow(arm,.82,.19,.11,.045,.02);
    }
    if (type==='queen') {
      box(plate,s*.30,.78,-.14,.11,.44,.12,spike).rotation.z=-s*.48;
      glow(s*.31,.81,-.08,.035,.24,.04).rotation.z=-s*.48;
    }
    if (type==='king') {
      box(edge,s*.24,.73,-.15,.12,.4,.16);
      box(0xffc55a,s*.24,.94,-.15,.12,.05,.16);
    }
  }
  // Sırt zırhı ve güç hücreleri oyuncuya bakan tarafta da görünür.
  box(joint,0,.59,-.157,width*.82,.23,.078);
  for (const s of [-1,1]) {
    box(edge,s*.085,.59,-.185,.07,.22,.055);
    glow(s*.085,.61,-.219,.033,.14,.018);
  }
  glow(0,.8,-.12,.12,.027,.025);
  box(joint,0,.45,0,.28,.19,.22);
  box(plate,0,.596,0,width,.25,.28);
  box(edge,0,.62,.145,width*.86,.14,.05);
  glow(0,.63,.18,.105,.085,.03).rotation.z=.785;
  box(joint,0,.765,0,.22,.17,.23);
  box(plate,0,.844,-.02,.255,.09,.22);
  glow(0,.79,.122,.195,.045,.03);
  if (small) {
    box(plate,0,.88,0,.26,.14,.255,drum);
    glow(0,.956,0,.07,.02,.18);
  } else if (type==='knight') {
    box(edge,0,.84,.15,.20,.17,.34).rotation.x=.34;
    box(plate,0,.94,.09,.17,.09,.32).rotation.x=.34;
    for (let i=0;i<3;i++) box(light,0,.98-i*.045,-.02-i*.08,.06,.18,.07,spike,true).rotation.x=-.5;
  } else if (type==='bishop') {
    box(plate,0,.98,0,.32,.30,.32,spike);
    glow(0,.97,.083,.035,.23,.032).rotation.x=-.42;
    box(joint,.25,.65,.2,.10,.10,.49,drum).rotation.x=Math.PI/2;
    glow(.25,.65,.443,.07,.07,.02);
  } else if (type==='queen') {
    for (let i=-2;i<=2;i++) box(light,i*.073,.945,0,.085,.19,.12,spike,true).rotation.z=-i*.19;
  } else if (type==='king') {
    box(0xffce68,0,1,0,.075,.30,.085,cube,true);
    box(0xffce68,0,1.045,0,.26,.075,.085,cube,true);
  }
  const height = new T.Box3().setFromObject(root).max.y;
  root.scale.set(small?.79:1,robots[type].height/height,small?.79:1);
  return root;
}

export function createScene(host) {
  const renderer = new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  host.prepend(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-4.3,4.3,4.3,-4.3,.1,60);
  scene.add(new T.HemisphereLight(0xe5f5ff,0x8599aa,1.75));
  const sun = new T.DirectionalLight(0xfff8ed,2.45);
  sun.position.set(-5,9,4);
  scene.add(sun);
  const rim = new T.DirectionalLight(0x83ceff,2);
  rim.position.set(1,3,-6);
  scene.add(rim);
  part(scene,0x192d3b,0,-.17,0,8.48,.28,8.48);
  for (const s of [-1,1]) {
    part(scene,0x567687,s*4.13,-.03,0,.035,.05,8.30);
    part(scene,0x567687,0,-.03,s*4.13,8.30,.05,.035);
    for (let i=-3;i<=3;i++) part(scene,s>0?0x37daef:0xff703c,i,-.01,s*4.13,.64,.04,.064,cube,true);
  }
  const models = new Map();
  const slots = [];
  for (let i=0;i<64;i++) {
    const x=i%8-3.5, z=3.5-Math.floor(i/8);
    const color = (i%8+Math.floor(i/8))%2 ? 0x557383 : 0x243b4d;
    const tile = part(scene,color,x,-.035,z,.977,.07,.977);
    slots.push({tile,x,z});
  }
  const eye = new T.PerspectiveCamera(74,1,.024,65);
  const markers=new T.Group();
  scene.add(markers);
  let active=null;
  const render = ()=>renderer.render(scene,active?eye:camera);
  function resize() {
    const size=host.clientWidth;
    if (!size) return;
    const h=host.clientHeight || size;
    renderer.setSize(size,h,false);
    eye.aspect=size/h;
    eye.updateProjectionMatrix();
    render();
  }
  new ResizeObserver(resize).observe(host);
  resize();
  function boardView(board,side,flat) {
    const sign = side==='white'?1:-1;
    const cos = flat ? .998 : .87;
    camera.position.set(0,16*cos,sign*16*Math.sqrt(1-cos*cos));
    camera.lookAt(0,0,0);
    slots.forEach((slot,i)=>{
      const p=board[i], key=p && p.type+p.side;
      if (slot.key===key) return;
      if (slot.mesh) scene.remove(slot.mesh);
      slot.mesh=null;
      slot.key=key;
      if (!p) return;
      if (!models.has(key)) models.set(key,robot(p.type,p.side));
      const mesh=models.get(key).clone();
      mesh.position.set(slot.x,0,slot.z);
      mesh.rotation.y=p.side==='white'?Math.PI:0;
      scene.add(mesh);
      slot.mesh=mesh;
    });
    render();
  };

  function exit() {
    if (!active) return;
    for (const slot of slots) {
      if (!slot.mesh) continue;
      slot.mesh.visible=true;
      slot.mesh.position.set(slot.x,0,slot.z);
    }
    active.mesh.rotation.y=active.rotation;
    markers.clear();
    active=null;
    resize();
  }

  function enter(from,board,moves) {
    const mesh=slots[from].mesh;
    active={mesh,rotation:mesh.rotation.y,height:robots[board[from].type].height};
    for (const i of moves) {
      const {x,z}=slots[i], color=board[i]?0xff652d:0x29f8ce;
      const pad=new T.Group();
      pad.position.set(x,.009,z);
      pad.userData.index=i;
      markers.add(pad);
      for (const s of [-1,1]) {
        part(pad,color,.46*s,0,0,.042,.012,.96,cube,true);
        part(pad,color,0,0,.46*s,.96,.012,.042,cube,true);
        for (const t of [-1,1]) part(pad,color,.45*s,.067,.45*t,.025,.14,.025,cube,true);
      }
      part(pad,color,0,0,0,.21,.01,.21,drum,true);
    }
    resize();
  }

  function pilot({x,z,yaw,pitch,third,target}) {
    if (!active) return;
    const fx=Math.sin(yaw), fz=-Math.cos(yaw);
    const {mesh,height}=active;
    mesh.visible=third;
    mesh.position.set(x,0,z);
    mesh.rotation.y=Math.PI-yaw;
    for (const slot of slots) {
      if (!slot.mesh || slot.mesh===mesh) continue;
      const dx=slot.x-x,dz=slot.z-z,dist=Math.hypot(dx,dz);
      const behind=-(dx*fx+dz*fz);
      slot.mesh.visible=dist>.39 && !(third && behind>0 && behind<1.85 && Math.abs(dx*fz-dz*fx)<.44);
    }
    for (const pad of markers.children) {
      pad.scale.y=pad.userData.index===target?2.45:1;
    }
    const tilt=third ? Math.min(1.24,Math.max(.16,.42+pitch*.55)) : pitch;
    const offset=third ? 1.72*Math.cos(tilt) : 0;
    eye.position.set(x-fx*offset,height*(third?.54:.82)+(third?1.72*Math.sin(tilt):0),z-fz*offset);
    eye.rotation.set(-tilt,-yaw,0,'YXZ');
    render();
  }
  return Object.assign(boardView,{enter,exit,pilot,renderer});
}
