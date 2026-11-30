const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'site.js'), 'utf8');
const controller = source.slice(source.indexOf('function initHeroOpener()'));

class Element {
  constructor() { this.listeners = {}; this.hidden = true; this.currentTime = 0; this.duration = 11.24; this.readyState = 4; this.seeking = false; this.paused = true; this.playCalls = 0; this.dataset = {}; this.style = {setProperty(){}}; }
  addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
  emit(type, data={}) { for (const fn of this.listeners[type] || []) fn({target:this,...data}); }
  pause() { this.paused = true; }
  play() { this.playCalls++; this.paused=false; return this.start ? this.start() : Promise.resolve(); }
}
const settle = () => new Promise(resolve => setImmediate(resolve));
function setup({blocked=false,reduced=false,offscreen=false,pending=false}={}) {
  const visual = new Element(), opening = new Element(), ice = new Element(), music = new Element(), sound = new Element(), motion = new Element(), document = new Element(), window = new Element();
  let now=0, deferred;
  const hero = {getBoundingClientRect:()=>offscreen?{top:-800,bottom:-50}:{top:0,bottom:700}};
  if(blocked) music.start=()=>Promise.reject(Object.assign(new Error('blocked'),{name:'NotAllowedError'}));
  if(pending) music.start=()=>new Promise(resolve=>{deferred=resolve});
  const selectors={'.hero-visual':visual,'.hero-opening':opening,'.hero-opening-ice':ice,'.hero-sound':sound};
  visual.querySelector = s=>selectors[s];
  document.querySelector=s=>selectors[s];
  document.getElementById=id=>id==='hero-music'?music:hero;
  document.documentElement={classList:{add(){}}}; document.hidden=false;
  motion.matches=reduced; window.innerHeight=900;
  const timers=new Map();let seq=0;
  const context={document,window,matchMedia:()=>motion,performance:{now:()=>now},setTimeout:fn=>{timers.set(++seq,fn);return seq},clearTimeout:id=>timers.delete(id)};
  vm.runInNewContext(controller,context);
  function cycle(){visual.dataset.opening='waiting';ice.emit('playing')}
  return {visual,ice,music,sound,motion,document,window,cycle,setTime:x=>now=x,resolve:()=>deferred(),timers};
}

test('no enable button; one stop-only control and one script-controlled audio',()=>{
  const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
  assert.doesNotMatch(html,/data-i18n="soundOn"|Включить звук/);
  assert.match(html,/data-i18n="soundOff"/);
  assert.equal((html.match(/<audio\b/g)||[]).length,1);
  assert.doesNotMatch(html,/<audio[^>]*\b(?:autoplay|loop)\b/);
});
test('permitted autoplay starts at ice boundary and repeats without a click',async()=>{
  const x=setup();assert.equal(x.music.playCalls,0);x.cycle();await settle();
  assert.equal(x.music.playCalls,1);assert.equal(x.sound.hidden,false);
  x.music.currentTime=10;x.cycle();await settle();assert.equal(x.music.currentTime,0);assert.equal(x.music.playCalls,2);
});
test('blocked autoplay is attempted once; cycles and unrelated clicks stay silent',async()=>{
  const x=setup({blocked:true});x.cycle();await settle();x.cycle();x.document.emit('click');x.window.emit('pointerdown');await settle();
  assert.equal(x.music.playCalls,1);assert.equal(x.music.paused,true);assert.equal(x.sound.hidden,true);assert.equal(x.visual.dataset.opening,'playing');
});
test('explicit stop is terminal until a new document',async()=>{
  const x=setup();x.cycle();await settle();x.sound.emit('click');x.cycle();await settle();
  assert.equal(x.music.playCalls,1);assert.equal(x.music.paused,true);assert.equal(x.sound.hidden,true);
});
test('late allowed audio seeks to current phase without restarting ice',async()=>{
  const x=setup({pending:true});x.cycle();const videoCalls=x.ice.playCalls;x.setTime(1200);x.resolve();await settle();
  assert.equal(x.music.currentTime,1.2);assert.equal(x.ice.playCalls,videoCalls);assert.equal(x.visual.dataset.opening,'playing');
});
test('stale successful play after pagehide cannot resurrect audio or control',async()=>{
  const x=setup({pending:true});x.cycle();x.window.emit('pagehide');x.resolve();await settle();
  assert.equal(x.music.paused,true);assert.equal(x.sound.hidden,true);x.cycle();await settle();assert.equal(x.music.playCalls,1);
});
test('initial reduced motion or offscreen hero makes no audio attempt',async()=>{
  const reduced=setup({reduced:true});assert.equal(reduced.visual.dataset.opening,'complete');assert.equal(reduced.music.playCalls,0);
  const away=setup({offscreen:true});away.cycle();await settle();assert.equal(away.music.playCalls,0);
});
test('real buffering stops music; intentional seeks and initial loading do not',async()=>{
  const x=setup({pending:true});x.cycle();x.music.readyState=2;x.music.emit('waiting');assert.equal(x.music.paused,false);
  x.resolve();await settle();x.music.seeking=true;x.music.emit('waiting');assert.equal(x.music.paused,false);
  x.music.seeking=false;x.music.emit('waiting');assert.equal(x.music.paused,true);x.cycle();await settle();assert.equal(x.music.playCalls,1);
});
test('visibility and media error stop without automatic resumption',async()=>{
  for(const kind of ['hidden','error']){
    const x=setup();x.cycle();await settle();
    if(kind==='hidden'){x.document.hidden=true;x.document.emit('visibilitychange');x.document.hidden=false;x.document.emit('visibilitychange')}else{x.music.emit('error')}
    x.cycle();await settle();assert.equal(x.music.playCalls,1);assert.equal(x.music.paused,true);assert.equal(x.sound.hidden,true);
  }
});
