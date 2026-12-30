// Draws the article pictures with the app's own 3D code: the villa, with Adeline and Nathan placed in each room.
// Needs playwright and sharp, which the site itself does not use. APP is the app's repository.
//   APP=../our-week node pictures/draw.js            all of them
//   APP=../our-week node pictures/draw.js pantry     one of them
import fs from 'node:fs';import path from 'node:path';
import {chromium} from 'playwright';import sharp from 'sharp';import S from './scenes.js';
const SRC=path.resolve(process.env.APP||'../our-week','src')+'/',OUT=new URL('../static/img/',import.meta.url).pathname;
const sub=(s,a,b)=>{if(!s.includes(a))throw Error('missing '+a.slice(0,60));return s.replace(a,()=>b)};
const files={'stage3d.js':fs.readFileSync(SRC+'stage3d.js','utf8')};
let p=fs.readFileSync(SRC+'people3d.js','utf8');
p=sub(p,'{ walk = 0, toast = 0, t = 0 } = {}','{ walk = 0, toast = 0, t = 0, sit = 0, L = null, R: RA = null } = {}');
p=sub(p,'    add(thing.marker, base, { tint: hex(own), a: 0.999 });\n','');
p=sub(p,'const hip = walk ?','const hip = sit ? -1.42 - (s > 0 ? 0.06 : 0) : walk ?');
p=sub(p,'knee = walk ?','knee = sit ? (s > 0 ? 1.5 : 1.28) : walk ?');
p=sub(p,'const lift = glass ?','const arm = s < 0 ? L : RA, lift = arm ? arm[0] : glass ?');
p=sub(p,'bend = glass ?','bend = arm ? arm[1] : glass ?');
p=sub(p,'turn = glass ?','turn = arm ? s * arm[2] : glass ?');
files['people3d.js']=p;
let v=fs.readFileSync(SRC+'villa3d.js','utf8');
v=sub(v,'stage3d(canvas)','stage3d(canvas, 1)');
v=sub(v,'const goal = k => { if (!k) return over;','const goal = k => { if (window.SCENE) { const c = window.SCENE.cam, [x, z] = SPOTS[k]; return { x: x + c[0], y: c[1], z: z + c[2], d: c[3], yaw: c[4] || 0, pitch: c[5] || 0.3 }; }');
const i=v.indexOf('    stage.person(add, S.me'),j=v.indexOf('    // living room: a pendant');
v=v.slice(0,i)+`    for (const q of window.SCENE.people) stage.person(add, q.who, lookOf(q.who, { ...S.looks[q.who], ...q.look }), '#000000', place(X(here) + q.at[0], q.y || 0, Z(here) + q.at[1], { ry: q.ry }), { t: q.t || 0, ...q.pose });\n`+v.slice(j);
// the two armchairs turned towards each other
v=sub(v,'const r = -s * 0.75, X = s * 1.65;','const r = -s * 1.25, X = s * 1.5;');
v=sub(v,'{ at: [X + s * 0.24, 0.42, 0.73], ry: r }','{ at: [X + s * 0.33, 0.42, 0.39], ry: r }');
// a lamp where the scene needs one, in place of the dressing room's
v=sub(v,"    L8.push([0, -0.4, 12.5","    if (window.SCENE.lamp) { const q = window.SCENE.lamp; L8[0] = [X(here) + q[0], q[1], Z(here) + q[2], q[3] * T.lamp * 1.35, [1, 0.78, 0.52]]; }\n    L8.push([0, -0.4, 12.5");
files['villa3d.js']=v;
const night={time:'night',season:'summer',dim:.86,haze:[.17,.18,.24],a:1,b:1,both:1,done:2,items:4,jars:[.47,.33],bal:70,mail:true,plans:3,dinner:true,stones:1,looks:{a:{hair:'long',hairColor:'#4a3021'},b:{hair:'short',face:'beard',hairColor:'#1f1916'}}};
const only=process.argv[2]?.split(',');
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
for(const [name,s] of Object.entries(S)){if(only&&!only.includes(name))continue;
 const c=await b.newContext({viewport:{width:1600,height:1000},deviceScaleFactor:2,reducedMotion:'reduce'});const g=await c.newPage();g.on('pageerror',e=>console.log(name,'ERR',e.message));
 await c.route('**/*',r=>{const f=path.basename(new URL(r.request().url()).pathname);return files[f]?r.fulfill({contentType:'text/javascript',body:files[f]}):r.fulfill({contentType:'text/html',body:'<style>html,body{margin:0;background:#2b2e3e}canvas{display:block;width:1600px;height:1000px}</style><canvas id=c></canvas><div id=l></div>'})});
 await g.goto('http://x.test/');await g.evaluate(async([s,st])=>{window.SCENE=s;const {villa3d}=await import('/villa3d.js');const v=villa3d(document.getElementById('c'),document.getElementById('l'),{});v.show(true);v.update({...st,...s.state},[]);v.go(s.room);window.v=v;},[s,night]);
 await g.waitForTimeout(3500);await g.evaluate(()=>v.update({},[]));await g.waitForTimeout(1500);
 const shot=await g.screenshot(),i=()=>sharp(shot);await c.close();
 await i().resize(1600).webp({quality:82}).toFile(OUT+name+'.webp');await i().resize(800).webp({quality:78}).toFile(OUT+name+'-800.webp');await i().resize(1200,630).jpeg({quality:84,mozjpeg:true}).toFile(OUT+name+'-og.jpg');console.log(name)}
await b.close();
