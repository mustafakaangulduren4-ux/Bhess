import * as T from '/three/three.module.js';
import {robot} from './scene.js';
import {arena} from './robots.js';

export function arenaView(renderer,side,players) {
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(70,1,.035,80);
  const cube=new T.BoxGeometry(),materials=[];
  function slab(parent,color,x,y,z,w,h,d,alpha=1) {
    const mat=new T.MeshBasicMaterial({color,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1});
    materials.push(mat);
    const mesh=new T.Mesh(cube,mat);
    mesh.position.set(x,y,z);
    mesh.scale.set(w,h,d);
    parent.add(mesh);
    return mesh;
  }
  scene.background=new T.Color(0x08131f);
  scene.fog=new T.Fog(0x08131f,18,43);
  scene.add(camera,new T.HemisphereLight(0xe8faff,0x819bb2,2.15));
  const sun=new T.DirectionalLight(0xfff5dc,2.4);
  sun.position.set(7,12,4);
  scene.add(sun);
  slab(scene,0x182c3b,0,-.1,0,30,.2,30);
  const grid=new T.GridHelper(24,12,0x71a4ad,0x38556a);
  scene.add(grid);
  const boundary=arena.limit+1;
  for(const s of [-1,1]) {
    for(const axis of [0,1]) {
      const wall=new T.Group();
      wall.rotation.y=axis*Math.PI/2;
      scene.add(wall);
      const c=axis?0xb5a16d:s>0?0x3de5fa:0xff713a;
      slab(wall,0x263b4c,0,1,s*12,24,2,.3);
      slab(wall,c,0,.03,s*boundary,22,.055,.09);
      slab(wall,c,0,1.8,s*11.8,24,.055,.04);
      for(let i=-10;i<=10;i+=4) {
        slab(wall,0x142230,i,2,s*12.35,2,4,.94);
        slab(wall,c,i,2.65,s*11.85,.09,1.6,.06);
      }
    }
  }
  const enemy=side==='white'?'black':'white';
  const foe=robot(players[enemy].type,enemy);
  foe.scale.multiplyScalar(arena.scale);
  scene.add(foe);
  const shield=new T.Group();
  scene.add(shield);
  const rook=players[enemy].type==='rook';
  const width=rook?3.9:1.8, height=rook?2.9:1.15;
  slab(shield,0x5aeaff,0,height/2,1,width,height,.1,.34);
  for(const s of [-1,1]) slab(shield,0x8efaff,s*width/2,height/2,1,.05,height,.08);
  slab(shield,0x8efaff,0,height,1,width,.045,.08);
  const gun=new T.Group();
  camera.add(gun);
  const heavy=players[side].type==='rook';
  const color=side==='white'?0x68f6ff:0xff8454;
  for(const s of heavy?[-1,1]:[1]) {
    slab(gun,0x344d62,s*.245,-.205,-.42,.115,.14,.45);
    slab(gun,0x111d29,s*.245,-.183,-.68,.085,.085,.21);
    slab(gun,color,s*.245,-.13,-.45,.025,.012,.27);
    slab(gun,0x78909e,s*.245,-.15,-.30,.13,.04,.11);
  }
  const beam=slab(scene,0xffb554,0,0,0,.035,.035,30);
  const vector=new T.Vector3();
  function render(me,them,yaw,pitch) {
    const canvas=renderer.domElement;
    camera.aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    camera.updateProjectionMatrix();
    camera.position.set(me.x,arena.eye,me.z);
    camera.rotation.set(-pitch,-yaw,0,'YXZ');
    foe.position.set(them.x,0,them.z);
    foe.rotation.y=Math.PI-them.yaw;
    shield.visible=them.guard>0;
    shield.position.copy(foe.position);
    shield.rotation.y=foe.rotation.y;
    beam.visible=them.flash>0;
    if (beam.visible) {
      beam.rotation.set(-them.pitch,-them.yaw,0,'YXZ');
      vector.set(0,0,-15).applyEuler(beam.rotation);
      beam.position.set(them.x,arena.eye,them.z).add(vector);
    }
    gun.position.z=me.flash>0?.035:0;
    renderer.render(scene,camera);
  }
  function dispose() {
    cube.dispose();
    materials.forEach(m=>m.dispose());
    grid.dispose();
    scene.clear();
  }
  return {render,dispose};
}
