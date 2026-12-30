export const categories = [
  { id: 'tops', name: 'Tops' },
  { id: 'outerwear', name: 'Outerwear' },
  { id: 'bottoms', name: 'Bottoms' },
  { id: 'accessories', name: 'Accessories' }
];

/** @type {Array<[string,string,string,number,number|null,string,string,number]>} */
const rows = [
  ['essential-crew-tee','Essential Crew Tee','tops',28,38,'Sand','tee',1],
  ['relaxed-oxford-shirt','Relaxed Oxford Shirt','tops',64,null,'Sky blue','shirt',2],
  ['cotton-knit-polo','Cotton Knit Polo','tops',58,72,'Olive','polo',3],
  ['everyday-overshirt','Everyday Overshirt','outerwear',89,null,'Clay','shirt',4],
  ['straight-leg-denim','Straight Leg Denim','bottoms',78,98,'Indigo','pants',5],
  ['canvas-tote','Canvas Tote','accessories',32,null,'Natural','bag',6],
  ['lightweight-utility-jacket','Lightweight Utility Jacket','outerwear',118,145,'Forest','jacket',7],
  ['soft-rib-beanie','Soft Rib Beanie','accessories',24,null,'Charcoal','hat',8],
  ['boxy-pocket-tee','Boxy Pocket Tee','tops',34,null,'Cream','tee',9],
  ['pleated-cotton-trouser','Pleated Cotton Trouser','bottoms',86,null,'Stone','pants',10],
  ['linen-camp-shirt','Linen Camp Shirt','tops',68,82,'Ivory','shirt',11],
  ['heritage-work-jacket','Heritage Work Jacket','outerwear',134,null,'Tobacco','jacket',12],
  ['weekend-chino','Weekend Chino','bottoms',72,null,'Khaki','pants',13],
  ['everyday-cap','Everyday Cap','accessories',26,32,'Navy','hat',14],
  ['merino-polo','Merino Polo','tops',82,null,'Wine','polo',15],
  ['zip-carry-bag','Zip Carry Bag','accessories',56,null,'Black','bag',16]
];
export const products = rows.map(([id,title,category,price,originalPrice,color,shape,n]) => ({
  id,title,category,price,originalPrice,color,
  image: '/images/' + id + '.svg',
  rating: Number((4.2 + (n % 8) / 10).toFixed(1)),
  reviews: 18 + n * 7,
  description: title + ' in ' + color.toLowerCase() + '. A versatile everyday piece from the Form & Field collection.',
  shape
}));
