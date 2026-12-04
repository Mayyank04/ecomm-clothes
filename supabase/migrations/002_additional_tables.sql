-- ============================================
-- NEWSLETTER SUBSCRIBERS
-- ============================================
CREATE TABLE newsletter_subscribers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'website',
  confirmed BOOLEAN DEFAULT FALSE,
  confirmed_at TIMESTAMPTZ,
  unsubscribed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert newsletter subscription" ON newsletter_subscribers
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Only admins can view newsletter subscribers" ON newsletter_subscribers
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND email LIKE '%@admin.%'
    )
  );

-- ============================================
-- PRODUCT TAGS (for better filtering)
-- ============================================
CREATE TABLE product_tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE product_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Product tags are viewable by everyone" ON product_tags
  FOR SELECT USING (TRUE);

-- Add tags relation to products
ALTER TABLE products ADD COLUMN tag_ids UUID[] DEFAULT '{}';

-- ============================================
-- ORDER STATUS HISTORY
-- ============================================
CREATE TABLE order_status_history (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id UUID REFERENCES orders(id) ON DELETE CASCADE NOT NULL,
  status TEXT NOT NULL,
  note TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own order history" ON order_status_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_status_history.order_id
      AND orders.user_id = auth.uid()
    )
  );

-- ============================================
-- PRODUCT REVIEW HELPFUL VOTES
-- ============================================
CREATE TABLE review_helpful_votes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  review_id UUID REFERENCES reviews(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(review_id, user_id)
);

ALTER TABLE review_helpful_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view helpful votes" ON review_helpful_votes
  FOR SELECT USING (TRUE);

CREATE POLICY "Users can insert own helpful vote" ON review_helpful_votes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own helpful vote" ON review_helpful_votes
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- INVENTORY MOVEMENTS (for tracking stock changes)
-- ============================================
CREATE TABLE inventory_movements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  variant_id UUID REFERENCES product_variants(id) ON DELETE CASCADE NOT NULL,
  type TEXT CHECK (type IN ('in', 'out', 'adjustment', 'return')) NOT NULL,
  quantity INTEGER NOT NULL,
  reference_type TEXT CHECK (reference_type IN ('order', 'return', 'adjustment', 'received', 'damaged')) NOT NULL,
  reference_id UUID,
  note TEXT,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Only admins can view inventory movements" ON inventory_movements
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND email LIKE '%@admin.%'
    )
  );

-- ============================================
-- GIFT CARDS
-- ============================================
CREATE TABLE gift_cards (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  initial_balance DECIMAL(10, 2) NOT NULL,
  current_balance DECIMAL(10, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  status TEXT CHECK (status IN ('active', 'expired', 'disabled')) DEFAULT 'active',
  purchaser_email TEXT,
  recipient_email TEXT,
  recipient_name TEXT,
  message TEXT,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE gift_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own gift cards" ON gift_cards
  FOR SELECT USING (
    purchaser_email = (SELECT email FROM auth.users WHERE id = auth.uid())
    OR recipient_email = (SELECT email FROM auth.users WHERE id = auth.uid())
  );

-- ============================================
-- SETTINGS (site-wide settings)
-- ============================================
CREATE TABLE site_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  key TEXT NOT NULL UNIQUE,
  value JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Settings are viewable by everyone" ON site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Only admins can modify settings" ON site_settings
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE id = auth.uid() AND email LIKE '%@admin.%'
    )
  );

-- ============================================
-- INSERT DEFAULT SETTINGS
-- ============================================
INSERT INTO site_settings (key, value, description) VALUES
  ('free_shipping_threshold', '100', 'Minimum order amount for free shipping'),
  ('standard_shipping_cost', '9.99', 'Standard shipping cost'),
  ('express_shipping_cost', '19.99', 'Express shipping cost'),
  ('return_window_days', '30', 'Number of days for returns'),
  ('currency', 'USD', 'Default currency'),
  ('tax_rate', '0', 'Default tax rate percentage'),
  ('maintenance_mode', 'false', 'Enable maintenance mode'),
  ('allow_guest_checkout', 'true', 'Allow guest checkout');

-- ============================================
-- TRIGGER FOR UPDATED_AT ON NEW TABLES
-- ============================================
CREATE TRIGGER update_newsletter_subscribers_updated_at BEFORE UPDATE ON newsletter_subscribers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_gift_cards_updated_at BEFORE UPDATE ON gift_cards
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_site_settings_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();