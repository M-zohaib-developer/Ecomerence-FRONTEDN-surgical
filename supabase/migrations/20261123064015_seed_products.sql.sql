/*
# Seed Pingint3 product catalog

1. Changes
- Inserts 12 wooden products across Furniture, Seating, Storage, Outdoor, Kitchen, Decor
  categories with prices, descriptions, specs, badges, ratings, featured flags and two
  Pexels photos each (primary + hover image).
- Idempotent: keyed on unique slug via ON CONFLICT DO UPDATE.
2. Security
- No policy changes; products remain public read-only via the API.
*/

INSERT INTO products
  (slug, name, category, collection, price, compare_at_price, short_description, description,
   material, dimensions, finish, care, images, badge, rating, review_count, featured, stock, sort_order)
VALUES
('oslo-dining-table', 'Oslo Dining Table', 'Furniture', 'Nordlys Collection', 1290, 1490,
 'A generous solid-oak table with softly rounded edges and a hand-rubbed natural oil finish.',
 'The Oslo Dining Table is the quiet centrepiece of the home. Crafted from sustainably harvested European oak, its top is cut from a single wide stave and finished by hand with natural hardwax oil that lets the grain speak. The tapered legs are joined without visible hardware, a signature of our workshop.',
 'Solid European oak', 'L220 x W95 x H75 cm', 'Natural hardwax oil', 'Wipe with a damp cloth; re-oil once a year.',
 '["https://images.pexels.com/photos/3773579/pexels-photo-3773579.png?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/7180275/pexels-photo-7180275.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'Bestseller', 4.9, 214, true, 8, 1),

('fjord-sideboard', 'Fjord Sideboard', 'Furniture', 'Nordlys Collection', 890, NULL,
 'Sliding oak-front doors reveal calm, considered storage in a low, architectural silhouette.',
 'Fjord balances mass and lightness: a solid ash carcass carries three reeded oak doors that glide on a concealed track. Inside, adjustable shelving and soft-cotton-lined drawers keep everyday life beautifully out of sight.',
 'Solid ash with oak fronts', 'W180 x D45 x H72 cm', 'White oil', 'Dust with a dry cotton cloth.',
 '["https://images.pexels.com/photos/12277129/pexels-photo-12277129.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/12277013/pexels-photo-12277013.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'New', 4.8, 46, true, 10, 2),

('alta-coffee-table', 'Alta Coffee Table', 'Furniture', 'Nordlys Collection', 540, NULL,
 'A low, sculptural table turned from a single block of walnut-toned oak.',
 'Alta began as a sketch of a river stone. Our turners shape each table from one blank of kiln-dried oak, then sand it through seven grits until it feels like sea glass. No two pieces share the same figure.',
 'Solid oak, single-block turning', 'D90 x H34 cm', 'Smoked natural oil', 'Coasters recommended; avoid direct heat.',
 '["https://images.pexels.com/photos/10108747/pexels-photo-10108747.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/4993950/pexels-photo-4993950.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 NULL, 4.9, 128, true, 14, 3),

('nord-storage-cabinet', 'Nord Storage Cabinet', 'Storage', 'Hearth Collection', 760, 890,
 'Tall, quiet storage with hand-fitted doors and brass detailing in aged copper.',
 'Nord is our study in proportion. Full-height doors are fitted by hand into a pine carcass, each hinge aligned to the millimetre. Aged-copper pulls develop a richer patina with every year of use.',
 'Pine carcass, oak doors', 'W90 x D42 x H180 cm', 'Soap finish', 'Clean with mild soapy water; treat annually.',
 '["https://images.pexels.com/photos/11643074/pexels-photo-11643074.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/8589124/pexels-photo-8589124.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'Limited', 4.7, 61, false, 5, 4),

('bjork-dining-chair', 'Bjork Dining Chair', 'Seating', 'Nordlys Collection', 290, NULL,
 'A steam-bent birch chair that weighs almost nothing and lasts for decades.',
 'Each Bjork chair is steam-bent in one piece, a technique our chairmaker perfected over twelve years. The woven paper-cord seat molds to its owner and grows more beautiful with use.',
 'Steam-bent birch, paper cord', 'W46 x D50 x H78 cm', 'Clear lacquer', 'Wipe clean; cord seat tightens naturally over time.',
 '["https://images.pexels.com/photos/11591259/pexels-photo-11591259.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/5411382/pexels-photo-5411382.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'Bestseller', 5.0, 302, false, 24, 5),

('lyng-lounge-armchair', 'Lyng Lounge Armchair', 'Seating', 'Hearth Collection', 690, NULL,
 'Deep, enveloping comfort on a frame of solid oak and natural linen.',
 'Lyng is built for long evenings. A solid oak frame carries deep foam-and-feather cushions upholstered in stonewashed Belgian linen. The reclined angle was tuned over nine prototypes.',
 'Oak frame, Belgian linen', 'W78 x D85 x H76 cm', 'Natural oil / 01 Flax linen', 'Vacuum gently; professional cleaning only.',
 '["https://images.pexels.com/photos/7670336/pexels-photo-7670336.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/8251251/pexels-photo-8251251.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'New', 4.8, 74, true, 9, 6),

('luna-bedside-table', 'Luna Bedside Table', 'Furniture', 'Hearth Collection', 320, NULL,
 'A compact nightstand with a soft-close drawer and a shelf for well-loved books.',
 'Luna keeps the bedside calm: one full-extension drawer in solid oak, one open shelf, and a recessed pull that disappears into the edge. Cable routing keeps charging cords out of sight.',
 'Solid oak', 'W45 x D38 x H55 cm', 'White oil', 'Wipe with a dry cloth.',
 '["https://images.pexels.com/photos/12277213/pexels-photo-12277213.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/12277130/pexels-photo-12277130.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 NULL, 4.9, 93, false, 18, 7),

('eik-bookshelf', 'Eik Open Bookshelf', 'Storage', 'Nordlys Collection', 640, NULL,
 'An airy shelving system in solid oak with adjustable, tool-free shelves.',
 'Eik holds a library without overwhelming a room. Five adjustable shelves sit on a slotted frame of solid oak; everything tightens by hand, no tools required.',
 'Solid oak', 'W85 x D32 x H190 cm', 'Natural oil', 'Dust regularly; avoid direct sunlight.',
 '["https://images.pexels.com/photos/2766975/pexels-photo-2766975.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/6580377/pexels-photo-6580377.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 NULL, 4.7, 58, false, 7, 8),

('haven-outdoor-set', 'Haven Outdoor Lounge Set', 'Outdoor', 'Terra Collection', 1480, 1690,
 'Weather-ready acacia seating that weathers gracefully season after season.',
 'Haven is made for slow mornings outside. Acacia frames are finished with penetrating exterior oil; cushions in quick-dry foam wear removable, washable covers. Leave it out — it only grows more character.',
 'Acacia wood, outdoor linen', 'L160 x W70 x H80 cm', 'Exterior penetrating oil', 'Re-oil each spring; store cushions dry.',
 '["https://images.pexels.com/photos/10165388/pexels-photo-10165388.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/27204128/pexels-photo-27204128.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'Limited', 4.8, 39, false, 4, 9),

('skog-wall-shelf', 'Skog Wall Shelf Trio', 'Decor', 'Terra Collection', 180, NULL,
 'Three floating oak shelves in graduated depths, mounted on hidden steel rails.',
 'Skog turns a bare wall into a still life. The trio mounts on concealed steel rails so each shelf appears to float; depths graduate to give small objects room to breathe.',
 'Solid oak, steel rail', 'W60 x D14/10/7 cm', 'Hardwax oil', 'Hold up to 8 kg per shelf when wall-anchored.',
 '["https://images.pexels.com/photos/6580227/pexels-photo-6580227.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/11098241/pexels-photo-11098241.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 NULL, 4.6, 112, false, 30, 10),

('terra-serving-board', 'Terra Serving Board', 'Kitchen', 'Terra Collection', 85, 105,
 'An end-grain walnut and oak board, food-safe finished and made to be used daily.',
 'Terra is cut from offcuts of our furniture workshop — end-grain walnut bonded to oak, then finished with food-safe mineral oil and beeswax. Kind to knives, gentle on the counter, handsome on the table.',
 'End-grain walnut & oak', 'L40 x W25 x H3 cm', 'Food-safe oil & beeswax', 'Hand wash; re-oil monthly.',
 '["https://images.pexels.com/photos/7195739/pexels-photo-7195739.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/6827327/pexels-photo-6827327.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'Bestseller', 4.9, 421, false, 40, 11),

('mynd-oak-vase', 'Mynd Oak Vase', 'Decor', 'Terra Collection', 120, NULL,
 'A hand-turned oak vase with a hand-blown glass insert, for stems or on its own.',
 'Mynd pairs the warmth of turned oak with a removable hand-blown glass liner, so fresh flowers and fine joinery never meet water. Turned in small batches on our 1962 lathe.',
 'Turned oak, glass insert', 'H24 x D12 cm', 'Natural wax', 'Wipe dry; glass liner is dishwasher safe.',
 '["https://images.pexels.com/photos/8574020/pexels-photo-8574020.jpeg?auto=compress&cs=tinysrgb&w=1200","https://images.pexels.com/photos/2962140/pexels-photo-2962140.jpeg?auto=compress&cs=tinysrgb&w=1200"]',
 'New', 4.8, 67, false, 22, 12)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  collection = EXCLUDED.collection,
  price = EXCLUDED.price,
  compare_at_price = EXCLUDED.compare_at_price,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  material = EXCLUDED.material,
  dimensions = EXCLUDED.dimensions,
  finish = EXCLUDED.finish,
  care = EXCLUDED.care,
  images = EXCLUDED.images,
  badge = EXCLUDED.badge,
  rating = EXCLUDED.rating,
  review_count = EXCLUDED.review_count,
  featured = EXCLUDED.featured,
  stock = EXCLUDED.stock,
  sort_order = EXCLUDED.sort_order;
