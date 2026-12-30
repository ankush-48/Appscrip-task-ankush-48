import { writeFile } from 'node:fs/promises';
import { products } from '../backend/src/catalog.js';

const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const paths={
  mark:'<path d="M3 3c7 0 14 4 18 18C8 17 3 10 3 3Z"/><path d="M21 3C8 7 3 14 3 21c7 0 14-4 18-18Z"/><circle cx="12" cy="12" r="7"/>',
  search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  heart:'<path d="M20.5 8.5c0 4.5-8.5 11-8.5 11S3.5 13 3.5 8.5a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>',
  bag:'<path d="M5 8h14l1 13H4L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7Z"/>',
  menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  chevron:'<path d="m6 9 6 6 6-6"/>',
  grid:'<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'
};
function icon(name,size=22) {
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
}
const labels=['Ideal for','Occasion','Work','Fabric','Segment','Suitable for','Raw materials','Pattern'];
const nav='<a href="#products">Shop</a><a href="#skills">Skills</a><a href="#stories">Stories</a><a href="#about">About</a><a href="#contact">Contact us</a>';
const filters='<div class="filters"><label class="custom-filter"><input type="checkbox"> Customizable</label>'+
  labels.map(l=>'<details class="filter-section"><summary class="filter-toggle">'+l+icon('chevron',17)+'</summary><span class="filter-value">All</span></details>').join('')+
  '<div class="filter-section"><label class="field-label">Category<select><option>All</option><option>Bags</option><option>Accessories</option><option>Toys</option></select></label></div>'+
  '<div class="filter-section"><span class="field-label">Price</span><div class="price-range"><input aria-label="Minimum price" placeholder="Min" type="number"><input aria-label="Maximum price" placeholder="Max" type="number"></div></div></div>';
const cards=products.map((p,i)=>'<article class="product-card"><div class="product-photo'+(!p.inStock?' out-of-stock':'')+'"><img src="../frontend/public'+p.image+'" alt="'+esc(p.title)+'" width="600" height="800"'+(i>2?' loading="lazy"':'')+'>'+
  (i===0?'<span class="new-tag">New product</span>':'')+(!p.inStock?'<span class="stock-tag">Out of stock</span>':'')+
  '</div><div class="card-title"><h3>'+esc(p.title)+'</h3><span class="heart-btn" aria-label="Wishlist">'+icon('heart',20)+'</span></div><p class="card-price">$'+p.price.toFixed(2)+'</p></article>').join('\n');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Discover Our Products | Mettā Muse</title><link rel="stylesheet" href="../frontend/app/globals.css"><link rel="stylesheet" href="static.css"></head><body class="static-preview">'+
  '<div class="announcement"><span>'+icon('grid',17)+' Discover independent makers</span><span>'+icon('grid',17)+' Discover independent makers</span><span>'+icon('grid',17)+' Discover independent makers</span></div>'+
  '<header class="header"><div class="header-main wrap"><div class="header-mark"><details class="static-menu"><summary aria-label="Menu">'+icon('menu')+'</summary><nav>'+nav+'</nav></details><a href="#products" aria-label="Shop">'+icon('mark',42)+'</a></div><span class="wordmark">mettā muse</span><div class="header-actions">'+
  ['search','heart','bag','user'].map(n=>'<span class="static-icon '+(n==='user'?'static-account':'')+'" aria-label="'+n+'">'+icon(n)+'</span>').join('')+'</div></div><nav class="desktop-nav" aria-label="Main navigation">'+nav+'</nav></header>'+
  '<main><div class="mobile-crumb">Home <span>│</span> Shop</div><section class="intro"><h1>Discover our products</h1><p>Explore thoughtfully made accessories, bags and gifts from independent makers.</p></section>'+
  '<div class="wrap listing" id="products"><div class="toolbar"><div class="toolbar-left"><strong>'+products.length+' items</strong><span class="hide-filter">Filters</span></div>'+
  '<details class="static-mobile-filter"><summary>Filter</summary><div class="static-filter-panel">'+filters+'</div></details>'+
  '<details class="static-sort"><summary class="sort-trigger">Recommended '+icon('chevron',17)+'</summary><div class="static-sort-options">Recommended<br>Newest first<br>Popular<br>Price : high to low<br>Price : low to high</div></details></div>'+
  '<div class="listing-body"><aside class="sidebar" aria-label="Product filters">'+filters+'</aside><section class="product-results" aria-labelledby="products-heading"><h2 id="products-heading" class="sr-only">Product list</h2><div class="product-grid">'+cards+'</div></section></div></div></main>'+
  '<footer class="footer"><div class="wrap footer-inner"><div class="footer-top"><section><h2>Be the first to know</h2><p>Sign up for updates from mettā muse.</p><div class="subscribe"><input aria-label="Email address" placeholder="Enter your e-mail..." type="email"><button>Subscribe</button></div></section>'+
  '<section id="contact"><h2>Call us</h2><p>+44 221 133 5360</p><p>customercare@mettamuse.com</p></section><section><h2>Currency</h2><p>USD</p></section></div>'+
  '<div class="footer-bottom" id="about"><details><summary>mettā muse '+icon('chevron',18)+'</summary><p>About Us</p><p id="stories">Stories</p><p id="skills">Artisans</p></details><details><summary>Quick links '+icon('chevron',18)+'</summary><p>Orders & Shipping</p><p>FAQs</p></details><details><summary>Follow us '+icon('chevron',18)+'</summary><p>Instagram · LinkedIn</p></details></div>'+
  '<section class="static-payments"><h2>mettā muse accepts</h2><div class="payments">'+['G Pay','Mastercard','PayPal','AMEX','Apple Pay'].map(t=>'<span>'+t+'</span>').join('')+'</div></section>'+
  '<p class="copyright">Copyright © 2023 mettamuse. All rights reserved.</p></div></footer></body></html>';
await writeFile(new URL('../static/index.html',import.meta.url),html+'\n');
