'use client';
import { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';

const sorts = [['featured','Featured'],['price-asc','Price: low to high'],['price-desc','Price: high to low'],['rating','Top rated'],['name','Name: A to Z']];
const money = n => '$' + Number(n).toFixed(2);
const categoriesFallback = [{id:'tops',name:'Tops'},{id:'outerwear',name:'Outerwear'},{id:'bottoms',name:'Bottoms'},{id:'accessories',name:'Accessories'}];
function queryObject(s) { return Object.fromEntries(new URLSearchParams(s)); }
function makeQuery(obj) {
  const p = new URLSearchParams();
  for (const [k,v] of Object.entries(obj)) if (v && !(k==='page' && String(v)==='1') && !(k==='sort' && v==='featured')) p.set(k,String(v));
  return p.toString();
}
export default function Storefront({initialResult,categories,initialQuery,siteUrl}) {
  const [result,setResult] = useState(initialResult);
  const [query,setQuery] = useState(()=>queryObject(initialQuery));
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState(!initialResult);
  const [panel,setPanel] = useState('');
  const [selected,setSelected] = useState(null);
  const [saved,setSaved] = useState([]);
  const [bag,setBag] = useState([]);
  const [ready,setReady] = useState(false);
  const [search,setSearch] = useState(query.q || '');
  const [min,setMin] = useState(query.min || '');
  const [max,setMax] = useState(query.max || '');
  const [priceError,setPriceError] = useState('');
  const dialog = useRef(null);
  const request = useRef(0);
  const abort = useRef(null);
  const cats = categories.length ? categories : categoriesFallback;

  useEffect(()=>{
    try {
      setSaved(JSON.parse(localStorage.getItem('ff-saved') || '[]'));
      setBag(JSON.parse(localStorage.getItem('ff-bag') || '[]'));
    } catch {}
    setReady(true);
  },[]);
  useEffect(()=>{
    if (ready) {
      localStorage.setItem('ff-saved',JSON.stringify(saved));
      localStorage.setItem('ff-bag',JSON.stringify(bag));
    }
  },[saved,bag,ready]);
  useEffect(()=>{
    const el = dialog.current;
    if (panel && !el.open) el.showModal();
    if (!panel && el.open) el.close();
  },[panel]);
  async function load(next,historyMode='push') {
    const qs = makeQuery(next);
    setQuery(next); setSearch(next.q || ''); setMin(next.min || ''); setMax(next.max || '');
    setPriceError(''); setLoading(true); setError(false);
    if (historyMode === 'push') window.history.pushState(null,'','/' + (qs ? '?' + qs : ''));
    const id = ++request.current;
    if (abort.current) abort.current.abort();
    const controller = new AbortController(); abort.current = controller;
    try {
      const res = await fetch('/api/products?' + qs,{signal:controller.signal});
      if (!res.ok) throw new Error('Catalog unavailable');
      const data = await res.json();
      if (id===request.current) setResult(data);
    } catch (e) {
      if (e.name !== 'AbortError' && id===request.current) setError(true);
    } finally { if (id===request.current) setLoading(false); }
  }
  useEffect(()=>{
    const onPop = () => load(queryObject(window.location.search),'none');
    window.addEventListener('popstate',onPop);
    return ()=>{window.removeEventListener('popstate',onPop); if(abort.current) abort.current.abort();};
  },[]);
  function change(patch) { load({...query,...patch,page:patch.page || '1'}); }
  function navigateCategory(id,e) {
    if(e) e.preventDefault();
    load(id ? {category:id} : {});
    setPanel('');
    document.getElementById('collection')?.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function toggleSave(p) {
    setSaved(old=>old.some(x=>x.id===p.id) ? old.filter(x=>x.id!==p.id) : [...old,p]);
  }
  function addBag(p) {
    setBag(old=>old.some(x=>x.id===p.id) ? old.map(x=>x.id===p.id ? {...x,qty:x.qty+1} : x) : [...old,{...p,qty:1}]);
    setPanel('bag');
  }
  function adjust(id,delta) {
    setBag(old=>old.map(x=>x.id===id ? {...x,qty:x.qty+delta} : x).filter(x=>x.qty>0));
  }
  function detail(p) { setSelected(p); setPanel('detail'); }
  function applyPrice(e) {
    e.preventDefault();
    if ((min && max && Number(min)>Number(max)) || Number(min)<0 || Number(max)<0) {
      setPriceError('Enter a valid price range.'); return;
    }
    change({min,max}); if (panel==='filters') setPanel('');
  }
  function filterContent() {
    return <><div className="filter-heading"><h2>Filters</h2><button className="text-button" onClick={()=>load({})}>Clear all</button></div>
      <section className="filter-section"><h3>Category</h3>
        {[{id:'',name:'All categories'},...cats].map(c=><label className="check-row" key={c.id}>
          <input type="radio" name={panel==='filters'?'mobile-category':'category'} checked={(query.category || '')===c.id} onChange={()=>change({category:c.id})}/><span>{c.name}</span>
        </label>)}
      </section>
      <section className="filter-section"><h3>Price range</h3>
        <form onSubmit={applyPrice}><div className="price-fields">
          <label>Min <span><i>$</i><input type="number" min="0" max="100000" step="0.01" placeholder="0" value={min} onChange={e=>setMin(e.target.value)}/></span></label>
          <label>Max <span><i>$</i><input type="number" min="0" max="100000" step="0.01" placeholder="Any" value={max} onChange={e=>setMax(e.target.value)}/></span></label>
        </div>{priceError && <p role="alert">{priceError}</p>}<button className="outline-button" type="submit">Apply price</button></form>
      </section></>;
  }
  const active = Boolean(query.category || query.min || query.max || query.q);
  const structured = result ? {'@context':'https://schema.org','@type':'ItemList',itemListElement:result.items.map((p,i)=>({
    '@type':'ListItem',position:(result.page-1)*result.limit+i+1,
    item:{'@type':'Product',name:p.title,image:new URL(p.image,siteUrl).href,description:p.description,offers:{'@type':'Offer',price:p.price,priceCurrency:'USD'}}
  }))} : null;
  return <>
    <a className="skip" href="#collection">Skip to products</a>
    <div className="announcement">The Everyday Edit <span>·</span> Considered essentials for every day</div>
    <header className="site-header">
      <div className="header-inner">
        <a className="brand" href="/" onClick={e=>navigateCategory('',e)} aria-label="Form and Field home"><span className="brand-mark">F<span>F</span></span><span>Form &amp; Field</span></a>
        <nav className="main-nav" aria-label="Main navigation">
          <a className={!query.category?'current':''} href="/" onClick={e=>navigateCategory('',e)}>Shop all</a>
          {cats.map(c=><a key={c.id} className={query.category===c.id?'current':''} href={'/?category='+c.id} onClick={e=>navigateCategory(c.id,e)}>{c.name}</a>)}
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search" onClick={()=>setPanel('search')}><Icon name="search"/></button>
          <button className="icon-button" aria-label={'Saved items, '+saved.length} onClick={()=>setPanel('saved')}><Icon name="heart"/>{saved.length>0 && <b className="count">{saved.length}</b>}</button>
          <button className="icon-button" aria-label={'Shopping bag, '+bag.reduce((n,p)=>n+p.qty,0)} onClick={()=>setPanel('bag')}><Icon name="bag"/><b className="count">{bag.reduce((n,p)=>n+p.qty,0)}</b></button>
        </div>
      </div>
    </header>
    <section className="hero" aria-label="The Everyday Edit">
      <div className="hero-inner"><div className="hero-copy">
        <p className="eyebrow"><span className="line"/> COLLECTION 01 / EVERYDAY</p>
        <h1>The Everyday Edit<span>.</span></h1>
        <p className="hero-description">Thoughtfully designed essentials for a wardrobe in motion.</p>
      </div><div className="hero-art" aria-hidden="true"><div className="hero-orbit"/><img src="/images/lightweight-utility-jacket.svg" alt=""/></div></div>
    </section>
    <main id="collection" className="collection">
      <div className="breadcrumb"><a href="/" onClick={e=>navigateCategory('',e)}>Home</a><Icon name="right" size={13}/><span>Shop all</span>{query.category && <><Icon name="right" size={13}/><span>{cats.find(c=>c.id===query.category)?.name || query.category}</span></>}</div>
      <div className="collection-layout">
        <aside className="sidebar" aria-label="Product filters">{filterContent()}</aside>
        <section className="results" aria-label="Product listing" aria-busy={loading}>
          <div className="results-toolbar">
            <div><h2>{query.category ? cats.find(c=>c.id===query.category)?.name || 'Products' : 'Shop all products'}</h2><p className="result-count" aria-live="polite">{loading ? 'Updating products…' : (result ? result.total + ' products' : 'Catalog unavailable')}</p></div>
            <div className="toolbar-controls"><button className="outline-button mobile-filter" onClick={()=>setPanel('filters')}><Icon name="filter" size={17}/> Filters</button>
            <label className="sort-label">Sort by <span className="select-wrap"><select value={query.sort || 'featured'} onChange={e=>change({sort:e.target.value})}>{sorts.map(([v,label])=><option value={v} key={v}>{label}</option>)}</select><Icon name="chevron" size={16}/></span></label></div>
          </div>
          {active && <div className="chips">
            {query.category && <button onClick={()=>change({category:''})}>{cats.find(c=>c.id===query.category)?.name || query.category} ×</button>}
            {(query.min || query.max) && <button onClick={()=>change({min:'',max:''})}>Price {query.min || '0'}–{query.max || 'Any'} ×</button>}
            {query.q && <button onClick={()=>change({q:''})}>Search: {query.q} ×</button>}
            <button className="clear-chip" onClick={()=>load({})}>Clear all</button>
          </div>}
          {error ? <div className="state-box" role="alert"><h3>We couldn’t load the collection</h3><p>Please try again in a moment.</p><button className="dark-button" onClick={()=>load(query,'none')}>Try again</button></div>
          : !result ? <div className="product-grid">{Array.from({length:8},(_,i)=><div className="skeleton" key={i}/>)}</div>
          : !result.items.length ? <div className="state-box"><h3>No products found</h3><p>Try a different search or clear your filters.</p><button className="dark-button" onClick={()=>load({})}>Clear filters</button></div>
          : <div className={'product-grid'+(loading?' is-loading':'')}>
            {result.items.map((p,i)=><article className="product-card" key={p.id}>
              <div className={'product-image tone-'+(i%4)}>
                <button className="image-link" aria-label={'View '+p.title} onClick={()=>detail(p)}><img src={p.image} alt={p.title+' in '+p.color} loading={i<4?'eager':'lazy'} width="400" height="420"/></button>
                {p.originalPrice && <span className="sale-tag">Sale</span>}
                <button className={'save-button'+(saved.some(x=>x.id===p.id)?' saved':'')} aria-label={(saved.some(x=>x.id===p.id)?'Remove from saved: ':'Save ')+p.title} aria-pressed={saved.some(x=>x.id===p.id)} onClick={()=>toggleSave(p)}><Icon name="heart" size={19}/></button>
              </div>
              <div className="card-info"><p className="card-category">{cats.find(c=>c.id===p.category)?.name || p.category}</p>
                <h3><button onClick={()=>detail(p)}>{p.title}</button></h3>
                <p className="color-name">{p.color}</p>
                <div className="card-bottom"><p className="price">{money(p.price)} {p.originalPrice && <del>{money(p.originalPrice)}</del>}</p><span className="rating"><Icon name="star" size={14}/>{p.rating.toFixed(1)}</span></div>
              </div>
            </article>)}
          </div>}
          {result && !error && result.pages>1 && <nav className="pagination" aria-label="Pagination">
            <button disabled={result.page<=1 || loading} onClick={()=>change({page:String(result.page-1)})} aria-label="Previous page"><Icon name="left" size={17}/></button>
            {Array.from({length:Math.min(result.pages,20)},(_,i)=>i+1).map(n=><button key={n} aria-current={n===result.page?'page':undefined} onClick={()=>change({page:String(n)})}>{n}</button>)}
            <button disabled={result.page>=result.pages || loading} onClick={()=>change({page:String(result.page+1)})} aria-label="Next page"><Icon name="right" size={17}/></button>
          </nav>}
        </section>
      </div>
    </main>
    <footer className="footer"><div className="footer-inner"><div><a className="footer-brand" href="/" onClick={e=>navigateCategory('',e)}>Form &amp; Field</a><p>Considered essentials for everyday life.</p></div>
      <div className="footer-links"><a href="#collection">Shop collection</a><button onClick={()=>setPanel('saved')}>Saved items</button><button onClick={()=>setPanel('bag')}>Shopping bag</button></div>
      <p className="copyright">© Form &amp; Field</p></div></footer>
    <dialog ref={dialog} aria-labelledby="drawer-title" className="drawer" onClose={()=>setPanel('')} onClick={e=>{if(e.target===dialog.current)setPanel('');}}>
      <div className="drawer-inner"><div className="drawer-head"><h2 id="drawer-title">{{search:'Search collection',saved:'Saved items',bag:'Shopping bag',detail:'Product details',filters:'Product filters'}[panel]}</h2><button className="icon-button" aria-label="Close panel" onClick={()=>setPanel('')}><Icon name="close"/></button></div>
      {panel==='search' && <form className="search-form" onSubmit={e=>{e.preventDefault();load({q:search.trim()});setPanel('');}}><label htmlFor="search-input">Search products</label><input id="search-input" autoFocus maxLength={100} placeholder="Try cotton or jacket" value={search} onChange={e=>setSearch(e.target.value)}/><button className="dark-button">Search</button></form>}
      {panel==='filters' && <>{filterContent()}<button className="dark-button" onClick={()=>setPanel('')}>Show products</button></>}
      {panel==='detail' && selected && <div className="detail"><div className="detail-image"><img src={selected.image} alt={selected.title+' in '+selected.color}/></div><p className="card-category">{selected.category}</p><h3>{selected.title}</h3><p>{selected.description}</p><p className="price">{money(selected.price)}</p><button className="dark-button" onClick={()=>addBag(selected)}>Add to bag</button><button className="outline-button" onClick={()=>toggleSave(selected)}>{saved.some(x=>x.id===selected.id)?'Remove from saved':'Save item'}</button></div>}
      {panel==='saved' && (saved.length ? saved.map(p=><div className="drawer-item" key={p.id}><img src={p.image} alt=""/><div><button className="plain" onClick={()=>detail(p)}>{p.title}</button><p>{money(p.price)}</p><button className="text-button" onClick={()=>toggleSave(p)}>Remove</button></div></div>) : <p>No saved items yet.</p>)}
      {panel==='bag' && (bag.length ? <><div>{bag.map(p=><div className="drawer-item" key={p.id}><img src={p.image} alt=""/><div><button className="plain" onClick={()=>detail(p)}>{p.title}</button><p>{money(p.price)}</p><div className="quantity"><button aria-label={'Remove one '+p.title} onClick={()=>adjust(p.id,-1)}>−</button><span>{p.qty}</span><button aria-label={'Add one '+p.title} onClick={()=>adjust(p.id,1)}>+</button></div></div></div>)}</div><p className="bag-total">Subtotal {money(bag.reduce((n,p)=>n+p.price*p.qty,0))}</p></> : <p>Your bag is empty.</p>)}
      </div>
    </dialog>
    {structured && <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(structured).replace(/</g,'\\u003c')}}/>}
  </>;
}
