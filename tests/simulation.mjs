import assert from 'node:assert/strict';
import { createAlphaHusk } from '../game/src/creatures.js';
import{createWorld,moveActor,blocked}from '../game/src/world.js';import{createRandom}from '../game/src/random.js';import{updatePlayer}from '../game/src/player.js';import{updateDaylight}from '../game/src/daylight.js';import{updateCreatures,createHusk}from '../game/src/creatures.js';import{updateResources,swing}from '../game/src/combat.js';import{updateEffects}from '../game/src/effects.js';import{updateFires,lightRadius}from '../game/src/firelight.js';import{craft,place,interact,eat}from '../game/src/crafting.js';
const idle={move:()=>({x:0,y:0}),pointer:{x:640,y:360,moved:false}};
// Exercise real wave creation without staging, including the per-night cap.
for (const day of [1, 2, 3, 4, 5]) {
  const wave = createWorld(createRandom(1)); wave.day = day; wave.phase = 'Night'; wave.creatures = [];
  updateCreatures(wave, 0);
  assert.equal(wave.creatures.filter(c => c.kind === 'Husk').length, 2 + day * 2);
  assert.equal(wave.creatures.filter(c => c.kind === 'Alpha Husk').length, day < 2 ? 0 : day < 4 ? 1 : 2);
  const count = wave.creatures.length; updateCreatures(wave, 0); assert.equal(wave.creatures.length, count);
}
{
  const fight = createWorld(createRandom(1)); fight.day = 2; fight.nodes = []; fight.creatures = [];
  fight.phase = 'Night'; fight.waveDay = 2; fight.player.spear = true; fight.player.angle = 0;
  const alpha = createAlphaHusk(fight, 1700, 1300), normal = createHusk(fight, 1700, 1300);
  assert.equal(alpha.hp, normal.hp * 3); fight.creatures = [alpha];
  swing(fight); assert.equal(alpha.hp, normal.hp * 3 - 36); assert(alpha.hitFlash > 0);
  assert(fight.texts.some(t => t.text === '36')); assert(alpha.stun > 0);
  alpha.hp = 36; fight.player.cooldown = 0; swing(fight);
  assert.equal(fight.creatures.length, 0); assert.equal(fight.pickups.filter(p => p.name === 'Raw Meat').length, 2);
  // With the same clear path, the alpha pursues at 70% of normal speed.
  const travel = kind => {
    const world = createWorld(createRandom(1)); world.nodes = []; world.phase = 'Night'; world.waveDay = world.day;
    world.creatures = [kind(world, 1900, 1300)]; updateCreatures(world, 1);
    return 1900 - world.creatures[0].x;
  };
  assert(Math.abs(travel(createAlphaHusk) / travel(createHusk) - .7) < 1e-9);
  fight.creatures = [createAlphaHusk(fight, 1800, 1300)]; fight.player.hunger = 100;
  fight.structures = [{kind:'Tent',x:1600,y:1250,hp:100}]; interact(fight);
  assert.equal(fight.creatures.length, 0); assert.equal(fight.phase, 'Dawn');
}
console.log('Live alpha waves, cap, health, slower pursuit, hit feedback, meat and sleep cleanup: pass');
const step=(s,dt)=>{updateDaylight(s,dt);updatePlayer(s,idle,dt);updateResources(s,dt);updateFires(s,dt);updateCreatures(s,dt);updateEffects(s,dt);s.clock+=dt;};
let s=createWorld(createRandom(1));s.screen='play';let start=s.player.x;for(let i=0;i<60;i++)updatePlayer(s,{...idle,move:()=>({x:1,y:0})},1/60);assert(s.player.x>start+100);console.log('Movement and resource collision: pass');
s=createWorld(createRandom(1));let tree=s.nodes.find(n=>n.x===1740);s.player.x=1680;s.player.y=1270;s.player.angle=0;for(let i=0;i<3;i++){s.player.cooldown=0;swing(s);}assert.equal(tree.hp,0);assert.equal(s.pickups.length,5);for(let i=0;i<120;i++)updateEffects(s,1/60);assert.equal(s.inventory.Wood,8);craft(s,0);s.inventory.Stone=3;craft(s,0);s.player.x=1600;s.player.y=1300;assert(place(s,{x:1660,y:1360}));assert.equal(s.inventory.Wood,3);console.log('Harvest → magnetic pickup → inventory → campfire: pass');
s.inventory['Raw Meat']=1;interact(s);assert.equal(s.inventory['Cooked Meat'],1);s.player.slot=5;s.player.hunger=10;eat(s);assert.equal(s.player.hunger,53);console.log('Cook and eat: pass');
s=createWorld(createRandom(1));s.nodes=[];s.time=130;s.phase='Night';s.structures=[{kind:'Campfire',x:1600,y:1300,fuel:115,hp:100}];s.creatures=[createHusk(s,1880,1300)];for(let i=0;i<900;i++)step(s,1/60);assert(Math.hypot(s.creatures[0].x-1600,s.creatures[0].y-1300)>=lightRadius(s,s.structures[0])-15);assert.equal(s.player.hp,100);console.log('Husk respects high-fuel fire boundary: pass');
s=createWorld(createRandom(1));s.nodes=[];s.time=130;s.phase='Night';s.creatures=[createHusk(s,1730,1300)];for(let i=0;i<240;i++)step(s,1/60);assert(s.player.hp<100);console.log('Telegraph → lunge → bite damage: pass');
s=createWorld(createRandom(1));s.player.hunger=0;for(let i=0;i<600;i++)step(s,1/60);assert(s.player.hp<80);console.log('Starvation damages health: pass');
s=createWorld(createRandom(1));s.nodes=[];s.player.hunger=65;s.time=140;s.phase='Night';s.structures=[{kind:'Tent',x:1600,y:1250,hp:100}];interact(s);assert.equal(s.phase,'Dawn');assert.equal(s.nights,1);assert.equal(s.player.hunger,37);console.log('Tent sleep pays hunger, advances dawn and score: pass');
s=createWorld(createRandom(1));s.nodes=[];s.structures=[{kind:'Wall',x:1680,y:1300,hp:100}];let a={x:1640,y:1300};moveActor(s,a,50,0);assert.equal(a.x,1640);console.log('Wall collision: pass');
s=createWorld(createRandom(1));s.nodes=[];s.player.hp=100000;s.player.hunger=100000;
let maxEnemies=0; const alphaDays=new Set();
for(let i=0;i<3*230*30;i++) {
  s.player.hunger=100;step(s,1/30);maxEnemies=Math.max(maxEnemies,s.creatures.length);
  if(s.creatures.some(c=>c.kind==='Alpha Husk')) alphaDays.add(s.day);
  assert(Number.isFinite(s.player.x)&&Number.isFinite(s.player.hp));
}
assert.equal(s.nights,3);assert(s.day>=3);assert(maxEnemies>7);
assert(alphaDays.has(2)&&alphaDays.has(3));assert(!alphaDays.has(1));
console.log('Three full days and escalating waves with live Day 2–3 alphas: pass; max actors',maxEnemies);
