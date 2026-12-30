'use client';
import { useEffect, useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Icon } from './icons';
import { facetLabels, sortOptions, type Category, type Facet, type Product, type ProductPage } from '../lib/catalog';

const choices:Record<Facet,string[]> = {
  idealFor:['Men','Women','Baby & Kids'],occasion:['Everyday','Travel','Gifting','Occasion'],
  work:['Commute','Travel','Outdoor','Play','Work'],fabric:['Recycled textile','Cotton','Canvas','Leather','Woven textile'],
  segment:['Accessories','Kids'],suitableFor:['Adults','Kids'],rawMaterials:['Recycled fabric','Cotton','Cotton yarn','Leather'],
  pattern:['Solid','Embroidered','Woven','Striped']
};
type Props={result:ProductPage|null;categories:Category[];queryString:string};
type Panel='search'|'wishlist'|'bag'|'account'|'filters'|'menu'|'detail'|'info'|null;
const money=(n:number)=>'$'+n.toFixed(2);
export default function Catalog({result,categories,queryString}:Props) {
  const router=useRouter(), query=new URLSearchParams(queryString);
  const [visible,setVisible]=useState(true),[panel,setPanel]=useState<Panel>(null);
  const [sortOpen,setSortOpen]=useState(false),[saved,setSaved]=useState<Product[]>([]);
  const [selected,setSelected]=useState<Product|null>(null),[bag,setBag]=useState<Product[]>([]);
  const [term,setTerm]=useState(''),[info,setInfo]=useState(''),[ready,setReady]=useState(false);
  const [open,setOpen]=useState<Facet|null>(null);
  const [pending,startTransition]=useTransition();
  const min=query.get('min') || '',max=query.get('max') || '';
  const [priceMin,setPriceMin]=useState(min),[priceMax,setPriceMax]=useState(max);
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{setPriceMin(min);setPriceMax(max);},[min,max]);
  useEffect(()=>{
    try {setSaved(JSON.parse(localStorage.getItem('metta-wishlist') || '[]'));setBag(JSON.parse(localStorage.getItem('metta-bag') || '[]'));} catch {}
    setReady(true);
  },[]);
  useEffect(()=>{if(ready){localStorage.setItem('metta-wishlist',JSON.stringify(saved));localStorage.setItem('metta-bag',JSON.stringify(bag));}},[saved,bag,ready]);
  useEffect(()=>{const d=dialog.current;if(!d)return;if(panel && !d.open)d.showModal();if(!panel && d.open)d.close();},[panel]);
  function href(patch:Record<string,string>,reset=true) {
    const p=new URLSearchParams(queryString);
    if(reset && !('page' in patch)) p.delete('page');
    for(const [k,v] of Object.entries(patch)) {if(v) p.set(k,v);else p.delete(k);}
    return '/'+(p.size?'?'+p.toString():'');
  }
  function navigate(url:string) {startTransition(()=>router.push(url,{scroll:false}));setSortOpen(false);}
  function update(patch:Record<string,string>) {navigate(href(patch));}
  function clearFilters() {setPriceMin('');setPriceMax('');navigate('/');}
  function toggleSaved(p:Product) {setSaved(old=>old.some(x=>x.id===p.id)?old.filter(x=>x.id!==p.id):[...old,p]);}
  function details(p:Product) {setSelected(p);setPanel('detail');}
  function showInfo(t:string) {setInfo(t);setPanel('info');}
  const activeSort=query.get('sort') || 'recommended';
  function filters() {
    return <div className="filters">
      <label className="custom-filter"><input type="checkbox" checked={query.get('customizable')==='true'}
        onChange={e=>update({customizable:e.target.checked?'true':''})}/> Customizable</label>
      {(Object.keys(facetLabels) as Facet[]).map(key=><section className="filter-section" key={key}>
        <button className="filter-toggle" aria-expanded={open===key} onClick={()=>setOpen(open===key?null:key)}>
          <span>{facetLabels[key]}</span><span className={open===key?'rotated':''}><Icon name="chevron" size={17}/></span>
        </button>
        <span className="filter-value">{query.get(key) || 'All'}</span>
        {open===key && <div className="filter-options">
          <button className="underlined" onClick={()=>update({[key]:''})}>Unselect all</button>
          {choices[key].map(v=><label key={v}><input type="checkbox" checked={query.get(key)===v}
            onChange={e=>update({[key]:e.target.checked?v:''})}/>{v}</label>)}
        </div>}
      </section>)}
      <section className="filter-section"><label className="field-label">Category
        <select value={query.get('category') || ''} onChange={e=>update({category:e.target.value})}>
          <option value="">All</option>{categories.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
        </select></label></section>
      <section className="filter-section"><form onSubmit={e=>{
        e.preventDefault();const f=new FormData(e.currentTarget);update({min:String(f.get('min') || ''),max:String(f.get('max') || '')});
      }}><span className="field-label">Price</span><div className="price-range">
        <input aria-label="Minimum price" name="min" type="number" min="0" max="100000" placeholder="Min" value={priceMin} onChange={e=>setPriceMin(e.target.value)}/>
        <input aria-label="Maximum price" name="max" type="number" min="0" max="100000" placeholder="Max" value={priceMax} onChange={e=>setPriceMax(e.target.value)}/>
      </div><button className="underlined">Apply price</button></form></section>
      {(queryString || priceMin || priceMax) && <button className="clear-filters underlined" onClick={clearFilters}>Clear all filters</button>}
    </div>;
  }
  return <>
    <div className="announcement">{[0,1,2].map(i=><span key={i}><Icon name="grid" size={17}/> Discover independent makers</span>)}</div>
    <header className="header">
      <div className="header-main wrap">
        <div className="header-mark"><button className="mobile-menu icon-btn" aria-label="Open menu" onClick={()=>setPanel('menu')}><Icon name="menu"/></button><Link href="/" aria-label="Mettā Muse home"><Icon name="mark" size={42}/></Link></div>
        <Link href="/" className="wordmark">mettā muse</Link>
        <div className="header-actions">
          <button className="icon-btn" aria-label="Search" onClick={()=>setPanel('search')}><Icon name="search"/></button>
          <button className="icon-btn" aria-label={'Wishlist, '+saved.length} onClick={()=>setPanel('wishlist')}><Icon name="heart"/></button>
          <button className="icon-btn" aria-label={'Shopping bag, '+bag.length} onClick={()=>setPanel('bag')}><Icon name="bag"/></button>
          <button className="icon-btn account-btn" aria-label="Account" onClick={()=>setPanel('account')}><Icon name="user"/></button>
          <button className="language" onClick={()=>showInfo('Language')}>ENG <Icon name="chevron" size={15}/></button>
        </div>
      </div>
      <nav className="desktop-nav" aria-label="Main navigation">
        {['Shop','Skills','Stories','About','Contact us'].map(n=><Link href={n==='Shop'?'/':'#'+n.toLowerCase().replaceAll(' ','-')} key={n}>{n}</Link>)}
      </nav>
    </header>
    <main>
      <div className="mobile-crumb"><Link href="/">Home</Link><span>│</span> Shop</div>
      <section className="intro"><h1>Discover our products</h1>
        <p>Explore thoughtfully made accessories, bags and gifts from independent makers.</p></section>
      <div className="wrap listing">
        <div className="toolbar">
          <div className="toolbar-left"><strong>{result?.total ?? 0} items</strong>
            <button className="hide-filter" onClick={()=>setVisible(!visible)}><Icon name="left" size={16}/>{visible?'Hide filter':'Show filter'}</button>
          </div>
          <button className="mobile-filter" onClick={()=>setPanel('filters')}>Filter</button>
          <div className="sort">
            <span className="sort-label">Sort by</span>
            <button className="sort-trigger" aria-label={'Sort by: '+(sortOptions.find(([v])=>v===activeSort)?.[1] || 'Recommended')} aria-expanded={sortOpen} onClick={()=>setSortOpen(!sortOpen)}>
              {sortOptions.find(([v])=>v===activeSort)?.[1] || 'Recommended'} <Icon name="chevron" size={17}/>
            </button>
            {sortOpen && <div className="sort-menu">
              {sortOptions.map(([v,label])=><Link prefetch={false} key={v} href={href({sort:v==='recommended'?'':v})}
                onNavigate={e=>{e.preventDefault();navigate(href({sort:v==='recommended'?'':v}));}}
                onClick={()=>setSortOpen(false)}>{activeSort===v?'✓ ':''}{label}</Link>)}
            </div>}
          </div>
        </div>
        <div className={'listing-body'+(!visible?' filters-hidden':'')}>
          {visible && <aside className="sidebar" aria-label="Product filters">{filters()}</aside>}
          <section className="product-results" aria-labelledby="product-list-heading" aria-busy={pending}>
            <h2 id="product-list-heading" className="sr-only">Product list</h2>
            {pending && <p className="catalog-pending" role="status">Loading products…</p>}
            {!result ? <div className="empty" role="alert">The catalog is unavailable. <button className="underlined" onClick={()=>router.refresh()}>Try again</button></div>
            : !result.items.length ? <div className="empty">No matching products. <Link href="/">Clear filters</Link></div>
            : <div className="product-grid">{result.items.map((p,i)=><article className="product-card" key={p.id}>
              <div className={'product-photo'+(!p.inStock?' out-of-stock':'')}>
                <button className="photo-button" onClick={()=>details(p)} aria-label={'View '+p.title}>
                  {/* Product images are local crops from the supplied design. */}
                  <img src={p.image} alt={p.imageAlt || p.title} width="600" height="800" loading={i<3?'eager':'lazy'}/>
                </button>
                {i===0 && !queryString && <span className="new-tag">New product</span>}
                {!p.inStock && <span className="stock-tag">Out of stock</span>}
              </div>
              <div className="card-title"><h3><button onClick={()=>details(p)}>{p.title}</button></h3>
                <button className={'heart-btn'+(saved.some(x=>x.id===p.id)?' active':'')} aria-label={(saved.some(x=>x.id===p.id)?'Remove from wishlist: ':'Save: ')+p.title}
                  aria-pressed={saved.some(x=>x.id===p.id)} onClick={()=>toggleSaved(p)}><Icon name="heart" filled={saved.some(x=>x.id===p.id)}/></button>
              </div><p className="card-price">{money(p.price)}</p>
            </article>)}</div>}
            {result && result.pages>1 && <nav className="pagination" aria-label="Pagination">
              {Array.from({length:result.pages},(_,i)=>i+1).map(n=><Link prefetch={false} key={n} aria-current={n===result.page?'page':undefined} href={href({page:String(n)})}
                onNavigate={e=>{e.preventDefault();navigate(href({page:String(n)}));}}>{n}</Link>)}
            </nav>}
          </section>
        </div>
      </div>
    </main>
    <Footer/>
    <dialog ref={dialog} className="panel" aria-label={panel || 'Panel'} onClose={()=>setPanel(null)}
      onClick={e=>{if(e.target===dialog.current)setPanel(null);}}>
      <div className="panel-content"><div className="panel-heading"><h2>{panel==='detail'?selected?.title:panel==='info'?info:panel || ''}</h2>
        <button className="icon-btn" aria-label="Close" onClick={()=>setPanel(null)}><Icon name="close"/></button></div>
        {panel==='filters' && <>{pending && <p role="status">Loading products…</p>}{filters()}<button className="solid-btn" onClick={()=>setPanel(null)}>Show products</button></>}
        {panel==='search' && <form onSubmit={e=>{e.preventDefault();update({q:term.trim()});setPanel(null);}}>
          <label>Search products<input autoFocus value={term} maxLength={100} onChange={e=>setTerm(e.target.value)} placeholder="Search the collection"/></label>
          <button className="solid-btn">Search</button></form>}
        {panel==='detail' && selected && <><img className="detail-photo" src={selected.image} alt={selected.title}/>
          <p>{selected.description}</p><p>{money(selected.price)}</p>
          <button className="solid-btn" disabled={!selected.inStock} onClick={()=>{setBag(b=>[...b,selected]);setPanel('bag');}}>{selected.inStock?'Add to bag':'Out of stock'}</button>
          <button className="underlined" onClick={()=>toggleSaved(selected)}>Toggle wishlist</button></>}
        {(panel==='wishlist' || panel==='bag') && <div>{(panel==='wishlist'?saved:bag).length===0?<p>Nothing here yet.</p>:
          (panel==='wishlist'?saved:bag).map((p,i)=><div className="panel-item" key={p.id+i}><img src={p.image} alt=""/><button onClick={()=>details(p)}>{p.title}</button></div>)}
          {panel==='bag' && bag.length>0 && <button className="underlined" onClick={()=>setBag([])}>Clear bag</button>}</div>}
        {panel==='menu' && <nav className="panel-nav">{['Shop','Skills','Stories','About','Contact us'].map(n=><Link key={n} href={n==='Shop'?'/':'#'+n.toLowerCase().replaceAll(' ','-')} onClick={()=>setPanel(null)}>{n}</Link>)}</nav>}
        {panel==='account' && <p>Account services are not available in this catalog preview.</p>}
        {panel==='info' && <p>English is the available language for this catalog.</p>}
      </div>
    </dialog>
  </>;
}
function Footer() {
  const [email,setEmail]=useState(''),[subscribed,setSubscribed]=useState(false);
  return <footer className="footer"><div className="wrap footer-inner">
    <div className="footer-top"><section><h2>Be the first to know</h2><p>Sign up for updates from mettā muse.</p>
      <form onSubmit={e=>{e.preventDefault();setSubscribed(true);}} className="subscribe">
        <input aria-label="Email address" type="email" required placeholder="Enter your e-mail..." value={email} onChange={e=>{setEmail(e.target.value);setSubscribed(false);}}/>
        <button>Subscribe</button></form>{subscribed && <p role="status">Thank you. This preview does not send email.</p>}</section>
      <section id="contact-us"><h2>Contact us</h2><p><a href="tel:+442211335360">+44 221 133 5360</a></p>
        <p><a href="mailto:customercare@mettamuse.com">customercare@mettamuse.com</a></p>
        <h2>Currency</h2><p>🇺🇸 · USD</p><small>Transactions will be completed in Euros and a currency reference is available on hover.</small></section></div>
    <div className="footer-bottom">
      <details open id="about"><summary>mettā muse</summary>{['About Us','Stories','Artisans','Boutiques','Contact Us','EU Compliances Docs'].map(t=><p id={t==='Stories'?'stories':t==='Artisans'?'skills':undefined} key={t}>{t==='Contact Us'?<a href="#contact-us">{t}</a>:t}</p>)}</details>
      <details open><summary>Quick links</summary>{['Orders & Shipping','Join/Login as a Seller','Payment & Pricing','Return & Refunds','FAQs','Privacy Policy','Terms & Conditions'].map(t=><p key={t}>{t}</p>)}</details>
      <section><h2>Follow us</h2><p>Instagram · LinkedIn</p><h2>mettā muse accepts</h2><div className="payments">{['G Pay','Mastercard','PayPal','AMEX','Apple Pay'].map(t=><span key={t}>{t}</span>)}</div></section>
    </div><p className="copyright">Copyright © 2023 mettamuse. All rights reserved.</p>
  </div></footer>;
}
