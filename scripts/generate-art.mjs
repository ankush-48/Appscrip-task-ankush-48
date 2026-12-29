import { mkdir, writeFile } from 'node:fs/promises';
import { products } from '../backend/src/catalog.js';
const palettes = {
 Sand:['#d9c5a4','#aa906b','#eee0c5'], 'Sky blue':['#99b8c9','#5e839a','#c4d9e1'],
 Olive:['#79805a','#4c5439','#a5aa80'], Clay:['#b87859','#86503c','#d6a184'],
 Indigo:['#415778','#263851','#637a98'], Natural:['#d8c8aa','#a99675','#eee0c7'],
 Forest:['#546b52','#344936','#819478'], Charcoal:['#55585a','#35383a','#777a7b'],
 Cream:['#e6d9bd','#b9a98b','#f7eed9'], Stone:['#a69c87','#776e5d','#c6bba5'],
 Ivory:['#e5decc','#b7ae99','#f5efdf'], Tobacco:['#956445','#67452f','#bb8964'],
 Khaki:['#b5a27b','#827353','#d6c49c'], Navy:['#46566d','#29374c','#697b92'],
 Wine:['#82505b','#58333d','#a87980'], Black:['#454747','#272929','#686a68']
};
const tee = 'M145 83 L109 92 53 142 84 200 119 181 115 365 Q200 378 285 365 L281 181 316 200 347 142 291 92 255 83 Q200 111 145 83Z';
const shirt = 'M146 78 L105 95 77 128 46 294 86 306 119 193 112 366 Q200 379 288 366 L281 193 314 306 354 294 323 128 295 95 254 78 Q200 101 146 78Z';
const pants = 'M133 56 Q200 64 267 56 L279 153 264 381 211 381 199 204 186 381 132 381 121 153Z';
const bag = 'M105 166 Q104 107 151 103 L151 74 Q151 29 200 29 Q249 29 249 74 L249 103 Q296 107 295 166 L309 346 Q200 367 91 346Z';
const hat = 'M81 241 Q83 135 149 110 Q200 84 254 114 Q305 139 312 229 Q326 240 338 256 Q219 294 78 263Z';
function artwork(p) {
 const [base,dark,light] = palettes[p.color];
 const shape = p.shape;
 const d = shape === 'tee' || shape === 'polo' ? tee : shape === 'pants' ? pants : shape === 'bag' ? bag : shape === 'hat' ? hat : shirt;
 let detail = '';
 if (['tee','polo','shirt','jacket'].includes(shape)) {
   detail += '<path d="M147 84 Q200 133 253 84" fill="none" stroke="'+dark+'" stroke-width="9"/><path d="M147 82 Q200 121 253 82" fill="none" stroke="'+light+'" stroke-width="2"/>';
   detail += '<path d="M118 183 Q125 251 119 355 M282 183 Q275 251 281 355 M122 354 Q200 365 278 354" fill="none" stroke="'+dark+'" opacity=".48" stroke-width="2"/>';
   if (shape !== 'tee') {
     detail += '<path d="M146 78 L170 124 200 99 230 124 254 78 229 91 200 99 171 91Z" fill="url(#fabric)" stroke="'+dark+'" stroke-width="2"/><path d="M200 102 V'+(shape==='polo'?164:365)+'" stroke="'+dark+'" stroke-width="3" fill="none"/>';
     for(let y=140;y<(shape==='polo'?165:350);y+=32) detail += '<circle cx="203" cy="'+y+'" r="2.8" fill="'+dark+'"/>';
   }
   if (shape==='jacket' || shape==='shirt') detail += '<path d="M132 150 H175 V196 Q153 205 132 196Z M225 150 H268 V196 Q247 205 225 196Z" fill="'+base+'" stroke="'+dark+'" stroke-width="2"/><path d="M132 159 L154 169 175 159 M225 159 L246 169 268 159" fill="none" stroke="'+dark+'" stroke-width="2"/>';
   if (shape==='tee') detail += '<path d="M222 139 H262 V177 Q242 184 222 177Z" fill="'+base+'" stroke="'+dark+'" stroke-width="1.5" opacity=".7"/>';
   if (shape==='jacket') detail += '<path d="M130 245 L175 230 V272 L132 287Z M225 230 L270 245 268 287 225 272Z" fill="none" stroke="'+dark+'" stroke-width="3"/>';
 }
 if(shape==='pants') detail += '<path d="M132 76 Q200 84 268 76 M200 82 V184 M135 95 Q156 125 174 119 M265 95 Q244 125 226 119 M143 369 H184 M214 369 H256" fill="none" stroke="'+dark+'" stroke-width="3"/><circle cx="204" cy="69" r="4" fill="'+dark+'"/>';
 if(shape==='bag') detail += '<path d="M151 113 V73 Q151 29 200 29 Q249 29 249 73 V113" fill="none" stroke="'+dark+'" stroke-width="14"/><path d="M151 113 V73 Q151 29 200 29 Q249 29 249 73 V113 M101 175 Q200 185 299 175 M101 335 Q200 349 299 335" fill="none" stroke="'+light+'" stroke-width="2"/>';
 if(shape==='hat') detail += '<path d="M83 218 Q196 238 312 216 L319 243 Q198 269 79 248Z" fill="'+base+'" stroke="'+dark+'" stroke-width="3"/><path d="M200 100 Q171 154 176 220 M200 100 Q237 153 244 220" stroke="'+dark+'" opacity=".6" fill="none" stroke-width="2"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 420"><defs><linearGradient id="fabric" x1="0" x2="1" y1="0" y2=".8"><stop stop-color="'+light+'"/><stop offset=".38" stop-color="'+base+'"/><stop offset=".8" stop-color="'+base+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient><pattern id="weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5 M1 0V5" stroke="'+dark+'" stroke-width=".4" opacity=".25"/></pattern><filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feGaussianBlur stdDeviation="9"/></filter></defs><path d="'+d+'" transform="translate(3 12)" fill="#463b32" opacity=".2" filter="url(#shadow)"/><path d="'+d+'" fill="url(#fabric)" stroke="'+dark+'" stroke-width="2" stroke-linejoin="round"/><path d="'+d+'" fill="url(#weave)"/>'+detail+'</svg>';
}
await mkdir(new URL('../frontend/public/images/',import.meta.url),{recursive:true});
for (const p of products) await writeFile(new URL('../frontend/public'+p.image,import.meta.url),artwork(p));
console.log('Generated '+products.length+' original product illustrations.');
