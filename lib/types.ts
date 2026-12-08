export type PaymentStatus = "Pending" | "Verified" | "Rejected" | "Refunded";

export type OrderStatus =
  | "Pending Payment"
  | "Payment Verified"
  | "Processing"
  | "Tracking Number Assigned"
  | "Dispatched"
  | "Delivered"
  | "Cancelled";

export type TrackingNumberStatus = "Available" | "Assigned" | "Dispatched" | "Voided";

export type InventoryLogType =
  | "new_stock"
  | "stock_adjustment"
  | "reservation"
  | "payment_confirmation"
  | "order_cancellation"
  | "damaged_removed";

export interface BookDocument {
  id: string;
  title: string;
  subtitle?: string;
  arabicTitle?: string;
  author: string;
  translator?: string;
  publisher?: string;
  category: string;
  price: number;
  originalPrice?: number;
  mrp: number;
  discount: number;
  rating: number;
  reviewCount: number;
  language: string;
  pages: number;
  binding: string;
  isbn?: string;
  sku?: string;
  dimensions?: string;
  edition?: string;
  stockQuantity: number;
  reservedQuantity: number;
  availableStock: number; // stockQuantity - reservedQuantity
  featured: boolean;
  bestseller: boolean;
  newArrival: boolean;
  dealOfTheDay: boolean;
  active: boolean;
  coverImage: string;
  gallery?: string[];
  description: string;
  highlights: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface CategoryDocument {
  id: string;
  name: string;
  subtitle: string;
  description?: string;
  image?: string;
  icon?: "BookOpen" | "ScrollText" | "Compass" | "Scale" | "Languages" | "Sparkles" | "Users";
  active: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface OrderItemSnapshot {
  bookId: string;
  title: string;
  author: string;
  isbn?: string;
  sku?: string;
  coverImage: string;
  unitPrice: number;
  originalPrice: number;
  qty: number;
  lineTotal: number;
}

export interface OrderCustomerInfo {
  name: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface OrderDocument {
  id: string;
  orderNumber: string;
  clientRequestId?: string;
  accessToken: string; // one-time/secret token for guest confirmation view
  customer: OrderCustomerInfo;
  items: OrderItemSnapshot[];
  mrpTotal: number;
  subtotal: number;
  mrpSavings: number;
  couponCode: string | null;
  couponDiscount: number;
  shippingFee: number;
  grandTotal: number;
  paymentMethod: "UPI";
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  reservationExpiresAt?: string;
  trackingNumber?: string | null;
  trackingAssignedAt?: string | null;
  dispatchedAt?: string | null;
  deliveredAt?: string | null;
  verifiedAt?: string | null;
  verifiedBy?: string | null;
  rejectedAt?: string | null;
  rejectedReason?: string | null;
  cancelledAt?: string | null;
  cancellationReason?: string | null;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TrackingNumberDocument {
  id: string; // same as trackingNumber (unique document ID)
  trackingNumber: string;
  status: TrackingNumberStatus;
  assignedOrderId: string | null;
  assignedOrderNumber: string | null;
  uploadedAt: string;
  uploadedBy: string;
  assignedAt: string | null;
  assignedBy: string | null;
  dispatchedAt: string | null;
  dispatchedBy: string | null;
  voidedAt?: string | null;
  voidedBy?: string | null;
  voidReason?: string | null;
}

export interface InventoryLogDocument {
  id: string;
  bookId: string;
  bookTitle: string;
  type: InventoryLogType;
  quantityDelta: number;
  reservedDelta: number;
  stockBefore: number;
  stockAfter: number;
  reservedBefore: number;
  reservedAfter: number;
  orderId?: string | null;
  orderNumber?: string | null;
  note?: string;
  performedBy: string;
  createdAt: string;
}

export interface AdminDocument {
  uid: string;
  email: string;
  name: string;
  role: "owner" | "admin";
  active: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface StoreSettingsDocument {
  id: "store";
  businessName: string;
  tagline: string;
  whatsappNumber: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  upiId: string;
  upiPayeeName: string;
  upiQrImageUrl: string;
  shippingFee: number;
  freeShippingThreshold: number;
  lowStockThreshold: number;
  shippingPolicy: string;
  returnPolicy: string;
  paymentInstructions: string;
  updatedAt?: string;
  updatedBy?: string;
}

export interface AdminActivityLogDocument {
  id: string;
  action: string;
  targetType: "book" | "category" | "order" | "tracking" | "settings" | "admin";
  targetId: string;
  summary: string;
  performedBy: string;
  createdAt: string;
}
