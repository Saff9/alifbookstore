-- Alif Bookstore — Supabase PostgreSQL Schema, RLS Policies & Atomic RPCs
-- Run this in the Supabase SQL Editor once when provisioning your project.

-- 1. Books Table
CREATE TABLE IF NOT EXISTS public.books (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  arabic_title TEXT DEFAULT '',
  author TEXT NOT NULL,
  translator TEXT DEFAULT '',
  publisher TEXT DEFAULT '',
  category TEXT NOT NULL,
  price NUMERIC NOT NULL CHECK (price > 0),
  original_price NUMERIC NOT NULL,
  mrp NUMERIC NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  rating NUMERIC NOT NULL DEFAULT 4.8,
  review_count INTEGER NOT NULL DEFAULT 0,
  language TEXT NOT NULL DEFAULT 'English',
  pages INTEGER NOT NULL DEFAULT 0,
  binding TEXT NOT NULL DEFAULT 'Hardcover',
  isbn TEXT DEFAULT '',
  sku TEXT DEFAULT '',
  dimensions TEXT DEFAULT '',
  edition TEXT DEFAULT '',
  stock_quantity INTEGER NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  reserved_quantity INTEGER NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
  available_stock INTEGER GENERATED ALWAYS AS (stock_quantity - reserved_quantity) STORED,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  bestseller BOOLEAN NOT NULL DEFAULT FALSE,
  new_arrival BOOLEAN NOT NULL DEFAULT TRUE,
  deal_of_the_day BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  cover_image TEXT NOT NULL,
  gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
  description TEXT DEFAULT '',
  highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_books_active_category ON public.books (active, category);
CREATE INDEX IF NOT EXISTS idx_books_active_featured ON public.books (active, featured DESC, created_at DESC);

-- 2. Categories Table
CREATE TABLE IF NOT EXISTS public.categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  subtitle TEXT DEFAULT '',
  description TEXT DEFAULT '',
  image TEXT DEFAULT '',
  icon TEXT DEFAULT 'BookOpen',
  active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 10,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Store Settings Table
CREATE TABLE IF NOT EXISTS public.settings (
  id TEXT PRIMARY KEY,
  business_name TEXT NOT NULL,
  tagline TEXT DEFAULT '',
  whatsapp_number TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  contact_phone TEXT NOT NULL,
  address TEXT NOT NULL,
  upi_id TEXT NOT NULL,
  upi_payee_name TEXT NOT NULL,
  upi_qr_image_url TEXT DEFAULT '',
  shipping_fee NUMERIC NOT NULL DEFAULT 49,
  free_shipping_threshold NUMERIC NOT NULL DEFAULT 500,
  low_stock_threshold INTEGER NOT NULL DEFAULT 5,
  shipping_policy TEXT DEFAULT '',
  return_policy TEXT DEFAULT '',
  payment_instructions TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_by TEXT DEFAULT ''
);

-- 4. Admins Table
CREATE TABLE IF NOT EXISTS public.admins (
  uid UUID PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('owner', 'admin')),
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Orders Table
CREATE TABLE IF NOT EXISTS public.orders (
  id TEXT PRIMARY KEY,
  order_number TEXT NOT NULL UNIQUE,
  client_request_id TEXT UNIQUE,
  access_token TEXT NOT NULL,
  customer JSONB NOT NULL,
  items JSONB NOT NULL,
  mrp_total NUMERIC NOT NULL,
  subtotal NUMERIC NOT NULL,
  mrp_savings NUMERIC NOT NULL,
  coupon_code TEXT,
  coupon_discount NUMERIC NOT NULL DEFAULT 0,
  shipping_fee NUMERIC NOT NULL DEFAULT 0,
  grand_total NUMERIC NOT NULL,
  payment_method TEXT NOT NULL DEFAULT 'UPI',
  payment_status TEXT NOT NULL DEFAULT 'Pending' CHECK (payment_status IN ('Pending', 'Verified', 'Rejected', 'Refunded')),
  order_status TEXT NOT NULL DEFAULT 'Pending Payment' CHECK (order_status IN ('Pending Payment', 'Payment Verified', 'Processing', 'Tracking Number Assigned', 'Dispatched', 'Delivered', 'Cancelled')),
  reservation_expires_at TIMESTAMPTZ,
  tracking_number TEXT,
  tracking_assigned_at TIMESTAMPTZ,
  dispatched_at TIMESTAMPTZ,
  delivered_at TIMESTAMPTZ,
  verified_at TIMESTAMPTZ,
  verified_by TEXT,
  rejected_at TIMESTAMPTZ,
  rejected_reason TEXT,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (order_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_payment ON public.orders (payment_status, created_at DESC);

-- 6. India Post Tracking Numbers Table
CREATE TABLE IF NOT EXISTS public.tracking_numbers (
  id TEXT PRIMARY KEY,
  tracking_number TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'Available' CHECK (status IN ('Available', 'Assigned', 'Dispatched', 'Voided')),
  assigned_order_id TEXT,
  assigned_order_number TEXT,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  uploaded_by TEXT NOT NULL,
  assigned_at TIMESTAMPTZ,
  assigned_by TEXT,
  dispatched_at TIMESTAMPTZ,
  dispatched_by TEXT,
  voided_at TIMESTAMPTZ,
  voided_by TEXT,
  void_reason TEXT
);

CREATE INDEX IF NOT EXISTS idx_tracking_status ON public.tracking_numbers (status, uploaded_at DESC);

-- 7. Inventory Logs Table
CREATE TABLE IF NOT EXISTS public.inventory_logs (
  id TEXT PRIMARY KEY,
  book_id TEXT NOT NULL,
  book_title TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('new_stock', 'stock_adjustment', 'reservation', 'payment_confirmation', 'order_cancellation', 'damaged_removed')),
  quantity_delta INTEGER NOT NULL DEFAULT 0,
  reserved_delta INTEGER NOT NULL DEFAULT 0,
  stock_before INTEGER NOT NULL,
  stock_after INTEGER NOT NULL,
  reserved_before INTEGER NOT NULL,
  reserved_after INTEGER NOT NULL,
  order_id TEXT,
  order_number TEXT,
  note TEXT DEFAULT '',
  performed_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inventory_logs_book ON public.inventory_logs (book_id, created_at DESC);

-- 8. Admin Activity Logs Table
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id TEXT PRIMARY KEY,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  summary TEXT NOT NULL,
  performed_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS)
-- ==========================================
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tracking_numbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inventory_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

-- Public read only on active books, active categories, and store settings
DROP POLICY IF EXISTS "Public read active books" ON public.books;
CREATE POLICY "Public read active books" ON public.books FOR SELECT USING (active = TRUE);

DROP POLICY IF EXISTS "Public read active categories" ON public.categories;
CREATE POLICY "Public read active categories" ON public.categories FOR SELECT USING (active = TRUE);

DROP POLICY IF EXISTS "Public read store settings" ON public.settings;
CREATE POLICY "Public read store settings" ON public.settings FOR SELECT USING (id = 'store');

-- Sensitive tables have NO public policies (all mutations & reads happen via service_role on Next.js server).

-- ==========================================
-- ATOMIC TRANSACTIONAL RPCs
-- ==========================================

-- Atomic Order Creation with Stock Reservation & Idempotency
CREATE OR REPLACE FUNCTION public.create_order_atomic(
  p_order_id TEXT,
  p_order_number TEXT,
  p_client_request_id TEXT,
  p_access_token TEXT,
  p_customer JSONB,
  p_items JSONB, -- [{ "bookId": "...", "qty": 1 }]
  p_coupon_code TEXT,
  p_shipping_fee_default NUMERIC,
  p_free_shipping_threshold NUMERIC
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_existing public.orders%ROWTYPE;
  v_item JSONB;
  v_book public.books%ROWTYPE;
  v_qty INTEGER;
  v_available INTEGER;
  v_snapshots JSONB := '[]'::jsonb;
  v_mrp_total NUMERIC := 0;
  v_subtotal NUMERIC := 0;
  v_mrp_savings NUMERIC := 0;
  v_coupon_discount NUMERIC := 0;
  v_applied_coupon TEXT := NULL;
  v_free_ship_coupon BOOLEAN := FALSE;
  v_discounted NUMERIC := 0;
  v_shipping_fee NUMERIC := 0;
  v_grand_total NUMERIC := 0;
  v_now TIMESTAMPTZ := NOW();
  v_expires TIMESTAMPTZ := NOW() + INTERVAL '24 hours';
  v_order public.orders%ROWTYPE;
  v_log_id TEXT;
BEGIN
  -- 1. Idempotency check
  IF p_client_request_id IS NOT NULL AND p_client_request_id <> '' THEN
    SELECT * INTO v_existing FROM public.orders WHERE client_request_id = p_client_request_id LIMIT 1;
    IF FOUND THEN
      RETURN jsonb_build_object('duplicate', TRUE, 'order', to_jsonb(v_existing));
    END IF;
  END IF;

  -- 2. Lock books in deterministic order & validate stock
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items) ORDER BY value->>'bookId'
  LOOP
    v_qty := (v_item->>'qty')::INTEGER;
    SELECT * INTO v_book FROM public.books WHERE id = (v_item->>'bookId') FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'BOOK_NOT_FOUND:%', (v_item->>'bookId');
    END IF;
    IF NOT v_book.active THEN
      RAISE EXCEPTION 'BOOK_INACTIVE:%', v_book.title;
    END IF;
    v_available := v_book.stock_quantity - v_book.reserved_quantity;
    IF v_available < v_qty THEN
      RAISE EXCEPTION 'INSUFFICIENT_STOCK:%:%', v_book.title, GREATEST(0, v_available);
    END IF;

    v_mrp_total := v_mrp_total + (v_book.mrp * v_qty);
    v_subtotal := v_subtotal + (v_book.price * v_qty);

    v_snapshots := v_snapshots || jsonb_build_array(jsonb_build_object(
      'bookId', v_book.id,
      'title', v_book.title,
      'author', v_book.author,
      'isbn', COALESCE(v_book.isbn, ''),
      'sku', COALESCE(v_book.sku, ''),
      'coverImage', v_book.cover_image,
      'unitPrice', v_book.price,
      'originalPrice', v_book.mrp,
      'qty', v_qty,
      'lineTotal', v_book.price * v_qty
    ));

    UPDATE public.books
    SET reserved_quantity = reserved_quantity + v_qty,
        updated_at = v_now
    WHERE id = v_book.id;

    v_log_id := 'log_' || replace(gen_random_uuid()::text, '-', '');
    INSERT INTO public.inventory_logs (
      id, book_id, book_title, type, quantity_delta, reserved_delta,
      stock_before, stock_after, reserved_before, reserved_after,
      order_id, order_number, note, performed_by, created_at
    ) VALUES (
      v_log_id, v_book.id, v_book.title, 'reservation', 0, v_qty,
      v_book.stock_quantity, v_book.stock_quantity, v_book.reserved_quantity, v_book.reserved_quantity + v_qty,
      p_order_id, p_order_number, format('Reserved %s copy(s) for order %s', v_qty, p_order_number),
      'system:checkout', v_now
    );
  END LOOP;

  -- 3. Authoritative coupon & shipping calculation
  IF p_coupon_code IS NOT NULL AND UPPER(TRIM(p_coupon_code)) = 'WELCOME10' THEN
    v_applied_coupon := 'WELCOME10';
    v_coupon_discount := ROUND(v_subtotal * 0.10);
  ELSIF p_coupon_code IS NOT NULL AND UPPER(TRIM(p_coupon_code)) = 'BOOKS15' AND v_subtotal >= 1200 THEN
    v_applied_coupon := 'BOOKS15';
    v_coupon_discount := ROUND(v_subtotal * 0.15);
  ELSIF p_coupon_code IS NOT NULL AND UPPER(TRIM(p_coupon_code)) = 'FREESHIP' THEN
    v_applied_coupon := 'FREESHIP';
    v_free_ship_coupon := TRUE;
  END IF;

  v_discounted := GREATEST(0, v_subtotal - v_coupon_discount);
  IF v_free_ship_coupon OR v_discounted >= p_free_shipping_threshold THEN
    v_shipping_fee := 0;
  ELSE
    v_shipping_fee := p_shipping_fee_default;
  END IF;

  v_grand_total := v_discounted + v_shipping_fee;
  v_mrp_savings := GREATEST(0, v_mrp_total - v_subtotal);

  INSERT INTO public.orders (
    id, order_number, client_request_id, access_token, customer, items,
    mrp_total, subtotal, mrp_savings, coupon_code, coupon_discount,
    shipping_fee, grand_total, payment_method, payment_status, order_status,
    reservation_expires_at, created_at, updated_at
  ) VALUES (
    p_order_id, p_order_number, NULLIF(p_client_request_id, ''), p_access_token, p_customer, v_snapshots,
    v_mrp_total, v_subtotal, v_mrp_savings, v_applied_coupon, v_coupon_discount,
    v_shipping_fee, v_grand_total, 'UPI', 'Pending', 'Pending Payment',
    v_expires, v_now, v_now
  ) RETURNING * INTO v_order;

  RETURN jsonb_build_object('duplicate', FALSE, 'order', to_jsonb(v_order));
END;
$$;

-- Atomic Payment Verification (idempotent; deducts physical stock & releases reservation)
CREATE OR REPLACE FUNCTION public.verify_order_payment_atomic(
  p_order_id TEXT,
  p_admin_email TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item JSONB;
  v_book public.books%ROWTYPE;
  v_qty INTEGER;
  v_now TIMESTAMPTZ := NOW();
  v_stock_after INTEGER;
  v_res_after INTEGER;
  v_log_id TEXT;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;

  IF v_order.payment_status = 'Verified' THEN
    RETURN jsonb_build_object('alreadyVerified', TRUE, 'order', to_jsonb(v_order));
  END IF;

  IF v_order.payment_status <> 'Pending' OR v_order.order_status = 'Cancelled' THEN
    RAISE EXCEPTION 'INVALID_STATE';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(v_order.items)
  LOOP
    v_qty := (v_item->>'qty')::INTEGER;
    SELECT * INTO v_book FROM public.books WHERE id = (v_item->>'bookId') FOR UPDATE;
    IF FOUND THEN
      v_stock_after := GREATEST(0, v_book.stock_quantity - v_qty);
      v_res_after := GREATEST(0, v_book.reserved_quantity - v_qty);
      UPDATE public.books SET stock_quantity = v_stock_after, reserved_quantity = v_res_after, updated_at = v_now WHERE id = v_book.id;

      v_log_id := 'log_' || replace(gen_random_uuid()::text, '-', '');
      INSERT INTO public.inventory_logs (
        id, book_id, book_title, type, quantity_delta, reserved_delta,
        stock_before, stock_after, reserved_before, reserved_after,
        order_id, order_number, note, performed_by, created_at
      ) VALUES (
        v_log_id, v_book.id, v_book.title, 'payment_confirmation', -v_qty, -v_qty,
        v_book.stock_quantity, v_stock_after, v_book.reserved_quantity, v_res_after,
        v_order.id, v_order.order_number, format('Payment verified for order %s', v_order.order_number),
        p_admin_email, v_now
      );
    END IF;
  END LOOP;

  UPDATE public.orders
  SET payment_status = 'Verified', order_status = 'Payment Verified', verified_at = v_now, verified_by = p_admin_email, updated_at = v_now
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN jsonb_build_object('alreadyVerified', FALSE, 'order', to_jsonb(v_order));
END;
$$;

-- Atomic Payment Rejection (idempotent; releases reserved stock without deducting physical stock)
CREATE OR REPLACE FUNCTION public.reject_order_payment_atomic(
  p_order_id TEXT,
  p_reason TEXT,
  p_admin_email TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item JSONB;
  v_book public.books%ROWTYPE;
  v_qty INTEGER;
  v_now TIMESTAMPTZ := NOW();
  v_res_after INTEGER;
  v_log_id TEXT;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;

  IF v_order.payment_status = 'Rejected' THEN
    RETURN jsonb_build_object('alreadyRejected', TRUE, 'order', to_jsonb(v_order));
  END IF;

  IF v_order.payment_status <> 'Pending' THEN
    RAISE EXCEPTION 'CANNOT_REJECT_NON_PENDING';
  END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(v_order.items)
  LOOP
    v_qty := (v_item->>'qty')::INTEGER;
    SELECT * INTO v_book FROM public.books WHERE id = (v_item->>'bookId') FOR UPDATE;
    IF FOUND THEN
      v_res_after := GREATEST(0, v_book.reserved_quantity - v_qty);
      UPDATE public.books SET reserved_quantity = v_res_after, updated_at = v_now WHERE id = v_book.id;

      v_log_id := 'log_' || replace(gen_random_uuid()::text, '-', '');
      INSERT INTO public.inventory_logs (
        id, book_id, book_title, type, quantity_delta, reserved_delta,
        stock_before, stock_after, reserved_before, reserved_after,
        order_id, order_number, note, performed_by, created_at
      ) VALUES (
        v_log_id, v_book.id, v_book.title, 'order_cancellation', 0, -v_qty,
        v_book.stock_quantity, v_book.stock_quantity, v_book.reserved_quantity, v_res_after,
        v_order.id, v_order.order_number, format('Payment rejected for order %s', v_order.order_number),
        p_admin_email, v_now
      );
    END IF;
  END LOOP;

  UPDATE public.orders
  SET payment_status = 'Rejected', order_status = 'Cancelled', rejected_at = v_now, rejected_reason = p_reason,
      cancelled_at = v_now, cancellation_reason = p_reason, updated_at = v_now
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN jsonb_build_object('alreadyRejected', FALSE, 'order', to_jsonb(v_order));
END;
$$;

-- Atomic Order Cancellation (blocks dispatched/delivered; releases reserved/stock & un-dispatched tracking)
CREATE OR REPLACE FUNCTION public.cancel_order_atomic(
  p_order_id TEXT,
  p_reason TEXT,
  p_admin_email TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_item JSONB;
  v_book public.books%ROWTYPE;
  v_qty INTEGER;
  v_now TIMESTAMPTZ := NOW();
  v_was_pending BOOLEAN;
  v_was_verified BOOLEAN;
  v_stock_after INTEGER;
  v_res_after INTEGER;
  v_log_id TEXT;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;
  IF v_order.order_status = 'Cancelled' THEN
    RETURN jsonb_build_object('alreadyCancelled', TRUE, 'order', to_jsonb(v_order));
  END IF;
  IF v_order.order_status IN ('Dispatched', 'Delivered') THEN
    RAISE EXCEPTION 'CANNOT_CANCEL_DISPATCHED';
  END IF;

  v_was_pending := (v_order.payment_status = 'Pending');
  v_was_verified := (v_order.payment_status = 'Verified');

  FOR v_item IN SELECT * FROM jsonb_array_elements(v_order.items)
  LOOP
    v_qty := (v_item->>'qty')::INTEGER;
    SELECT * INTO v_book FROM public.books WHERE id = (v_item->>'bookId') FOR UPDATE;
    IF FOUND THEN
      v_stock_after := CASE WHEN v_was_verified THEN v_book.stock_quantity + v_qty ELSE v_book.stock_quantity END;
      v_res_after := CASE WHEN v_was_pending THEN GREATEST(0, v_book.reserved_quantity - v_qty) ELSE v_book.reserved_quantity END;
      UPDATE public.books SET stock_quantity = v_stock_after, reserved_quantity = v_res_after, updated_at = v_now WHERE id = v_book.id;

      v_log_id := 'log_' || replace(gen_random_uuid()::text, '-', '');
      INSERT INTO public.inventory_logs (
        id, book_id, book_title, type, quantity_delta, reserved_delta,
        stock_before, stock_after, reserved_before, reserved_after,
        order_id, order_number, note, performed_by, created_at
      ) VALUES (
        v_log_id, v_book.id, v_book.title, 'order_cancellation',
        v_stock_after - v_book.stock_quantity, v_res_after - v_book.reserved_quantity,
        v_book.stock_quantity, v_stock_after, v_book.reserved_quantity, v_res_after,
        v_order.id, v_order.order_number, format('Order %s cancelled: %s', v_order.order_number, p_reason),
        p_admin_email, v_now
      );
    END IF;
  END LOOP;

  IF v_order.tracking_number IS NOT NULL THEN
    UPDATE public.tracking_numbers
    SET status = 'Available', assigned_order_id = NULL, assigned_order_number = NULL, assigned_at = NULL, assigned_by = NULL
    WHERE id = v_order.tracking_number AND status = 'Assigned';
  END IF;

  UPDATE public.orders
  SET order_status = 'Cancelled',
      payment_status = CASE WHEN v_was_verified THEN 'Refunded' ELSE v_order.payment_status END,
      tracking_number = NULL,
      cancelled_at = v_now,
      cancellation_reason = p_reason,
      updated_at = v_now
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN jsonb_build_object('alreadyCancelled', FALSE, 'order', to_jsonb(v_order));
END;
$$;

-- Atomic Tracking Assignment (prevents duplicate assignment)
CREATE OR REPLACE FUNCTION public.assign_tracking_atomic(
  p_order_id TEXT,
  p_tracking_number TEXT,
  p_admin_email TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_tracking public.tracking_numbers%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;
  IF v_order.payment_status <> 'Verified' THEN RAISE EXCEPTION 'PAYMENT_NOT_VERIFIED'; END IF;
  IF v_order.order_status = 'Cancelled' THEN RAISE EXCEPTION 'ORDER_CANCELLED'; END IF;
  IF v_order.tracking_number IS NOT NULL THEN RAISE EXCEPTION 'ORDER_ALREADY_HAS_TRACKING'; END IF;

  SELECT * INTO v_tracking FROM public.tracking_numbers WHERE id = p_tracking_number FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'TRACKING_NOT_FOUND'; END IF;
  IF v_tracking.status <> 'Available' THEN RAISE EXCEPTION 'TRACKING_NOT_AVAILABLE'; END IF;

  UPDATE public.tracking_numbers
  SET status = 'Assigned', assigned_order_id = v_order.id, assigned_order_number = v_order.order_number,
      assigned_at = v_now, assigned_by = p_admin_email
  WHERE id = p_tracking_number;

  UPDATE public.orders
  SET tracking_number = p_tracking_number, tracking_assigned_at = v_now,
      order_status = 'Tracking Number Assigned', updated_at = v_now
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN to_jsonb(v_order);
END;
$$;

-- Atomic Order Dispatch (separate action after physical handover)
CREATE OR REPLACE FUNCTION public.dispatch_order_atomic(
  p_order_id TEXT,
  p_admin_email TEXT
) RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'ORDER_NOT_FOUND'; END IF;
  IF v_order.order_status = 'Dispatched' THEN
    RETURN jsonb_build_object('alreadyDispatched', TRUE, 'order', to_jsonb(v_order));
  END IF;
  IF v_order.tracking_number IS NULL OR v_order.order_status <> 'Tracking Number Assigned' THEN
    RAISE EXCEPTION 'TRACKING_NOT_ASSIGNED';
  END IF;

  UPDATE public.tracking_numbers
  SET status = 'Dispatched', dispatched_at = v_now, dispatched_by = p_admin_email
  WHERE id = v_order.tracking_number;

  UPDATE public.orders
  SET order_status = 'Dispatched', dispatched_at = v_now, updated_at = v_now
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  RETURN jsonb_build_object('alreadyDispatched', FALSE, 'order', to_jsonb(v_order));
END;
$$;
