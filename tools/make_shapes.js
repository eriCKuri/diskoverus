// Draws every country as a gold outline from our own map data:  node tools/make_shapes.js
// Writes assets/shapes/<slug>.svg (used on country pages that have no photo yet).
const fs=require('fs'),path=require('path'),R=path.join(__dirname,'..');
const d3=require(R+'/assets/vendor/d3-7.9.0.min.js'),topo=require(R+'/assets/vendor/topojson-client-3.1.0.min.js');
const w=JSON.parse(fs.readFileSync(R+'/assets/vendor/countries-50m-2.0.2.json'));
const feats=topo.feature(w,w.objects.countries).features;
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/&/g,'and').replace(/[^a-z]+/g,' ').trim();
const by={};feats.forEach(f=>{const k=norm(f.properties.name);if(!by[k])by[k]=f;});
const ALIAS={'bosnia and herzegovina':'bosnia and herz','czech republic':'czechia','democratic republic of the congo':'dem rep congo','republic of the congo':'congo','congo':'congo','central african republic':'central african rep','dominican republic':'dominican rep','equatorial guinea':'eq guinea','north macedonia':'macedonia','solomon islands':'solomon is','south sudan':'s sudan','eswatini':'eswatini','antigua and barbuda':'antigua and barb','saint kitts and nevis':'st kitts and nevis','saint vincent and the grenadines':'st vin and gren','saint lucia':'saint lucia','sao tome and principe':'sao tome and principe','marshall islands':'marshall is','ivory coast':'cote d ivoire','east timor':'timor leste','vatican city':'vatican','holy see':'vatican','cape verde':'cabo verde','the gambia':'gambia','the bahamas':'bahamas','swaziland':'eswatini','burma':'myanmar','united states':'united states of america','turkiye':'turkey'};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const WIDE={'indonesia':.62,'united states of america':1.25,'maldives':.2,'seychelles':.03};
const W=800,H=420,P=34,miss=[];
const pages=fs.readdirSync(R+'/places').filter(f=>f.endsWith('.html'));
for(const f of pages){
  const h=fs.readFileSync(R+'/places/'+f,'utf8'),name=h.match(/data-place="([^"]*)"/)[1].replace(/&#x27;/g,"'").replace(/&amp;/g,'&');
  const k=norm(name),ft=by[ALIAS[k]]||by[k]||by[norm(f.replace('.html',''))];
  if(!ft){miss.push(name);fs.writeFileSync(R+'/assets/shapes/'+slug(f.replace('.html',''))+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420"><g fill="none" stroke="#c9a876" stroke-width="2"><circle cx="400" cy="210" r="10" fill="#c9a876"/><circle cx="400" cy="210" r="60" opacity=".7"/><circle cx="400" cy="210" r="110" opacity=".4"/><circle cx="400" cy="210" r="160" opacity=".2"/></g></svg>');continue;}
  let polys=ft.geometry.type==='Polygon'?[ft.geometry.coordinates]:ft.geometry.coordinates;
  const info=polys.map(c=>({c,a:d3.geoArea({type:'Polygon',coordinates:c}),m:d3.geoCentroid({type:'Polygon',coordinates:c})})).sort((a,b)=>b.a-a.a);
  const big=info[0],small=big.a<2e-5, reach=small?0.35:Math.max(.05,Math.sqrt(big.a)*1.5, WIDE[k]||0);   // far-away territories would shrink the main shape
  const keep=info.filter(p=>d3.geoDistance(p.m,big.m)<reach&&(small||p.a>big.a*0.0006));
  const g={type:'MultiPolygon',coordinates:keep.map(p=>p.c)},c=d3.geoCentroid(g);
  const pr=d3.geoAzimuthalEqualArea().rotate([-c[0],-c[1]]).fitExtent([[P,P],[W-P,H-P]],g).precision(.5);
  const ring=r=>{let o=[],q=null;for(const pt of r){const x=pr(pt).map(v=>Math.round(v*2)/2);if(!q||Math.hypot(x[0]-q[0],x[1]-q[1])>1.6){o.push(x);q=x;}}return o.length>2?'M'+o.map(x=>x.join(' ')).join('L')+'Z':'';};
  let dots='';
  const d=g.coordinates.map(p=>{const m=p[0].map(pr),xs=m.map(q=>q[0]),ys=m.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    if(big.a<4e-5&&x1-x0<9&&y1-y0<9){dots+='<circle cx="'+Math.round((x0+x1)/2)+'" cy="'+Math.round((y0+y1)/2)+'" r="7" fill="#c9a876" fill-opacity=".5" stroke="#c9a876" stroke-width="2"/>';return '';}
    return p.map(ring).join('');}).join('');
  fs.writeFileSync(R+'/assets/shapes/'+slug(f.replace('.html',''))+'.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'"><path d="'+d+'" fill="#c9a876" fill-opacity=".16" stroke="#c9a876" stroke-width="2" stroke-linejoin="round"/>'+dots+'</svg>');
}
console.log('missing',miss);
