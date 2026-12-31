// node play.js <outDir> shots | balance [round]
const { execSync } = require('child_process'), path = require('path');
const { chromium } = require(path.join(execSync('npm root -g').toString().trim(), 'playwright'));
const [, , out, what, only] = process.argv;
const http = require('http'), fs = require('fs');
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end(fs.readFileSync(path.resolve(__dirname, '../site/index.html'))) }).listen(0);
  const url = 'http://localhost:' + srv.address().port, errs = [];
  const b = await chromium.launch({ args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
  const mk = async (o) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => errs.push(e.stack.slice(0, 400))); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 600))); await p.goto(url); await p.waitForFunction('window.CW', null, { timeout: 60000 }); return p };
  if (what === 'shots') {
    const p = await mk({ viewport: { width: 1280, height: 720 } }), snap = n => p.screenshot({ path: `${out}/${n}.png` });
    await p.waitForTimeout(800); await snap('w1');
    const go = (role, f, n) => p.evaluate(([role, f, n]) => { const G = CW; G.loop(0); G.meta.role = role; G.meta.seen = 1; G.begin(); G.show('play'); G.S.sim = 1; const fn = eval(f); for (let i = 0; i < n; i++) { G.P.inv = 9; fn(G, i); G.step(1 / 60) } G.S.sim = 0; G.loop(1) }, [role, '(' + f + ')', n]);
    const fr = "(G,i)=>{G.P.z=8;G.P.x=1;G.P.yaw=.1;if(i%90==0)G.spawn(i%180?1:0,['foot','archer','foot','rider'][(i/90)%4]);}";
    await go('foot', fr, 900); await p.waitForTimeout(250); await snap('w2');
    await p.evaluate(() => { CW.loop(0); CW.P.at = CW.P.dur * .62; CW.P.sw = 0; const e = CW.spawn(1, 'foot'); e.x = CW.P.x - .2; e.z = CW.P.z - 2.4; e.at = .45; CW.draw(5, .016) }); await snap('w3');
    await p.evaluate(() => { CW.P.at = 0; CW.P.blk = 1; for (let i = 0; i < 20; i++) CW.draw(5, .016) }); await snap('w4');
    await p.evaluate(() => { CW.P.blk = 0; CW.P.armed = false; CW.P.at = .15; CW.P.dur = .3; CW.drop({ armed: 1, x: CW.P.x, z: CW.P.z - 3 }, 0, -.2); for (let i = 0; i < 90; i++) CW.step(1 / 60); CW.P.armed = false; CW.P.at = .15; CW.P.pitch = -.2; CW.draw(5, .016); CW.loop(1) }); await snap('w5');
    await go('rider', fr, 500); await p.waitForTimeout(200); await snap('w6');
    await go('cannon', "(G,i)=>{G.P.z=-14;G.P.x=2;if(i%120==0)G.spawn(1,'foot');G.castles[1].hp=170}", 300); await p.waitForTimeout(200); await snap('w7');
    await go('archer', fr, 500); await p.waitForTimeout(200); await snap('w8');
    const scene = (f, n) => p.evaluate(([f, n]) => { const G = CW; G.loop(0); G.meta.role = 'foot'; G.S.sim = 0; G.begin(); G.show('play'); G.S.tip = 9; eval(f)(G); for (let i = 0; i < n; i++) { G.P.inv = 9; G.step(1 / 60) } G.draw(3, .016); G.loop(1) }, ['(' + f + ')', n]).then(() => p.waitForTimeout(120));
    const at = (x, d, zn, yaw, more = '') => `G=>{const P=G.P,C=G.castles;C[1].hp=1;G.hurtCastle(C[1],5,0,3,true);P.x=${x};P.z=-46-(${d});P.zn=${zn};P.yaw=${yaw};${more}}`;
    await scene(at(0, -9, 0, 0), 5); await snap('x1'); await scene(at(-3, 4, -2, -.25), 40); await snap('x2'); await scene(at(0, 22.5, -4, .3), 20); await snap('x3'); await scene(at(0, 42, -6, -.2), 5); await snap('y1'); await scene(at(0, 56.5, -8, 0), 5); await snap('y2');
    await scene(at(0, 20, -3, Math.PI, 'G.take(C[1].king,P)'), 5); await snap('x4');
    await scene("G=>{const C=G.castles,P=G.P;C[0].hp=.5;C[0].king.by=null;G.hurtCastle(C[0],5,0,3);P.x=0;P.z=46+43;P.zn=6;P.yaw=Math.PI;G.S.cap={side:1,k:1,id:9,cage:true,x:0,z:46+45.4,zn:6,yaw:0,by:null,gr:0,seat:true,ph:0,mv:0,back:0};for(let i=0;i<5;i++){const u=G.spawn(1,'foot');u.z=46+22+i;u.x=i*2-4;u.zn=4}}", 45); await snap('x5');
    await scene("G=>{G.P.z=14;G.P.x=2;G.P.yaw=.1;for(let i=0;i<4;i++){const u=G.spawn(1,'foot');u.z=6+i;u.x=i*2-3;if(i<2){u.hp=12;u.run=5;u.say=9;u.tx='Run!'}else u.grd=9}}", 40); await snap('x6');
    await p.evaluate(() => { CW.meta.round = 4; CW.meta.cap = 2 });
    await scene("G=>{G.P.z=16;G.P.x=1;G.P.yaw=.05;for(let i=0;i<4;i++){const u=G.spawn(1,i==3?'rider':'foot');u.z=3-i*2;u.x=i*3-5}const c=G.spawn(1,'cannon');c.z=-8;c.x=7;for(let i=0;i<3;i++){const u=G.spawn(0,i?'foot':'rider');u.z=11-i;u.x=i*3-5}}", 40); await snap('z1');
    await p.evaluate(() => { CW.loop(0); CW.input.blk = true; for (let i = 0; i < 20; i++) { CW.P.inv = 9; CW.step(1 / 60); CW.draw(3, .05) } }); await snap('z2');
    await scene("G=>{G.P.kind='archer';G.climb();for(let i=0;i<4;i++){const u=G.spawn(1,'foot');u.z=10-i*3;u.x=i*3-5}}", 10); await snap('z3');
    await p.evaluate(() => { CW.loop(0); CW.input.blk = true; for (let i = 0; i < 30; i++) { CW.P.inv = 9; CW.step(1 / 60); CW.draw(3, .05) } CW.loop(1) }); await p.waitForTimeout(200); await snap('z4'); await p.evaluate(() => { CW.input.blk = false });
    await p.evaluate(() => { CW.loop(0); CW.meta.role = 'cannon'; CW.begin(); CW.S.tip = 9; for (let i = 0; i < 200; i++) { CW.P.inv = 9; CW.input.z = -.5; CW.step(1 / 60) } CW.input.z = 0; CW.loop(1) }); await p.waitForTimeout(200); await snap('z5');
    await scene("G=>{G.meta.role='foot';const C=G.castles;C[1].hp=.1;G.hurtCastle(C[1],5,0,3);G.P.x=0;G.P.z=-46-57;G.P.zn=-8}", 20); await snap('z6');
    await p.evaluate(() => { CW.loop(0); CW.meta.round = 1; CW.begin(); CW.loop(1); CW.finish(true, true) }); await p.waitForTimeout(1200); await snap('w9'); await p.waitForTimeout(6500); await snap('wa');
    const m = await mk({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await m.waitForTimeout(500); await m.screenshot({ path: out + '/m1.png' }); await m.tap('#play'); await m.waitForTimeout(4200); await m.screenshot({ path: out + '/m2.png' });
    const z0 = await m.evaluate(() => [CW.P.z, CW.P.yaw]); const cd = await m.context().newCDPSession(m);
    await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 90, y: 300, id: 1 }] }); await cd.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 90, y: 240, id: 1 }] }); await m.waitForTimeout(700); await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await cd.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 600, y: 150, id: 2 }] }); await cd.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 660, y: 150, id: 2 }] }); await cd.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    console.log('touch move/look', z0, await m.evaluate(() => [CW.P.z, CW.P.yaw])); const n0 = await m.evaluate(() => { CW.S.sup = 9; return CW.S.U.length }); await m.tap('#cards button'); console.log('card', n0, await m.evaluate(() => CW.S.U.length)); await m.tap('#hit'); 
    await m.evaluate(() => { CW.P.inv = 0; CW.hurt(CW.P, 999, { x: 0, z: 0 }) }); await m.waitForTimeout(3600); await m.screenshot({ path: out + '/m3.png' }); await m.tap('#back'); await m.waitForTimeout(200); console.log('revived', await m.evaluate(() => [CW.P.hp, CW.P.dead])); await m.tap('#pause'); await m.waitForTimeout(200); await m.screenshot({ path: out + '/m4.png' }); await m.tap('#quit');
    const q = await mk({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await q.waitForTimeout(500); await q.screenshot({ path: out + '/p1.png' }); await q.tap('#play'); await q.waitForTimeout(4000); await q.screenshot({ path: out + '/p2.png' }); await q.evaluate(() => { CW.meta.gold = 90; CW.show('home') }); await q.tap('#toCamp'); await q.waitForTimeout(300); await q.screenshot({ path: out + '/p3.png' });
    console.log('calls', await p.evaluate(() => CW.renderer.info.render.calls), await p.evaluate(() => CW.renderer.info.render.triangles));
  } else {
    const p = await mk({ viewport: { width: 300, height: 200 } });
    for (const r of only ? [+only] : [1, 2, 3, 5, 8, 12]) {
      console.log('round ' + r, await p.evaluate(async r => {
        const G = CW, { S, P, castles: Z, input: I } = G; G.loop(0); const o = [];
        for (let n = 0; n < 6; n++) {
          G.meta.up = {}; G.meta.own = { foot: 1 }; let gold = 0; for (let i = 1; i < r; i++) gold += 150 + i * 25; // what a player would have earned
          const roles = ['foot', 'archer', 'rider', 'cannon']; let role = 'foot'; if (n % 2 && gold > 140) { role = gold > 300 && n % 4 === 3 ? 'cannon' : 'rider'; if (r > 3 && n === 1) role = 'archer'; gold -= role === 'rider' ? 140 : 260 }
          const ks = ['sword', 'armor', 'troops', 'supply', 'grip', 'fists']; for (let g = 0; g < 60; g++) { const k = ks[g % 5]; if (gold >= G.upCost(k) && G.lv(k) < 8) { gold -= G.upCost(k); G.meta.up[k] = G.lv(k) + 1 } }
          G.meta.role = role; G.meta.round = r; G.meta.cap = r > 1 ? 1 : 0; const g0 = G.meta.gold = 0; S.sim = 1; G.begin(); let openT = 0, ourT = 0, stolen = 0, was = false, deaths = 0, drops = 0, arm = 1; const skill = .5;
          while (!S.end && S.t < 900) {
            if (P.dead) { if (S.back <= 0) { deaths++; G.meta.where = Z[0].open ? 'king' : 'gate'; G.revive() } }
            else {
              const F = Z[1], fk = F.king, ok = S.cap && !S.cap.seat ? { by: 1, x: S.cap.x, z: S.cap.z, zn: S.cap.zn } : Z[0].king; let e = null, d = P.perch ? 95 : 30; for (const u of S.U) if (u.side && !u.dead && G.see(u, P)) { const q = G.dist(u, P) * (u.has ? .2 : 1); if (q < d) { d = q; e = u } } if (!P.armed && arm) drops++; arm = P.armed;
              const it = !P.armed && S.items.filter(i => i.w < 0 && G.see(i, P)).sort((a, b) => G.dist(a, P) - G.dist(b, P))[0];
              const useK = F.open && !fk.by && G.dist(fk, P) < 2.6 && G.see(fk, P); if (useK || F.open && P.crew) I.use = true;
              const goal = ok.by ? ok : P.has ? { x: 0, z: G.HALF } : F.open ? (fk.by ? fk.by : fk) : { x: P.x * .9, z: -G.HALF + 1.7 };
              const gun = S.era && P.armed && !P.crew, fight = e && d < (P.perch ? 95 : gun ? 30 : 7) && !P.has; const t = it && G.dist(it, P) < 6 ? it : fight ? e : goal; const [gx, gz] = G.way(P, t.x, t.z);
              const aim = P.crew && !fight ? { x: 0, z: -G.HALF } : { x: gx, z: gz }, w = G.wrap(Math.atan2(P.x - aim.x, P.z - aim.z) - P.yaw); P.yaw += Math.max(-.06, Math.min(.06, w)); const td = G.dist(t, P); P.pitch = P.crew ? (e && d < 25 ? d * .008 - .13 : .3) : 0;
              if (gun && fight) P.pitch = Math.atan2(G.bh(e) + 1.2 - G.bh(P) - 1.62, G.dist(e, P)) + (Math.random() - .5) * .03; if (P.perch && Z[0].open) I.use = true;
              I.x = 0; I.z = gun && fight ? (d > 14 ? -1 : 0) : fight && td < 2 ? 0 : td > .3 ? -1 : 0; if (fight && td < 1.2) I.z = 1;
              if (fight && e.at > 0 && e.at < e.dur * .8 && !P.saw) { P.saw = 1; P.will = Math.random() < skill } if (!(e && e.at > 0)) P.saw = 0; I.blk = !!(fight && d < 3 && P.saw && P.will);
              if (gun && fight) { const w2 = G.wrap(Math.atan2(P.x - e.x, P.z - e.z) - P.yaw); P.yaw += Math.max(-.05, Math.min(.05, w2)) + (Math.random() - .5) * .02; I.blk = false }
              I.atk = P.crew ? true : gun ? (fight ? true : !F.open && P.z < -G.HALF + 14) : (fight ? Math.abs(w) < .5 && td < 3 : !F.open && P.z < -G.HALF + 4.5) && S.t * 60 % 30 < 12;
              if (F.open && !openT) openT = S.t; if (Z[0].open && !ourT) ourT = S.t;
            }
            { const b = !!Z[0].king.by || !!(S.cap && S.cap.by); if (b && !was) stolen++; was = b } if (S.t % 1 < .017) { const i = [0, 1, 2, 3][Math.random() * 4 | 0]; if (S.sup > 5) G.play(i) }
            G.step(1 / 60)
          }
          o.push(`${S.end > 0 ? 'W' : 'x'} ${role} ${S.t | 0}s gate${openT | 0}s ourGate${ourT | 0}s stolen${stolen} ${S.byP ? 'me' : 'troops'}${S.freed ? ' FREED' : ''} deaths${deaths} drops${drops} kills${S.kills} gold${G.meta.gold - g0 | 0}`)
        } return '\n  ' + o.join('\n  ')
      }, r)) }
  }
  console.log('errors', [...new Set(errs)].slice(0, 5)); await b.close(); srv.close()
})();
