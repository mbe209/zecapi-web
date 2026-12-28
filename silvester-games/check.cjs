// Run with Node.js. The browser build needs no test dependencies.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const files = ['data.js', 'world.js', 'games.js', 'app.js', '../welt/premiere.js'];
const page=read('index.html');
assert.doesNotMatch(page, /data-guard|<html[^>]* hidden|http-equiv="refresh"/);
assert.match(page, /src="..\/welt\/premiere.js/);
assert.match(read('../index.html'), /href="silvester-games\/index.html#spiele"/);
assert.doesNotMatch(page, /<audio[^>]*\ssrc=/);

const source = files.map(read);
new vm.Script(source.join('\n')); // detect name collisions between classic scripts
const storage = source[3].slice(source[3].indexOf('let state='),source[3].indexOf('function save()'));
const run = vm.runInNewContext([source[0],source[2],storage,
  '({cities,games,engines,awards,words,slide,grades,state,mergeProgress})'].join('\n'));
const {cities,games,engines,awards,words,slide,grades,state,mergeProgress} = run;
assert.equal(cities.length,27);
assert.equal(new Set(cities.map(c=>c.name)).size,27);
assert.equal(new Set(cities.map(c=>c.game)).size,10);
assert.equal(games.length,engines.length);
assert.equal(awards.length,6);
for (const c of cities) {
  assert.equal(typeof engines[c.game],'function');
  assert.ok(c.goal>0 && Math.abs(c.lat)<90 && Math.abs(c.lon)<=180);
  assert.ok(read('assets/'+c.pic+'.webp').length);
}
for (const [n,i] of awards) {
  assert.ok(n>0 && n<=cities.length);
  assert.ok(read('assets/art'+i+'.webp').length);
}
for (const [w,hint] of words) assert.ok(/^[A-Z]{5}$/.test(w) && hint);
assert.equal(grades('STERN','EEREN').join(), '2,1,2,1,3');
assert.equal(grades('TRAUM','TRAUM').join(), '3,3,3,3,3');
const row = [2,2,2,2,2,2,4,0,0,0,4,4,2,0,0,2];
assert.equal(slide(row,0).join(), '4,4,0,0,4,4,0,0,8,0,0,0,4,0,0,0');
for (const d of [0,1,2,3]) assert.equal(slide(row,d).reduce((a,b)=>a+b),28);
mergeProgress({count:5,best:{f3:180},daily:{100:{tries:['TRAUM'],done:true}}});
mergeProgress({count:2,best:{f3:12,c0:32},daily:{100:{tries:[]}}});
assert.equal(state.count,5);
assert.equal(state.best.f3,180);
assert.equal(state.best.c0,32);
assert.equal(state.daily[100].done,true);
for (const file of ['index.html','style.css','app.js','games.js']) {
  for (const [,url] of read(file).matchAll(/(?:src="|href="|url\()([./\w-]+\.(?:webp|svg|mp3|mp4|js|css|html|woff2))/g))
    assert.ok(fs.existsSync(path.resolve(__dirname,url)),url);
}
console.log('OK · Skripte, 27 Städte, 10 Spiele, 6 Motive, Medien, Platten, Wortwertung und Spielstände');
