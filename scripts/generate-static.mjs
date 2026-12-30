import { writeFile } from 'node:fs/promises';
import { products } from '../backend/src/catalog.js';
const labels=['Ideal for','Occasion','Work','Fabric','Segment','Suitable for','Raw materials','Pattern'];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const cards=products.map((p,i)=>'<article class="product-card"><div class="product-photo'+(!p.inStock?' out-of-stock':'')+'"><img src="../frontend/public'+p.image+'" alt="'+esc(p.title)+'">'+(i===0?'<span class="new-tag">New product</span>':'')+(!p.inStock?'<span class="stock-tag">Out of stock</span>':'')+'</div><div class="card-title"><span>'+esc(p.title)+'</span><span aria-label="Wishlist">♡</span></div><p class="card-price">$'+p.price.toFixed(2)+'</p></article>').join('\n');
const html='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Discover Our Products | Mettā Muse</title><link rel="stylesheet" href="../frontend/app/globals.css"></head><body>'+
'<div class="announcement"><span>Discover independent makers</span><span>Discover independent makers</span><span>Discover independent makers</span></div>'+
'<header class="header"><div class="header-main wrap"><div class="header-mark">◇</div><span class="wordmark">mettā muse</span><div class="header-actions">⌕　♡　♧</div></div><nav class="desktop-nav"><a href="#products">Shop</a><a href="#about">Skills</a><a href="#about">Stories</a><a href="#about">About</a><a href="#contact">Contact us</a></nav></header>'+
'<main><section class="intro"><h1>Discover our products</h1><p>Explore thoughtfully made accessories, bags and gifts from independent makers.</p></section>'+
'<div class="wrap listing" id="products"><div class="toolbar"><strong>'+products.length+' items</strong><span class="hide-filter">‹ Hide filter</span><span class="sort-trigger">Recommended ⌄</span></div>'+
'<div class="listing-body"><aside class="sidebar"><div class="custom-filter"><input type="checkbox" aria-label="Customizable"> Customizable</div>'+
labels.map(l=>'<details class="filter-section"><summary class="filter-toggle">'+l+' ⌄</summary><span class="filter-value">All</span></details>').join('')+
'<div class="filter-section"><label class="field-label">Category<select><option>All</option><option>Bags</option><option>Accessories</option><option>Toys</option></select></label></div>'+
'<div class="filter-section"><span class="field-label">Price</span><div class="price-range"><input placeholder="Min"><input placeholder="Max"></div></div></aside>'+
'<section class="product-results"><div class="product-grid">'+cards+'</div></section></div></div></main>'+
'<footer class="footer"><div class="wrap footer-inner"><div class="footer-top"><section><h2>Be the first to know</h2><p>Sign up for updates from mettā muse.</p><div class="subscribe"><input placeholder="Enter your e-mail..."><button>Subscribe</button></div></section><section id="contact"><h2>Contact us</h2><p>customercare@mettamuse.com</p><h2>Currency</h2><p>USD</p></section></div>'+
'<div class="footer-bottom" id="about"><section><h2>mettā muse</h2><p>About Us</p><p>Stories</p><p>Artisans</p></section><section><h2>Quick links</h2><p>Orders & Shipping</p><p>FAQs</p></section><section><h2>Follow us</h2><p>Instagram · LinkedIn</p></section></div><p class="copyright">Copyright © 2023 mettamuse. All rights reserved.</p></div></footer></body></html>';
await writeFile(new URL('../static/index.html',import.meta.url),html);
