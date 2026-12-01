// Exercise the actual entry point and registered DOM input handlers without a browser.
import assert from 'node:assert/strict';
import { RECIPES } from '../game/src/crafting.js';
import { stageShot } from '../game/src/shots.js';
import { createWorld } from '../game/src/world.js';
import { createRandom } from '../game/src/random.js';
import { drawCraft } from '../game/src/hud.js';
const events=new Map();let frames=[],now=0,draws=0;
const context=new Proxy({}, {get(o,k){if(k in o)return o[k];if(k==='createRadialGradient')return()=>({addColorStop(){}});if(k==='fillRect')return()=>{draws++;};return()=>{};},set(o,k,v){o[k]=v;return true;}});
const canvas={getContext:()=>context,focus(){},getBoundingClientRect:()=>({left:0,top:0,width:1280,height:720}),addEventListener:(k,cb)=>{events.set('canvas:'+k,cb);}};
const status={textContent:''};globalThis.document={querySelector:s=>s==='canvas'?canvas:status,createElement:()=>canvas};globalThis.window={addEventListener:(k,cb)=>{const before=events.get(k);events.set(k,before?(e=>{before(e);cb(e);}):cb);}};globalThis.location={search:'?seed=1'};globalThis.localStorage={getItem(){return '0';},setItem(){}};globalThis.requestAnimationFrame=cb=>frames.push(cb);globalThis.performance={now:()=>now};
const dispatch=(code,type='keydown')=>events.get(type)?.({code,repeat:false,preventDefault(){}});
const tick=(n=1)=>{for(let i=0;i<n;i++){now+=1000/60;let work=frames.splice(0);work.forEach(cb=>cb(now));}};
await import('../game/src/main.js?qa=live');tick();assert.equal(window.__emberwake.state.screen,'title');assert(draws>100);console.log('Actual entry point → title and renderer: pass');
dispatch('Enter');tick();let s=window.__emberwake.state;assert.equal(s.screen,'play');assert.equal(s.day,1);assert.equal(s.structures.length,0);assert.equal(s.player.spear,false);let x=s.player.x;dispatch('KeyD');tick(30);dispatch('KeyD','keyup');assert(s.player.x>x+70);console.log('Enter → clean new game; held WASD movement: pass');
dispatch('KeyB');tick();assert(s.craftOpen);s.inventory.Wood=20;s.inventory.Stone=20;dispatch('Digit3');tick();assert(s.player.spear);dispatch('Digit1');tick();assert.equal(s.placing.name,'Campfire');assert.equal(s.craftOpen,false);console.log('B → keyboard recipe → spear / placement: pass');
events.get('canvas:pointerdown')({clientX:600,clientY:450});tick();events.get('pointerup')();assert.equal(s.structures.length,1);assert.equal(s.structures[0].kind,'Campfire');console.log('Pointer placement spends recipe and creates a real fire: pass');
dispatch('Digit4');tick();let hunger=s.player.hunger;s.player.hunger=20;dispatch('KeyQ');tick();assert(s.player.hunger>35);console.log('Number hotbar selection → Q eating: pass');
dispatch('Escape');tick();assert.equal(s.screen,'paused');let time=s.time;tick(60);assert.equal(s.time,time);dispatch('Enter');tick();assert.equal(s.screen,'play');console.log('Pause and resume preserve world: pass');
s.player.hp=.001;s.player.hunger=0;s.structures=[];tick(3);assert.equal(s.screen,'over');dispatch('Enter');tick();assert.equal(window.__emberwake.state.screen,'play');assert.equal(window.__emberwake.state.player.hp,100);console.log('Starvation → game over → restart: pass');
for(const shot of ['cover','craft','night','rain']){frames=[];events.clear();location.search='?shot='+shot+'&seed=1';window.__shotReady=false;await import('../game/src/main.js?qa='+shot);tick(2);assert(window.__shotReady);assert.equal(window.__emberwake.state.screen,'play');let time=window.__emberwake.state.time;tick(5);assert.equal(window.__emberwake.state.time,time);console.log('Actual entry → frozen shot',shot,': pass');}
console.log('Canvas entry smoke test: no exceptions,',draws,'rectangle operations.');
for (const shot of ['cover', 'craft', 'night', 'rain']) {
  frames=[]; events.clear(); location.search='?shot='+shot+'&seed=1';
  await import('../game/src/main.js?qa=v3-'+shot); tick(2);
  const state=window.__emberwake.state;
  assert(window.__shotReady); assert(state.frozen);
  if(shot==='night') {
    assert.equal(state.day,5); assert.equal(state.nights,4);
    const alpha=state.creatures.find(c=>c.kind==='Alpha Husk');
    assert(alpha?.hitFlash>0); assert(state.texts.some(t=>t.text==='36'));
    assert(state.pickups.some(p=>p.name==='Raw Meat'));
    assert.equal(state.structures.filter(b=>b.kind==='Torch').length,2);
    assert.equal(state.structures.filter(b=>b.kind==='Wall').length,12);
    assert.equal(state.structures.find(b=>b.kind==='Campfire').fuel,140);
    assert.equal(state.inventory.Wood,48);
  }
  if(shot==='craft') { assert(state.craftOpen); assert.equal(state.inventory.Wood,38); assert.equal(state.inventory.Stone,18); }
  if(shot==='rain') { assert.equal(state.rain,1); assert.equal(state.banner,'DAY 03 · THE RAIN FRONT'); }
}
console.log('V3 shot progression, alpha feedback, fortification, stocks and weather state: pass');
for (const shot of ['cover', 'craft', 'night', 'rain']) {
  const first=createWorld(createRandom(1)), second=createWorld(createRandom(1));
  stageShot(first,shot); stageShot(second,shot);
  for(const key of ['structures','creatures','inventory','pickups','particles','texts']) assert.deepEqual(first[key],second[key]);
  if(shot==='craft') {
    const labels=[];
    const drawing=new Proxy({}, {get:(_,key)=>key==='fillText'?(value,x,y)=>labels.push({value,x,y}):()=>{},set:()=>true});
    drawCraft(drawing,first);
    assert(labels.some(t=>t.value==='SUPPLIES  38 Wood  /  18 Stone'));
    for(const recipe of RECIPES) {
      assert(labels.some(t=>t.value===recipe.name));
      const cost=Object.entries(recipe.cost).map(([name,amount])=>amount+' '+name).join('  +  ');
      assert(labels.some(t=>t.value===cost&&t.y<606));
    }
  }
}
console.log('Seed 1 shot determinism and all five rendered recipe names/costs/current supplies: pass');
