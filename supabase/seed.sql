-- ============================================
-- SEED DATA FOR DEVELOPMENT
-- ============================================

-- Categories
INSERT INTO categories (name, slug, description, sort_order, is_active) VALUES
  ('New Arrivals', 'new', 'Latest fashion trends', 1, true),
  ('Men', 'men', 'Men''s clothing and accessories', 2, true),
  ('Women', 'women', 'Women''s clothing and accessories', 3, true),
  ('Kids', 'kids', 'Children''s clothing', 4, true),
  ('Accessories', 'accessories', 'Bags, jewelry, belts, and more', 5, true),
  ('Sale', 'sale', 'Discounted items', 6, true);

-- Subcategories
INSERT INTO categories (name, slug, description, parent_id, sort_order, is_active) VALUES
  ('T-Shirts', 'men-t-shirts', 'Men''s t-shirts', (SELECT id FROM categories WHERE slug = 'men'), 1, true),
  ('Shirts', 'men-shirts', 'Men''s shirts', (SELECT id FROM categories WHERE slug = 'men'), 2, true),
  ('Pants', 'men-pants', 'Men''s pants', (SELECT id FROM categories WHERE slug = 'men'), 3, true),
  ('Jackets', 'men-jackets', 'Men''s jackets', (SELECT id FROM categories WHERE slug = 'men'), 4, true),
  ('T-Shirts', 'women-t-shirts', 'Women''s t-shirts', (SELECT id FROM categories WHERE slug = 'women'), 1, true),
  ('Dresses', 'women-dresses', 'Women''s dresses', (SELECT id FROM categories WHERE slug = 'women'), 2, true),
  ('Tops', 'women-tops', 'Women''s tops', (SELECT id FROM categories WHERE slug = 'women'), 3, true),
  ('Bottoms', 'women-bottoms', 'Women''s bottoms', (SELECT id FROM categories WHERE slug = 'women'), 4, true),
  ('Outerwear', 'women-outerwear', 'Women''s outerwear', (SELECT id FROM categories WHERE slug = 'women'), 5, true),
  ('Boys', 'kids-boys', 'Boys clothing', (SELECT id FROM categories WHERE slug = 'kids'), 1, true),
  ('Girls', 'kids-girls', 'Girls clothing', (SELECT id FROM categories WHERE slug = 'kids'), 2, true),
  ('Bags', 'accessories-bags', 'Bags and purses', (SELECT id FROM categories WHERE slug = 'accessories'), 1, true),
  ('Jewelry', 'accessories-jewelry', 'Jewelry', (SELECT id FROM categories WHERE slug = 'accessories'), 2, true),
  ('Belts', 'accessories-belts', 'Belts', (SELECT id FROM categories WHERE slug = 'accessories'), 3, true);

-- Products
INSERT INTO products (name, slug, description, short_description, category_id, brand, sku, base_price, compare_at_price, is_active, is_featured, is_new_arrival, is_on_sale, sale_percentage, tags, meta_title, meta_description) VALUES
  -- Men's products
  ('Classic Cotton T-Shirt', 'classic-cotton-t-shirt', 'A versatile everyday essential made from 100% organic cotton. Features a relaxed fit and crew neckline.', '100% organic cotton, relaxed fit', (SELECT id FROM categories WHERE slug = 'men'), 'StyleHaven', 'MCT-001', 29.99, 39.99, true, true, true, true, 25, ARRAY['organic', 'basic', 'everyday'], 'Classic Cotton T-Shirt | StyleHaven', 'Shop the Classic Cotton T-Shirt - 100% organic cotton, relaxed fit.'),
  ('Slim Fit Oxford Shirt', 'slim-fit-oxford-shirt', 'Crisp oxford cloth shirt with a modern slim fit. Perfect for office or casual wear.', 'Oxford cloth, slim fit', (SELECT id FROM categories WHERE slug = 'men'), 'StyleHaven', 'MSO-002', 59.99, 79.99, true, true, false, true, 25, ARRAY['oxford', 'workwear', 'formal'], 'Slim Fit Oxford Shirt | StyleHaven', 'Crisp oxford cloth shirt with modern slim fit.'),
  ('Stretch Chino Pants', 'stretch-chino-pants', 'Comfortable stretch chinos with a tailored fit. Features hidden stretch waistband.', 'Stretch fabric, tailored fit', (SELECT id FROM categories WHERE slug = 'men'), 'StyleHaven', 'MSC-003', 69.99, 89.99, true, false, false, true, 22, ARRAY['chinos', 'stretch', 'casual'], 'Stretch Chino Pants | StyleHaven', 'Comfortable stretch chinos with tailored fit.'),
  ('Lightweight Bomber Jacket', 'lightweight-bomber-jacket', 'Modern bomber jacket in water-resistant nylon. Ribbed cuffs and hem.', 'Water-resistant nylon, ribbed details', (SELECT id FROM categories WHERE slug = 'men'), 'StyleHaven', 'MLB-004', 129.99, 169.99, true, true, true, true, 23, ARRAY['bomber', 'jacket', 'outerwear'], 'Lightweight Bomber Jacket | StyleHaven', 'Modern bomber jacket in water-resistant nylon.'),

  -- Women's products
  ('Floral Midi Dress', 'floral-midi-dress', 'Elegant midi dress with floral print. V-neck, fitted waist, flowy skirt.', 'Floral print, fitted waist', (SELECT id FROM categories WHERE slug = 'women'), 'StyleHaven', 'WFD-001', 89.99, 119.99, true, true, true, true, 25, ARRAY['floral', 'dress', 'midi'], 'Floral Midi Dress | StyleHaven', 'Elegant midi dress with floral print.'),
  ('Ribbed Knit Top', 'ribbed-knit-top', 'Soft ribbed knit top with a close fit. Crew neck, long sleeves.', 'Ribbed knit, close fit', (SELECT id FROM categories WHERE slug = 'women'), 'StyleHaven', 'WRK-002', 39.99, 49.99, true, true, true, false, 0, ARRAY['knit', 'top', 'basic'], 'Ribbed Knit Top | StyleHaven', 'Soft ribbed knit top with close fit.'),
  ('High-Waisted Skinny Jeans', 'high-waisted-skinny-jeans', 'Classic high-waisted skinny jeans with stretch. Five-pocket styling.', 'High-waisted, stretch denim', (SELECT id FROM categories WHERE slug = 'women'), 'StyleHaven', 'WHS-003', 79.99, 99.99, true, false, false, true, 20, ARRAY['jeans', 'denim', 'skinny'], 'High-Waisted Skinny Jeans | StyleHaven', 'Classic high-waisted skinny jeans with stretch.'),
  ('Wool Blend Coat', 'wool-blend-coat', 'Sophisticated wool blend coat with notched lapels. Single-breasted, knee-length.', 'Wool blend, knee-length', (SELECT id FROM categories WHERE slug = 'women'), 'StyleHaven', 'WWC-004', 199.99, 259.99, true, true, false, true, 23, ARRAY['coat', 'wool', 'outerwear'], 'Wool Blend Coat | StyleHaven', 'Sophisticated wool blend coat with notched lapels.'),

  -- Kids products
  ('Kids Graphic Tee', 'kids-graphic-tee', 'Fun graphic t-shirt for kids. 100% cotton, machine washable.', '100% cotton, fun graphics', (SELECT id FROM categories WHERE slug = 'kids'), 'StyleHaven Kids', 'KGT-001', 19.99, 24.99, true, true, true, true, 20, ARRAY['kids', 'graphic', 'cotton'], 'Kids Graphic Tee | StyleHaven', 'Fun graphic t-shirt for kids. 100% cotton.'),
  ('Kids Hoodie', 'kids-hoodie', 'Cozy fleece hoodie with kangaroo pocket. Perfect for play.', 'Fleece, kangaroo pocket', (SELECT id FROM categories WHERE slug = 'kids'), 'StyleHaven Kids', 'KHD-002', 34.99, 44.99, true, false, false, true, 22, ARRAY['kids', 'hoodie', 'fleece'], 'Kids Hoodie | StyleHaven', 'Cozy fleece hoodie with kangaroo pocket.'),

  -- Accessories
  ('Leather Crossbody Bag', 'leather-crossbody-bag', 'Genuine leather crossbody bag with adjustable strap. Multiple compartments.', 'Genuine leather, adjustable strap', (SELECT id FROM categories WHERE slug = 'accessories'), 'StyleHaven', 'ALC-001', 149.99, 189.99, true, true, false, true, 21, ARRAY['leather', 'bag', 'crossbody'], 'Leather Crossbody Bag | StyleHaven', 'Genuine leather crossbody bag with adjustable strap.'),
  ('Minimalist Gold Necklace', 'minimalist-gold-necklace', 'Delicate 18k gold plated necklace. Adjustable 16-18 inches.', '18k gold plated, adjustable', (SELECT id FROM categories WHERE slug = 'accessories'), 'StyleHaven', 'AMG-002', 49.99, 69.99, true, true, true, true, 28, ARRAY['gold', 'necklace', 'minimalist'], 'Minimalist Gold Necklace | StyleHaven', 'Delicate 18k gold plated necklace.');

-- Product Variants (Sizes and Colors)
-- Classic Cotton T-Shirt
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'White', '#FFFFFF', 'MCT-001-XS-WHT', 29.99, 50, 1 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'White', '#FFFFFF', 'MCT-001-S-WHT', 29.99, 100, 2 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'White', '#FFFFFF', 'MCT-001-M-WHT', 29.99, 150, 3 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'White', '#FFFFFF', 'MCT-001-L-WHT', 29.99, 120, 4 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XL', 'White', '#FFFFFF', 'MCT-001-XL-WHT', 29.99, 80, 5 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Black', '#000000', 'MCT-001-S-BLK', 29.99, 100, 6 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Black', '#000000', 'MCT-001-M-BLK', 29.99, 150, 7 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Black', '#000000', 'MCT-001-L-BLK', 29.99, 120, 8 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Navy', '#000080', 'MCT-001-S-NVY', 29.99, 80, 9 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Navy', '#000080', 'MCT-001-M-NVY', 29.99, 100, 10 FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Navy', '#000080', 'MCT-001-L-NVY', 29.99, 90, 11 FROM products WHERE slug = 'classic-cotton-t-shirt';

-- Slim Fit Oxford Shirt
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'White', '#FFFFFF', 'MSO-002-S-WHT', 59.99, 40, 1 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'White', '#FFFFFF', 'MSO-002-M-WHT', 59.99, 60, 2 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'White', '#FFFFFF', 'MSO-002-L-WHT', 59.99, 50, 3 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XL', 'White', '#FFFFFF', 'MSO-002-XL-WHT', 59.99, 30, 4 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Light Blue', '#ADD8E6', 'MSO-002-S-LBL', 59.99, 35, 5 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Light Blue', '#ADD8E6', 'MSO-002-M-LBL', 59.99, 55, 6 FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Light Blue', '#ADD8E6', 'MSO-002-L-LBL', 59.99, 45, 7 FROM products WHERE slug = 'slim-fit-oxford-shirt';

-- Stretch Chino Pants
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '30', 'Khaki', '#F0E68C', 'MSC-003-30-KHK', 69.99, 30, 1 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '32', 'Khaki', '#F0E68C', 'MSC-003-32-KHK', 69.99, 50, 2 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '34', 'Khaki', '#F0E68C', 'MSC-003-34-KHK', 69.99, 40, 3 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '36', 'Khaki', '#F0E68C', 'MSC-003-36-KHK', 69.99, 25, 4 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '30', 'Navy', '#000080', 'MSC-003-30-NVY', 69.99, 35, 5 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '32', 'Navy', '#000080', 'MSC-003-32-NVY', 69.99, 55, 6 FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '34', 'Navy', '#000080', 'MSC-003-34-NVY', 69.99, 45, 7 FROM products WHERE slug = 'stretch-chino-pants';

-- Lightweight Bomber Jacket
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Black', '#000000', 'MLB-004-S-BLK', 129.99, 20, 1 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Black', '#000000', 'MLB-004-M-BLK', 129.99, 35, 2 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Black', '#000000', 'MLB-004-L-BLK', 129.99, 30, 3 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XL', 'Black', '#000000', 'MLB-004-XL-BLK', 129.99, 15, 4 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Olive', '#808000', 'MLB-004-S-OLV', 129.99, 18, 5 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Olive', '#808000', 'MLB-004-M-OLV', 129.99, 30, 6 FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Olive', '#808000', 'MLB-004-L-OLV', 129.99, 25, 7 FROM products WHERE slug = 'lightweight-bomber-jacket';

-- Floral Midi Dress
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Floral Blue', '#4A90D9', 'WFD-001-XS-FBL', 89.99, 15, 1 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Floral Blue', '#4A90D9', 'WFD-001-S-FBL', 89.99, 25, 2 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Floral Blue', '#4A90D9', 'WFD-001-M-FBL', 89.99, 30, 3 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Floral Blue', '#4A90D9', 'WFD-001-L-FBL', 89.99, 20, 4 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Floral Pink', '#FFB6C1', 'WFD-001-XS-FPK', 89.99, 15, 5 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Floral Pink', '#FFB6C1', 'WFD-001-S-FPK', 89.99, 25, 6 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Floral Pink', '#FFB6C1', 'WFD-001-M-FPK', 89.99, 30, 7 FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Floral Pink', '#FFB6C1', 'WFD-001-L-FPK', 89.99, 20, 8 FROM products WHERE slug = 'floral-midi-dress';

-- Ribbed Knit Top
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Cream', '#FFFDD0', 'WRK-002-XS-CRM', 39.99, 40, 1 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Cream', '#FFFDD0', 'WRK-002-S-CRM', 39.99, 60, 2 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Cream', '#FFFDD0', 'WRK-002-M-CRM', 39.99, 50, 3 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Cream', '#FFFDD0', 'WRK-002-L-CRM', 39.99, 30, 4 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Black', '#000000', 'WRK-002-XS-BLK', 39.99, 35, 5 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Black', '#000000', 'WRK-002-S-BLK', 39.99, 55, 6 FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Black', '#000000', 'WRK-002-M-BLK', 39.99, 45, 7 FROM products WHERE slug = 'ribbed-knit-top';

-- High-Waisted Skinny Jeans
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '24', 'Dark Blue', '#00008B', 'WHS-003-24-DBL', 79.99, 20, 1 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '25', 'Dark Blue', '#00008B', 'WHS-003-25-DBL', 79.99, 30, 2 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '26', 'Dark Blue', '#00008B', 'WHS-003-26-DBL', 79.99, 35, 3 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '27', 'Dark Blue', '#00008B', 'WHS-003-27-DBL', 79.99, 30, 4 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '28', 'Dark Blue', '#00008B', 'WHS-003-28-DBL', 79.99, 25, 5 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '29', 'Dark Blue', '#00008B', 'WHS-003-29-DBL', 79.99, 15, 6 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '30', 'Dark Blue', '#00008B', 'WHS-003-30-DBL', 79.99, 10, 7 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '24', 'Black', '#000000', 'WHS-003-24-BLK', 79.99, 25, 8 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '25', 'Black', '#000000', 'WHS-003-25-BLK', 79.99, 35, 9 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '26', 'Black', '#000000', 'WHS-003-26-BLK', 79.99, 40, 10 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '27', 'Black', '#000000', 'WHS-003-27-BLK', 79.99, 35, 11 FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '28', 'Black', '#000000', 'WHS-003-28-BLK', 79.99, 30, 12 FROM products WHERE slug = 'high-waisted-skinny-jeans';

-- Wool Blend Coat
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Camel', '#C19A6B', 'WWC-004-XS-CML', 199.99, 10, 1 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Camel', '#C19A6B', 'WWC-004-S-CML', 199.99, 15, 2 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Camel', '#C19A6B', 'WWC-004-M-CML', 199.99, 15, 3 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Camel', '#C19A6B', 'WWC-004-L-CML', 199.99, 10, 4 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'XS', 'Charcoal', '#36454F', 'WWC-004-XS-CHR', 199.99, 10, 5 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'S', 'Charcoal', '#36454F', 'WWC-004-S-CHR', 199.99, 15, 6 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'M', 'Charcoal', '#36454F', 'WWC-004-M-CHR', 199.99, 15, 7 FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'L', 'Charcoal', '#36454F', 'WWC-004-L-CHR', 199.99, 10, 8 FROM products WHERE slug = 'wool-blend-coat';

-- Kids Graphic Tee
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '4-5Y', 'White', '#FFFFFF', 'KGT-001-45-WHT', 19.99, 30, 1 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '6-7Y', 'White', '#FFFFFF', 'KGT-001-67-WHT', 19.99, 40, 2 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '8-9Y', 'White', '#FFFFFF', 'KGT-001-89-WHT', 19.99, 35, 3 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '10-11Y', 'White', '#FFFFFF', 'KGT-001-1011-WHT', 19.99, 25, 4 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '4-5Y', 'Blue', '#0000FF', 'KGT-001-45-BLU', 19.99, 25, 5 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '6-7Y', 'Blue', '#0000FF', 'KGT-001-67-BLU', 19.99, 35, 6 FROM products WHERE slug = 'kids-graphic-tee';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '8-9Y', 'Blue', '#0000FF', 'KGT-001-89-BLU', 19.99, 30, 7 FROM products WHERE slug = 'kids-graphic-tee';

-- Kids Hoodie
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '4-5Y', 'Grey', '#808080', 'KHD-002-45-GRY', 34.99, 20, 1 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '6-7Y', 'Grey', '#808080', 'KHD-002-67-GRY', 34.99, 30, 2 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '8-9Y', 'Grey', '#808080', 'KHD-002-89-GRY', 34.99, 25, 3 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '10-11Y', 'Grey', '#808080', 'KHD-002-1011-GRY', 34.99, 15, 4 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '4-5Y', 'Navy', '#000080', 'KHD-002-45-NVY', 34.99, 18, 5 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '6-7Y', 'Navy', '#000080', 'KHD-002-67-NVY', 34.99, 28, 6 FROM products WHERE slug = 'kids-hoodie';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, '8-9Y', 'Navy', '#000080', 'KHD-002-89-NVY', 34.99, 22, 7 FROM products WHERE slug = 'kids-hoodie';

-- Leather Crossbody Bag (no size variants, just color)
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Tan', '#D2B48C', 'ALC-001-OS-TAN', 149.99, 15, 1 FROM products WHERE slug = 'leather-crossbody-bag';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Black', '#000000', 'ALC-001-OS-BLK', 149.99, 20, 2 FROM products WHERE slug = 'leather-crossbody-bag';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Brown', '#8B4513', 'ALC-001-OS-BRN', 149.99, 12, 3 FROM products WHERE slug = 'leather-crossbody-bag';

-- Minimalist Gold Necklace
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Gold', '#FFD700', 'AMG-002-OS-GLD', 49.99, 50, 1 FROM products WHERE slug = 'minimalist-gold-necklace';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Rose Gold', '#B76E79', 'AMG-002-OS-RGD', 49.99, 35, 2 FROM products WHERE slug = 'minimalist-gold-necklace';
INSERT INTO product_variants (product_id, size, color, color_hex, sku, price, stock, sort_order)
SELECT id, 'One Size', 'Silver', '#C0C0C0', 'AMG-002-OS-SLV', 49.99, 40, 3 FROM products WHERE slug = 'minimalist-gold-necklace';

-- Product Images (using placeholder images)
-- For each product, add 3-4 images
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', 'Classic Cotton T-Shirt front view', 1, true FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800', 'Classic Cotton T-Shirt back view', 2, false FROM products WHERE slug = 'classic-cotton-t-shirt';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800', 'Classic Cotton T-Shirt detail', 3, false FROM products WHERE slug = 'classic-cotton-t-shirt';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=800', 'Slim Fit Oxford Shirt front', 1, true FROM products WHERE slug = 'slim-fit-oxford-shirt';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800', 'Slim Fit Oxford Shirt detail', 2, false FROM products WHERE slug = 'slim-fit-oxford-shirt';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800', 'Stretch Chino Pants front', 1, true FROM products WHERE slug = 'stretch-chino-pants';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=800', 'Stretch Chino Pants back', 2, false FROM products WHERE slug = 'stretch-chino-pants';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', 'Lightweight Bomber Jacket front', 1, true FROM products WHERE slug = 'lightweight-bomber-jacket';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800', 'Lightweight Bomber Jacket back', 2, false FROM products WHERE slug = 'lightweight-bomber-jacket';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', 'Floral Midi Dress front', 1, true FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=800', 'Floral Midi Dress back', 2, false FROM products WHERE slug = 'floral-midi-dress';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800', 'Floral Midi Dress detail', 3, false FROM products WHERE slug = 'floral-midi-dress';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800', 'Ribbed Knit Top front', 1, true FROM products WHERE slug = 'ribbed-knit-top';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=800', 'Ribbed Knit Top detail', 2, false FROM products WHERE slug = 'ribbed-knit-top';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800', 'High-Waisted Skinny Jeans front', 1, true FROM products WHERE slug = 'high-waisted-skinny-jeans';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1582552938357-32b906df40cb?w=800', 'High-Waisted Skinny Jeans back', 2, false FROM products WHERE slug = 'high-waisted-skinny-jeans';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800', 'Wool Blend Coat front', 1, true FROM products WHERE slug = 'wool-blend-coat';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=800', 'Wool Blend Coat detail', 2, false FROM products WHERE slug = 'wool-blend-coat';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800', 'Kids Graphic Tee', 1, true FROM products WHERE slug = 'kids-graphic-tee';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1578587018452-892b5d960e2c?w=800', 'Kids Hoodie', 1, true FROM products WHERE slug = 'kids-hoodie';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=800', 'Leather Crossbody Bag', 1, true FROM products WHERE slug = 'leather-crossbody-bag';
INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1584030373876-5f7c6c7b5b2e?w=800', 'Leather Crossbody Bag interior', 2, false FROM products WHERE slug = 'leather-crossbody-bag';

INSERT INTO product_images (product_id, url, alt_text, sort_order, is_primary)
SELECT id, 'https://images.unsplash.com/photo-1599643478518-a080f7a8d396?w=800', 'Minimalist Gold Necklace', 1, true FROM products WHERE slug = 'minimalist-gold-necklace';

-- Coupons
INSERT INTO coupons (code, name, description, type, value, min_order_amount, max_discount_amount, usage_limit, user_usage_limit, starts_at, expires_at, is_active, applies_to) VALUES
  ('WELCOME10', 'Welcome 10%', '10% off your first order', 'percentage', 10, 50, 50, 1000, 1, NOW(), NOW() + INTERVAL '1 year', true, 'first_order'),
  ('SAVE20', 'Save 20%', '20% off orders over $100', 'percentage', 20, 100, 100, 500, 1, NOW(), NOW() + INTERVAL '6 months', true, 'all'),
  ('FREESHIP', 'Free Shipping', 'Free shipping on any order', 'free_shipping', 0, 0, 0, 1000, 1, NOW(), NOW() + INTERVAL '3 months', true, 'all'),
  ('VIP15', 'VIP 15%', 'Exclusive 15% off for subscribers', 'percentage', 15, 75, 75, 200, 1, NOW(), NOW() + INTERVAL '1 year', true, 'all');

-- ============================================
-- END OF SEED DATA
-- ============================================