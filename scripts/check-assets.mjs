import fs from 'node:fs';
const designs=JSON.parse(fs.readFileSync('src/data/designs.json','utf8'));
const ids=new Set(),paths=new Set();
for(const p of designs){if(ids.has(p.id))throw Error('Duplicate ID: '+p.id);ids.add(p.id);if(!/^https:\/\//.test(p.url))throw Error('Missing source: '+p.id);for(const a of [p,...(p.pages||[])])for(const k of ['image','thumb']){paths.add(a[k]);if(!fs.existsSync('public/'+a[k]))throw Error('Missing asset: '+a[k]);}}
if(designs.length!==575)throw Error('Collection coverage changed');
if(designs.reduce((n,p)=>n+(p.pages?.length||0),0)!==235)throw Error('Document coverage changed');
console.log(`Verified ${designs.length} entries, 235 document pages and ${paths.size} artwork paths.`);
