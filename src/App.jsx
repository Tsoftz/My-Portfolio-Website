import {useCallback,useEffect,useMemo,useRef,useState} from 'react';
import Header from './components/Header';
import {Hero,FeaturedWork,About,Contact,Footer} from './components/Sections';
import Gallery,{filterDesigns} from './components/Gallery';
import CreativeLab from './components/CreativeLab';
import DtcMetaAds from './components/DtcMetaAds';
import ProjectDetail from './components/ProjectDetail';
import DesignViewer from './components/DesignViewer';
import designs from './data/designs.json';
import {projects} from './data/projects';
import {useReducedMotion,useScrollMotion} from './hooks/useMotion';
const byId=new Map(designs.map(p=>[p.id,p]));
function currentHash(){try{return decodeURIComponent(window.location.hash||'#home');}catch{return '#home';}}
export default function App(){
  const [hash,setHash]=useState(currentHash),[baseHash,setBaseHash]=useState(()=>currentHash().startsWith('#design/')?'#home':currentHash());
  const [category,setCategory]=useState('All work'),[subcategory,setSubcategory]=useState('All collections'),[query,setQuery]=useState(''),[galleryPage,setGalleryPage]=useState(1);
  const [toast,setToast]=useState('');const toastTimer=useRef(null),returnHash=useRef('#collection'),skipScroll=useRef(false);
  const reduced=useReducedMotion();useScrollMotion(reduced);
  const project=baseHash.startsWith('#project/')?projects[baseHash.split('/')[1]]:null;
  const design=hash.startsWith('#design/')?byId.get(hash.split('/')[1]):null;
  const pageIndex=Number(hash.split('/')[3]||1)-1;
  const filtered=useMemo(()=>filterDesigns(designs,category,subcategory,query),[category,subcategory,query]);
  const peers=design&&filtered.some(x=>x.id===design.id)?filtered:designs;
  useEffect(()=>{const change=()=>{const next=currentHash();setHash(next);if(!next.startsWith('#design/'))setBaseHash(next);};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);
  useEffect(()=>{
    if(hash.startsWith('#design/'))return;
    if(skipScroll.current){skipScroll.current=false;return;}
    if(hash==='#category/ads'){setCategory('Meta / Google Ads Creatives');setSubcategory('All collections');setQuery('');setGalleryPage(1);}
    if(hash==='#category/dtc'){setCategory('DTC Meta Ads');setSubcategory('All collections');setQuery('');setGalleryPage(1);}
    document.title=project?project.name+' — Anthony Chiaka':'Anthony Chiaka — Product & UI/UX Designer';
    const frame=requestAnimationFrame(()=>{if(project)window.scrollTo({top:0,behavior:'instant'});else document.getElementById(hash==='#category/ads'?'collection':hash.slice(1))?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});});return()=>cancelAnimationFrame(frame);
  },[hash,project,reduced]);
  useEffect(()=>()=>clearTimeout(toastTimer.current),[]);
  const notify=useCallback(message=>{setToast(message);clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setToast(''),2600);},[]);
  const copy=useCallback(async(text,message)=>{try{await navigator.clipboard.writeText(text);notify(message);}catch{const area=document.createElement('textarea');area.value=text;area.style.position='fixed';area.style.opacity='0';document.body.append(area);area.select();let copied=false;try{copied=document.execCommand('copy');}catch{}area.remove();notify(copied?message:'Copy unavailable. Please copy the address manually.');}},[notify]);
  const open=useCallback(id=>{if(!byId.has(id))return;returnHash.current=window.location.hash.startsWith('#design/')?returnHash.current:window.location.hash||'#collection';window.location.hash='design/'+id;},[]);
  const close=useCallback(()=>{skipScroll.current=true;history.replaceState(null,'',returnHash.current);setHash(returnHash.current);setBaseHash(returnHash.current);},[]);
  const setPage=useCallback(index=>{const next=`#design/${design.id}/page/${index+1}`;history.replaceState(null,'',next);setHash(next);},[design?.id]);
  const advance=useCallback(delta=>{const i=peers.findIndex(x=>x.id===design.id);const next='#design/'+peers[(i+delta+peers.length)%peers.length].id;history.replaceState(null,'',next);setHash(next);},[peers,design?.id]);
  return <><Header/><main id="main"><div id="homeView" hidden={!!project}><Hero onOpen={open}/><FeaturedWork onOpen={open}/><DtcMetaAds onOpen={open}/><Gallery {...{category,setCategory,subcategory,setSubcategory,query,setQuery,galleryPage,setGalleryPage,reduced}} onOpen={open}/><CreativeLab/><About/><Contact onCopyEmail={()=>copy('c.anthonybucci@gmail.com','Email address copied')}/></div>{project&&<ProjectDetail key={project.name} project={project} onOpen={open} reduced={reduced}/>}</main><Footer/>{design&&<DesignViewer design={design} pageIndex={pageIndex} peers={peers} onPage={setPage} onAdvance={advance} onClose={close} onCopy={()=>copy(window.location.href,'Design link copied')} reduced={reduced}/>}<div className={`toast ${toast?'show':''}`} role="status" aria-live="polite">{toast}</div>{hash.startsWith('#design/')&&!design&&<div className="missing-design" role="status">This design link is unavailable. <a href="#collection">Browse the collection</a></div>}</>;
}
