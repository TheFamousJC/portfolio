'use strict';
const user='TheFamousJC';
const details=window.PROJECT_DETAILS||{};
const hiddenProjects=new Set((window.PROJECT_HIDDEN||[]).map(name=>name.toLowerCase()));
function includeFeatured(list){const result=list.filter(r=>!hiddenProjects.has(String(r.name).toLowerCase()));for(const [name,d]of Object.entries(details))if(d.featured&&!hiddenProjects.has(name.toLowerCase())&&!result.some(r=>r.name===name))result.push({name,description:d.description,html_url:`https://github.com/${user}/${encodeURIComponent(name)}`,homepage:d.url,language:d.language||'JavaScript',topics:d.topics||['travel','maps'],stargazers_count:0,fork:false,updated_at:d.updated});return result;}
function safeLink(url){try{const u=new URL(url);return ['https:','http:'].includes(u.protocol)?u.href:null;}catch{return null;}}
function launchUrl(repo){const d=details[repo.name];return d?.noDemo?null:safeLink(d?.url)||safeLink(repo.homepage);}
let repos=includeFeatured(window.PORTFOLIO_DATA.repos), language='All';
const $=s=>document.querySelector(s);
const colors={JavaScript:'#d6b834',Python:'#397cb1',HTML:'#e56b42',TypeScript:'#3178c6'};
function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
function link(label,url){const a=el('a','',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;}
function filters(){const langs=[...new Set(repos.map(r=>r.language).filter(Boolean))].sort();$('#total').textContent=repos.length;$('#languages').textContent=langs.length;$('#filters').replaceChildren();for(const lang of ['All',...langs]){const b=el('button','',lang==='All'?'All projects':lang);b.type='button';b.setAttribute('aria-pressed',String(language===lang));b.onclick=()=>{language=lang;filters();render();};$('#filters').append(b);}}
function render(){
 const q=$('#search').value.toLowerCase().trim();
 let shown=repos.filter(r=>(language==='All'||r.language===language)&&[r.name,r.description,details[r.name]?.title,details[r.name]?.description,...(r.topics||[])].filter(Boolean).join(' ').toLowerCase().includes(q));
 shown.sort($('#sort').value==='name'?(a,b)=>a.name.localeCompare(b.name):$('#sort').value==='stars'?(a,b)=>b.stargazers_count-a.stargazers_count:(a,b)=>new Date(b.updated_at)-new Date(a.updated_at));
 $('#count').textContent=`${shown.length} of ${repos.length} projects`;$('#empty').hidden=shown.length>0;$('#grid').replaceChildren();
 for(const r of shown){
  const d=details[r.name];const live=launchUrl(r);
  const c=el('article','card');
  if(d && live && d.image!==false){const preview=link('',live);preview.className='preview';preview.setAttribute('aria-label',`${d.label||'Launch'}: ${d.title}`);const img=el('img');img.src=d.image||`preview-${r.name}.png`;img.alt=`${d.title} ${d.screenshotNote||'website screenshot'}`;img.loading='lazy';img.width=1200;img.height=750;preview.append(img,el('span','preview-badge',d.screenshotNote||'LIVE PREVIEW ↗'));c.append(preview);}
  const body=el('div','card-body');const top=el('div','card-top');top.append(el('span','language',r.language||'Other'),el('span','',`${r.fork?'FORK · ':''}☆ ${r.stargazers_count}`));top.firstChild.style.setProperty('--color',colors[r.language]||'#abb39f');
  const h=el('h3');h.append(link(d?.title||r.name,live||r.html_url));body.append(top,h,el('div','repo-name',r.name),el('p','',d?.description||r.description||'Explore the source code and project files on GitHub.'));
  if(d?.note)body.append(el('p','project-note',d.note));
  const bottom=el('div','card-bottom');if(!d?.externalOnly)bottom.append(link(d?.privateSource?'Source (private) ↗':'Source ↗',r.html_url));if(live){const a=link((d?.label||'Launch')+' ↗',live);a.className='try-live';bottom.append(a);}body.append(bottom);c.append(body);$('#grid').append(c);
 }
}
async function refresh(){try{let all=[];for(let page=1;;page++){const response=await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated&page=${page}`,{headers:{Accept:'application/vnd.github+json'}});if(!response.ok)throw new Error('GitHub unavailable');const batch=await response.json();if(!Array.isArray(batch))throw new Error('Invalid response');all.push(...batch);if(batch.length<100)break;}repos=includeFeatured(all);filters();render();$('#status').textContent='Up to date · public repositories + featured apps';}catch{$('#status').textContent='Saved snapshot · '+(window.PORTFOLIO_DATA.snapshotDate||'date unavailable')+' · live refresh unavailable';}}
$('#search').value=new URLSearchParams(location.search).get('q')||'';
$('#search').addEventListener('input',render);$('#sort').addEventListener('change',render);filters();render();refresh();
