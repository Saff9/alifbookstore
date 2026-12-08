import {
  BookDocument,
  CategoryDocument,
  InventoryLogDocument,
  OrderDocument,
  StoreSettingsDocument,
  TrackingNumberDocument,
} from "@/lib/types";
import { DEFAULT_STORE_SETTINGS } from "@/lib/store-helpers";

export function mapBookRow(r: any): BookDocument {
  const stockQuantity = Number(r.stock_quantity ?? 0);
  const reservedQuantity = Number(r.reserved_quantity ?? 0);
  return {
    id: r.id,
    title: r.title,
    subtitle: r.subtitle || "",
    arabicTitle: r.arabic_title || "",
    author: r.author,
    translator: r.translator || "",
    publisher: r.publisher || "",
    category: r.category,
    price: Number(r.price),
    originalPrice: Number(r.original_price ?? r.mrp ?? r.price),
    mrp: Number(r.mrp ?? r.original_price ?? r.price),
    discount: Number(r.discount ?? 0),
    rating: Number(r.rating ?? 4.8),
    reviewCount: Number(r.review_count ?? 0),
    language: r.language || "English",
    pages: Number(r.pages ?? 0),
    binding: r.binding || "Hardcover",
    isbn: r.isbn || "",
    sku: r.sku || "",
    dimensions: r.dimensions || "",
    edition: r.edition || "",
    stockQuantity,
    reservedQuantity,
    availableStock: Number(r.available_stock ?? stockQuantity - reservedQuantity),
    featured: Boolean(r.featured),
    bestseller: Boolean(r.bestseller),
    newArrival: Boolean(r.new_arrival),
    dealOfTheDay: Boolean(r.deal_of_the_day),
    active: Boolean(r.active),
    coverImage: r.cover_image,
    gallery: Array.isArray(r.gallery) ? r.gallery : [],
    description: r.description || "",
    highlights: Array.isArray(r.highlights) ? r.highlights : [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function bookDocToRow(b: BookDocument) {
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle || "",
    arabic_title: b.arabicTitle || "",
    author: b.author,
    translator: b.translator || "",
    publisher: b.publisher || "",
    category: b.category,
    price: b.price,
    original_price: b.originalPrice ?? b.mrp,
    mrp: b.mrp,
    discount: b.discount,
    rating: b.rating,
    review_count: b.reviewCount,
    language: b.language,
    pages: b.pages,
    binding: b.binding,
    isbn: b.isbn || "",
    sku: b.sku || "",
    dimensions: b.dimensions || "",
    edition: b.edition || "",
    stock_quantity: b.stockQuantity,
    reserved_quantity: b.reservedQuantity,
    featured: b.featured,
    bestseller: b.bestseller,
    new_arrival: b.newArrival,
    deal_of_the_day: b.dealOfTheDay,
    active: b.active,
    cover_image: b.coverImage,
    gallery: b.gallery || [],
    description: b.description || "",
    highlights: b.highlights || [],
    created_at: b.createdAt || new Date().toISOString(),
    updated_at: b.updatedAt || new Date().toISOString(),
  };
}

export function mapCategoryRow(r: any): CategoryDocument {
  return {
    id: r.id,
    name: r.name,
    subtitle: r.subtitle || "",
    description: r.description || "",
    image: r.image || "",
    icon: r.icon || "BookOpen",
    active: Boolean(r.active),
    sortOrder: Number(r.sort_order ?? 10),
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapSettingsRow(r: any): StoreSettingsDocument {
  if (!r) return DEFAULT_STORE_SETTINGS;
  return {
    id: "store",
    businessName: r.business_name ?? DEFAULT_STORE_SETTINGS.businessName,
    tagline: r.tagline ?? DEFAULT_STORE_SETTINGS.tagline,
    whatsappNumber: r.whatsapp_number ?? DEFAULT_STORE_SETTINGS.whatsappNumber,
    contactEmail: r.contact_email ?? DEFAULT_STORE_SETTINGS.contactEmail,
    contactPhone: r.contact_phone ?? DEFAULT_STORE_SETTINGS.contactPhone,
    address: r.address ?? DEFAULT_STORE_SETTINGS.address,
    upiId: r.upi_id ?? DEFAULT_STORE_SETTINGS.upiId,
    upiPayeeName: r.upi_payee_name ?? DEFAULT_STORE_SETTINGS.upiPayeeName,
    upiQrImageUrl: r.upi_qr_image_url ?? DEFAULT_STORE_SETTINGS.upiQrImageUrl,
    shippingFee: Number(r.shipping_fee ?? DEFAULT_STORE_SETTINGS.shippingFee),
    freeShippingThreshold: Number(
      r.free_shipping_threshold ?? DEFAULT_STORE_SETTINGS.freeShippingThreshold
    ),
    lowStockThreshold: Number(r.low_stock_threshold ?? DEFAULT_STORE_SETTINGS.lowStockThreshold),
    shippingPolicy: r.shipping_policy ?? DEFAULT_STORE_SETTINGS.shippingPolicy,
    returnPolicy: r.return_policy ?? DEFAULT_STORE_SETTINGS.returnPolicy,
    paymentInstructions: r.payment_instructions ?? DEFAULT_STORE_SETTINGS.paymentInstructions,
    updatedAt: r.updated_at,
    updatedBy: r.updated_by,
  };
}

export function mapOrderRow(r: any): OrderDocument {
  return {
    id: r.id,
    orderNumber: r.order_number,
    clientRequestId: r.client_request_id || undefined,
    accessToken: r.access_token,
    customer: r.customer,
    items: r.items,
    mrpTotal: Number(r.mrp_total),
    subtotal: Number(r.subtotal),
    mrpSavings: Number(r.mrp_savings),
    couponCode: r.coupon_code || null,
    couponDiscount: Number(r.coupon_discount ?? 0),
    shippingFee: Number(r.shipping_fee ?? 0),
    grandTotal: Number(r.grand_total),
    paymentMethod: "UPI",
    paymentStatus: r.payment_status,
    orderStatus: r.order_status,
    reservationExpiresAt: r.reservation_expires_at || undefined,
    trackingNumber: r.tracking_number || null,
    trackingAssignedAt: r.tracking_assigned_at || null,
    dispatchedAt: r.dispatched_at || null,
    deliveredAt: r.delivered_at || null,
    verifiedAt: r.verified_at || null,
    verifiedBy: r.verified_by || null,
    rejectedAt: r.rejected_at || null,
    rejectedReason: r.rejected_reason || null,
    cancelledAt: r.cancelled_at || null,
    cancellationReason: r.cancellation_reason || null,
    notes: r.notes || "",
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export function mapTrackingRow(r: any): TrackingNumberDocument {
  return {
    id: r.id,
    trackingNumber: r.tracking_number,
    status: r.status,
    assignedOrderId: r.assigned_order_id || null,
    assignedOrderNumber: r.assigned_order_number || null,
    uploadedAt: r.uploaded_at,
    uploadedBy: r.uploaded_by,
    assignedAt: r.assigned_at || null,
    assignedBy: r.assigned_by || null,
    dispatchedAt: r.dispatched_at || null,
    dispatchedBy: r.dispatched_by || null,
    voidedAt: r.voided_at || null,
    voidedBy: r.voided_by || null,
    voidReason: r.void_reason || null,
  };
}

export function mapInventoryLogRow(r: any): InventoryLogDocument {
  return {
    id: r.id,
    bookId: r.book_id,
    bookTitle: r.book_title,
    type: r.type,
    quantityDelta: Number(r.quantity_delta),
    reservedDelta: Number(r.reserved_delta),
    stockBefore: Number(r.stock_before),
    stockAfter: Number(r.stock_after),
    reservedBefore: Number(r.reserved_before),
    reservedAfter: Number(r.reserved_after),
    orderId: r.order_id || null,
    orderNumber: r.order_number || null,
    note: r.note || "",
    performedBy: r.performed_by,
    createdAt: r.created_at,
  };
}
