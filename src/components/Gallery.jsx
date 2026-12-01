import { useLayoutEffect, useMemo, useRef } from 'react';
import designs from '../data/designs.json';
import { categoryOrder, folderMap, rootFolder } from '../data/categories';
import { useTilt } from '../hooks/useMotion';
import { SourceDirectory } from './Sections';

export function filterDesigns(items, category, subcategory, query) {
  const q = query.toLowerCase().trim();
  return items.filter(p => (category==='All work'||p.category===category) && (subcategory==='All collections'||p.subcategory===subcategory) && `${p.title} ${p.category} ${p.subcategory||''} ${p.originalTitle||''}`.toLowerCase().includes(q));
}
export function DesignCard({design:p, onOpen, index=0, reduced=false}) {
  const tilt=useTilt(reduced);
  return <button className="gallery-card" onClick={()=>onOpen(p.id)} aria-label={`View ${p.title}`} style={{'--reveal-delay':`${Math.min(index%3,2)*55}ms`}}>
    <div className={`gallery-art ${p.mobile?'mobile':p.height/p.width>2?'long':''}`} {...tilt}>
      {p.pages ? <span className="entry-badge">{p.pages.length} pages</span> : p.kind==='board' && <span className="entry-badge">Design board</span>}
      <img src={p.thumb} alt={p.title} loading="lazy" width={p.width} height={p.height}/>
    </div><h3>{p.title}</h3><p>{p.subcategory||p.category}</p>
  </button>;
}
export const PAGE_SIZE = 12;
function pageNumbers(current,total) {
  const pages = [...new Set([1,total,current-1,current,current+1].filter(n=>n>=1&&n<=total))].sort((a,b)=>a-b);
  return pages.flatMap((n,i)=>i && n-pages[i-1]>1 ? [`gap-${n}`,n] : [n]);
}
export default function Gallery({category,setCategory,subcategory,setSubcategory,query,setQuery,galleryPage,setGalleryPage,onOpen,reduced}) {
  const items=useMemo(()=>filterDesigns(designs,category,subcategory,query),[category,subcategory,query]);
  const totalPages=Math.max(1,Math.ceil(items.length/PAGE_SIZE));
  const page=Math.min(galleryPage,totalPages), start=(page-1)*PAGE_SIZE;
  const controlsRef=useRef(null), gridRef=useRef(null), returnToResults=useRef(false);
  const changePage=next=>{if(next<1||next>totalPages||next===page)return;returnToResults.current=true;setGalleryPage(next);};
  useLayoutEffect(()=>{
    if(!returnToResults.current)return;
    returnToResults.current=false;
    gridRef.current?.focus({preventScroll:true});
    controlsRef.current?.scrollIntoView({behavior:reduced?'instant':'smooth',block:'start'});
  },[page,reduced]);
  const subs=[...new Set(designs.filter(p=>p.category===category).map(p=>p.subcategory).filter(Boolean))];
  const count=c=>c==='All work'?designs.length:designs.filter(p=>p.category===c).length;
  const changeCategory=e=>{setCategory(e.target.value);setSubcategory('All collections');setGalleryPage(1);};
  const notes={'Meta / Google Ads Creatives':'Browse physical product, digital ebook and SaaS campaign creatives.','Presentation Documents Designs':'Open a document to browse every page. Editorial and book-cover boards are included.','Brand Identity Design':'Brand systems, logo collections and business card design.','SM / LINKEDIN CAROUSEL DESIGN':'Selected boards from my earlier portfolio, preserved in their original presentation.','Thumbnails Design':'Selected boards from my earlier portfolio, preserved in their original presentation.','Illustrations / Web Banner':'Selected boards from my earlier portfolio, preserved in their original presentation.'};
  return <section className="section gallery-section" id="collection"><div className="container">
    <div className="section-top reveal"><div><span className="eyebrow">The design collection</span><h2>Different briefs.<br/>One considered approach.</h2></div><p>Product interfaces, campaign creatives and visual identities. Browse the collections, open individual designs, and explore complete presentations page by page.</p></div>
    <div className="collection-summary"><strong>{designs.length} design entries</strong><span className="summary-pill">459 Drive campaign images</span><span className="summary-pill">235 document pages</span><span className="summary-pill">73 portfolio boards</span></div>
    <div className="gallery-controls" ref={controlsRef}><div className="filters"><label className="category-label" htmlFor="categorySelect">Browse by discipline<select className="category-select" id="categorySelect" value={category} onChange={changeCategory}>{['All work',...categoryOrder].map(c=><option key={c} value={c}>{c} ({count(c)})</option>)}</select></label></div><label className="search"><span className="sr-only">Search designs</span><input id="search" type="search" placeholder="Find a project…" autoComplete="off" value={query} onChange={e=>{setQuery(e.target.value);setGalleryPage(1);}}/></label></div>
    <div className="subfilters" aria-label="Filter by collection">{category!=='All work'&&subs.length>1&&['All collections',...subs].map(s=><button className="filter" key={s} aria-pressed={s===subcategory} onClick={()=>{setSubcategory(s);setGalleryPage(1);}}>{s}<span>{designs.filter(p=>p.category===category&&(s==='All collections'||p.subcategory===s)).length}</span></button>)}</div>
    <div className="collection-context"><p>{category==='All work'?'A complete collection of interfaces, campaign creatives, documents and design boards.':notes[category]||''}</p><a href={folderMap[category]||rootFolder} target="_blank" rel="noopener noreferrer">{folderMap[category]?'Open collection in Drive':'Explore source portfolio'}</a></div>
    <div className="gallery-grid" id="gallery" ref={gridRef} tabIndex={-1} role="region" aria-label={`Design results, page ${page} of ${totalPages}`} key={`${category}/${subcategory}/${query}/${page}`}>
      {items.slice(start,start+PAGE_SIZE).map((p,i)=><DesignCard key={p.id} design={p} index={i} onOpen={onOpen} reduced={reduced}/>)}
      {!items.length&&<div className="empty-state"><h3>{query?'No matching designs':'Collection currently empty'}</h3><p>{query?'Try another title, filename or discipline.':'No files were available in this Drive folder when the portfolio was updated.'}</p>{!query&&folderMap[category]&&<a className="button" href={folderMap[category]} target="_blank" rel="noopener noreferrer">Open source folder</a>}</div>}
    </div>
    <p className="gallery-status" id="galleryStatus" aria-live="polite">{items.length ? `Showing ${start+1}–${Math.min(start+PAGE_SIZE,items.length)} of ${items.length} design entries · Page ${page} of ${totalPages}` : 'Showing 0 design entries'}</p>
    {totalPages>1&&<nav className="gallery-pagination" aria-label="Design collection pages">
      <button className="button page-previous" disabled={page===1} onClick={()=>changePage(page-1)} aria-label="Previous collection page" aria-controls="gallery">Previous</button>
      <div className="page-numbers">{pageNumbers(page,totalPages).map(n=>typeof n==='string'?<span className="page-gap" key={n} aria-hidden="true">…</span>:<button className={`button page-number ${n===page?'dark':''}`} key={n} aria-label={`Go to collection page ${n}`} aria-current={n===page?'page':undefined} aria-controls="gallery" onClick={()=>changePage(n)}>{n}</button>)}</div>
      <button className="button page-next" disabled={page===totalPages} onClick={()=>changePage(page+1)} aria-label="Next collection page" aria-controls="gallery">Next</button>
    </nav>}
    <SourceDirectory/>
  </div></section>;
}
