// Run from any directory with Node. The browser does not need these checks.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const read=f=>fs.readFileSync(path.resolve(__dirname,f),'utf8');
const source=['../silvester-games/data.js','braeuche.js','zeit.js'].map(read).join('\n');
const {stops,berlin,remaining}=vm.runInNewContext(source+'\n;({stops,berlin,remaining})');
assert.equal(stops.length,27);
assert.equal(berlin,Date.parse('2026-12-31T23:00:00Z'));
const expected={Auckland:12,Sydney:10,Tokio:8,Seoul:8,Manila:7,Bangkok:6,Mumbai:4.5,Dubai:3,
  Istanbul:2,Athen:1,Kapstadt:1,Kopenhagen:0,Wien:0,Lagos:0,Rom:0,Berlin:0,Madrid:0,
  Lissabon:-1,Edinburgh:-1,'Rio de Janeiro':-4,'San Juan':-5,'Bogotá':-6,
  'New York':-6,Miami:-6,'Mexiko-Stadt':-7,'Las Vegas':-9,Honolulu:-11};
for(const [i,city] of stops.entries()){
  assert.equal(city.diff,expected[city.name]*60,city.name);
  assert(!i||stops[i-1].at<=city.at);
  assert.equal(new URL(city.source).protocol,'https:');
  assert(city.heading && city.account.length>80);
  const local=new Date(city.at+3600000);
  assert.equal(city.time,local.toISOString().slice(11,16));
  assert.equal(city.date,local.getUTCDate()===1?'1. Januar':'31. Dezember');
}
assert(remaining(1).includes('01 Sek.'));
assert(remaining(0).includes('begonnen'));
for(const delta of [-1000,-1,0,1,1000]){
  let redirect;
  const root={hidden:true};
  const context={Date:{parse:Date.parse, now:()=>berlin-1000+delta},
    document:{currentScript:{hasAttribute:()=>true},documentElement:root},
    location:{protocol:'https:',hash:'#vorschau',replace:value=>redirect=value}};
  vm.runInNewContext(read('../welt/premiere.js'),context);
  assert.equal(root.hidden,delta<0);
  assert.equal(redirect,delta<0?'../index.html#silvester':undefined);
}
console.log('OK · Sperrzeit, Freigabe, 27 Ortszeiten, Reihenfolge, Quellen und Jahreswechsel');
