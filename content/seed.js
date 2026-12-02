'use strict';
// Maybe's starting content. Everything here comes from maybesmaine.com (Dec 2026).
// Products are editable from /admin after the first run.

const products = [
  // Flowers
  { cat: 'flowers', name: 'Rosalita', slug: 'rosalita', img: 'rosalita.jpg', price: 75, desc: 'Happy and bright: roses, snapdragons, alstroemeria, tulips and whatever filler & greens are in season.' },
  { cat: 'flowers', name: 'Best Of My Love', slug: 'best-of-my-love', img: 'best-of-my-love.jpg', price: 150, desc: 'Big love = big showy flowers. Roses, mums, stock, snapdragons, tulips and other fun stuff in a large vase.' },
  { cat: 'flowers', name: 'Lighter Touch', slug: 'lighter-touch', img: 'lighter-touch.jpg', price: 90, desc: 'Pretty, subdued neutrals paired with seasonal foliage in a vase.' },
  { cat: 'gifts', name: 'Nothing Compares 2 U', slug: 'nothing-compares-2-u', img: 'nothing-compares.jpg', price: 95, desc: 'Self-care kit: a designer\u2019s choice arrangement, a St. George Candle Co. coconut & beeswax candle and Willow House shower steamers.' },
  { cat: 'flowers', name: 'This Time Tomorrow', slug: 'this-time-tomorrow', img: 'this-time-tomorrow.jpg', price: 80, desc: 'Long-lasting funky carnations & alstroemeria with greenery and a little filler. Colors will vary!' },
  { cat: 'gifts', name: 'Nothing But Flowers', slug: 'nothing-but-flowers', img: 'nothing-but-flowers.jpg', price: 65, desc: 'A red rose in a bud vase, a floral bath soak by Unfiltered Skincare and real preserved forget-me-not earrings.' },
  { cat: 'flowers', name: 'Long Stem Dozen Roses', slug: 'long-stem-dozen-roses-in-vase', img: 'dozen-roses.jpg', price: 100, desc: 'Long stem roses with filler and greens, arranged in a vase.' },
  { cat: 'flowers', name: 'Bud Vase Arrangement', slug: 'bud-vase-arrangement', img: 'bud-vase.jpg', price: 25, desc: 'We pick a tiny vase and fill it up nicely. A great add-on to any gift.' },
  // Holiday
  { cat: 'holiday', name: 'Holiday Centerpiece', slug: 'holiday-centerpiece', img: 'holiday-centerpiece.jpg', price: 75, desc: 'Winter greens with holiday flowers in a lowish vase for the table.' },
  { cat: 'holiday', name: 'Evergreen Centerpiece', slug: 'evergreen-centerpiece', img: 'evergreen-centerpiece.jpg', price: 75, desc: 'Long lasting evergreens, pine cones & festive shiny stuff. Each one made to order.' },
  { cat: 'holiday', name: 'Taper Candle Evergreen Centerpiece', slug: 'taper-candle-evergreen-centerpiece', img: 'taper-centerpiece.jpg', price: 50, desc: 'Tall tapers with seasonal greenery and flowers in a wood box. Festive!' },
  { cat: 'holiday', name: '7" Poinsettia', slug: '7-poinsettia', img: 'poinsettia.jpg', price: 50, desc: 'A festive red poinsettia with foil and a bow. Other colors need a few days notice.' },
  { cat: 'holiday', name: 'Decorated Norfolk Pine', slug: 'decorated-norfolk-pine', img: 'norfolk.jpg', price: 60, desc: 'A cute little tree that keeps you company long after the holidays.' },
  // Plants
  { cat: 'plants', name: 'Pachira Money Tree', slug: 'pachira-money-tree', img: 'money-tree.jpg', price: 70, desc: 'Said to bring good luck. Pet-safe, low-maintenance and forgiving.' },
  { cat: 'plants', name: 'Parlor Palm', slug: 'parlor-palm', img: 'parlor-palm.jpg', price: 60, desc: 'Slow growing, low maintenance and pet-safe. Sent out in a neutral ceramic planter.' },
  { cat: 'plants', name: 'Anthurium', slug: 'anthurium', img: 'anthurium.jpg', price: 80, desc: 'Blooming, easy-care tropical house plant. Colors will vary.' },
  { cat: 'plants', name: 'House Plant + Care Kit', slug: 'house-plant-with-plant-care-kit', img: 'plant-kit.jpg', price: 75, desc: 'An easy-care house plant in a ceramic pot, plus a Plant Care Essentials Kit by We the Wild.' },
  // Gifts
  { cat: 'gifts', name: 'Chocolates & Flowers', slug: 'chocolates-flowers', img: 'chocolates-flowers.jpg', price: 90, desc: 'Assorted chocolates by Robin’s Confections plus a designer’s choice arrangement.' },
  { cat: 'gifts', name: 'Truffles & Flowers', slug: 'truffles-flowers-1', img: 'truffles-flowers.jpg', price: 85, desc: 'Assorted truffles by Robin\u2019s Confections plus a designer\u2019s choice arrangement. A winning combination.' },
  { cat: 'gifts', name: 'Pine and Balsam Gift Set', slug: 'pine-and-balsam-gift-set', img: 'pine-balsam.jpg', price: 58, desc: 'Balsam citrus candle & room spray from St George Candle Co. balsam pine soap by Birch Brook Soaps and a balsam sachet.' },
  { cat: 'gifts', name: 'I Like Your Face', slug: 'i-like-your-face', img: 'i-like-your-face.jpg', price: 75, desc: 'A facial skincare kit for your favorite faces, all from Unfiltered Skincare in Bath, ME.' }
];

// Designer's choice ladder (their own hand-drawn cards)
const designersChoice = [
  { name: 'Designer’s Choice (In Vase)', slug: 'designer-s-choice-in-vase', img: 'designers-choice.jpg', prices: [50, 75, 100, 125, 150], note: 'We use what we have on hand and make something lovely.' },
  { name: 'Bouquet (Wrapped)', slug: 'bouquet-wrapped', img: 'bouquet.jpg', prices: [50, 75, 100], note: 'Wrapped and ready to hand over. Depends on what’s in the shop.' },
  { name: 'Pet Safe Designer’s Choice', slug: 'pet-safe-designer-s-choice-in-vase', img: 'pet-safe.jpg', prices: [75, 100, 150], note: 'Only stems considered non-toxic to dogs and cats.' }
];

const towns = ['Saco', 'Biddeford', 'Old Orchard Beach', 'Dayton', 'Buxton', 'Scarborough', 'Arundel', 'East Waterboro',
  'Lyman', 'Alfred', 'Hollis Center', 'Hollis', 'Kennebunk', 'Kennebunkport', 'Portland', 'Cape Elizabeth', 'South Portland'];

const deliverySpots = ['MaineHealth Maine Medical Center Biddeford', 'Southern Maine Health Care', 'University of New England', 'Thornton Academy',
  'Dobson Family Funeral & Cremation', 'Hope Memorial Chapel', 'Cote Funeral Home', 'Hobbs Funeral Home', 'Atlantic Heights Retirement',
  'Maine Veterans’ Homes', 'St. André Health Care', 'Evergreen Rehabilitation & Living Center'];

const weddingBasic = [
  { price: 175, items: '1 basic bridal bouquet, 1 boutonniere' },
  { price: 300, items: '1 basic bridal bouquet, 1 basic smaller bouquet, 2 boutonnieres' },
  { price: 750, items: '1 basic bridal bouquet, 1 basic smaller bouquet, 2 boutonnieres, 6 small centerpieces' },
  { price: 1000, items: '1 basic bridal bouquet, 1 smaller bouquet, 2 boutonnieres, 10 bud vase arrangements, 6 small centerpieces' },
  { price: 1500, items: '1 basic bridal bouquet, 3 smaller bouquets, 4 boutonnieres, 12 bud vase arrangements, 8 small centerpieces' }
];
const weddingFancy = [
  { price: 300, items: '1 large bridal bouquet, 1 boutonniere' },
  { price: 500, items: '1 large bridal bouquet, 1 medium bouquet, 2 boutonnieres' },
  { price: 1200, items: '1 large bridal bouquet, 1 medium bouquet, 2 boutonnieres, 10 bud vase arrangements, 6 small centerpieces' },
  { price: 3000, items: '1 large bridal bouquet, 4 medium bouquets, 5 boutonnieres, 16 bud vase arrangements, 10 medium centerpieces' },
  { price: 4000, items: '1 large bridal bouquet, 4 medium bouquets, 5 boutonnieres, 25 bud vase arrangements, 10 large centerpieces' }
];
const weddingAddOns = [
  ['Bouquets', 'Small $100 · Medium $175'], ['Boutonnieres', '$25'], ['Pocket squares', '$50'], ['Corsages', '$65'],
  ['Flower crowns', 'Basic $85 · Fancy $125'], ['Bud vase arrangements', '$25'],
  ['Centerpieces', 'Small $75 · Medium $150 · Large $225'], ['Sweetheart table', 'Small $150 · Large $250'],
  ['Arbor pieces', '$350 single corner or center · $550 corner & side']
];

// "Our Vendors" page, trimmed to name + town
const makers = `April Cornell|Burlington, VT;Art by Abbeth|Portland, ME;As Little Cooking as Possible|Cornwall, VT;August Ceramics|Whitinsville, MA;Betsy Beety Hammered Flower Art|Old Orchard Beach, ME;Birch Brook Soaps|Littleton, NH;Bradbury Home Collection|Biddeford, ME;Brienne Cosman Design|Kittery, ME;BoyPilot Goods|Dedham, ME;Brown Fox Printing|Kennebunk, ME;Camp Mustelid|Portland, ME;Campbell Iron & Metalworks|Hiram, ME;Cast & Carve|Fayette, ME;Catbird Studio|Saco, ME;Catmint Crafts|Windham, ME;Clouds & Chains|Portland, ME;Danforth Pewter|Middlebury, VT;DelilahIris Designs|Skowhegan, ME;Dogwood Design|Lyman, ME;Elisabetta Studio|Burlington, VT;Elise Marie DeSigns|Portland, ME;Fireball Bookbindery|Portland, ME;Fish-Eyed Co|Portland, ME;Fresh Pickins|Cape Elizabeth, ME;Fungus Farm|Manchester, NH;Gabrielle Jolie Art|Biddeford, ME;Goldie Jewelry|Portland, ME;Gray Day Studio|Freeport, ME;Hearth & Harrow|Rockport, ME;House of Bedazzled Golems|Portland, ME;ICK Sculpture|Windham, ME;Jessy Doyle Paintings|Biddeford, ME;John Huszonek|Saco, ME;Ladyfine Jewelry|Portland, ME;Liz Hardy Paintings|Saco, ME;Love Nene|Fairhaven, MA;Lynne Stewart Designs|Kennebunk, ME;Maine Floyd Co.|South Portland, ME;Marin Skincare|South Portland, ME;MARTINI Jewels|Biddeford, ME;Mattie Rose Art|Bethel, ME;Mel Andrel|Portland, ME;Molly O Cards|Bath, ME;Mom's Indoor Cat|Peterborough, NH;Monty's Batch No 1|Portland, ME;Munsell Made|Hartford, ME;October Wilde|Portland, ME;Old Bagzz|Kennebunkport, ME;One Moore|Pittston, ME;Planet Botanicals|Westbrook, ME;Ray Lund|Saco, ME;Reclaimed Wild Co|Windham, ME;Resolute Star|Portland, ME;Robin's Confections|Biddeford, ME;Sea Stones|Windham, NH;Shade Studio|Kittery, ME;Shenanigans|Lewiston, ME;Simply Tilton|Durham, ME;Singing Pastures|Newcastle, ME;St George Candle Company|St George, ME;Studio Choo11|Scarborough, ME;Sweet Thyme Design|Quechee, VT;Tealight Studios|Portland, ME;The Cellar Co|Kennebunk, ME;Timber Ceramics|Portland, ME;Unfiltered Skincare|Bath, ME;Vermont Dog Eats|Montpelier, VT;Wanton Wares|Cambridge, MA;We The Wild Plant Care|Houston, TX;Wild Seed Project|Yarmouth, ME;Wildside Candle Company|Durham, NH;Willow House Soaps and Candles|ME`
  .split(';').map(s => { const [name, town] = s.split('|'); return { name, town }; });

const settings = {
  banner: 'Holiday centerpieces available for delivery or pickup!',
  sameday_off: '0',
  sameday_note: '',
  hours_note: ''
};

module.exports = { products, designersChoice, towns, deliverySpots, weddingBasic, weddingFancy, weddingAddOns, makers, settings };
