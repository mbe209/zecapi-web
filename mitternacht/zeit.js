'use strict';
// Recover local midnight from the wall clock in each IANA zone at the turn of the year.
function midnight(zone) {
  const utc = Date.UTC(2027,0,1);
  const format = new Intl.DateTimeFormat('en-GB',{
    timeZone:zone, year:'numeric', month:'numeric', day:'numeric',
    hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  });
  const parts = Object.fromEntries(format.formatToParts(utc).map(p=>[p.type,+p.value]));
  return utc - (Date.UTC(parts.year,parts.month-1,parts.day,parts.hour,parts.minute)-utc);
}
const berlin = midnight('Europe/Berlin');
const berlinClock = new Intl.DateTimeFormat('de-DE',{timeZone:'Europe/Berlin',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const stops = cities.map(city => {
  const [zone,heading,account,source] = traditions[city.name];
  const at = midnight(zone);
  const diff = (berlin-at)/60000, minutes = Math.abs(diff);
  const hours = Math.floor(minutes/60);
  const delta = hours+' '+(hours===1?'Stunde':'Stunden')+(minutes%60?' und '+minutes%60+' Minuten':'');
  const relative = diff===0?'zeitgleich mit Berlin':delta+(diff>0?' vor Berlin':' nach Berlin');
  const date = at < berlin ? '31. Dezember' : '1. Januar';
  return {...city,heading,account,source,at,diff,relative,date,time:berlinClock.format(at)};
}).sort((a,b)=>a.at-b.at || a.name.localeCompare(b.name,'de'));
function remaining(ms) {
  if (ms<=0) return 'Das Jahr 2027 hat hier begonnen.';
  const s=Math.ceil(ms/1000);
  return 'Noch '+(s>=86400?Math.floor(s/86400)+' T. ':'')+
    pad(Math.floor(s/3600)%24)+' Std. '+pad(Math.floor(s/60)%60)+' Min. '+pad(s%60)+' Sek.';
}
