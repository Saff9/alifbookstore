import { Book, WHATSAPP_NUMBER, formatINR } from "./books";
import { BookDocument, StoreSettingsDocument } from "./types";

export const DEFAULT_STORE_SETTINGS: StoreSettingsDocument = {
  id: "store",
  businessName: "Alif Bookstore",
  tagline: "Authentic Islamic Books in Roman, Urdu, and English",
  whatsappNumber: WHATSAPP_NUMBER,
  contactEmail: "Hamidseerat0@gmail.com",
  contactPhone: "+91 70064 94194",
  address: "Achabal, Anantnag, Jammu & Kashmir",
  upiId: "alifbookstore@upi",
  upiPayeeName: "Seerat Hamid",
  upiQrImageUrl: "/upi-qr.png",
  shippingFee: 49,
  freeShippingThreshold: 500,
  lowStockThreshold: 5,
  shippingPolicy:
    "Location-based India Post Registered Parcel / Speed Post charges apply, with free shipping on orders of ₹500 or more.",
  returnPolicy:
    "Damaged or incorrect books reported within 48 hours of delivery with an unboxing video are eligible for replacement or refund.",
  paymentInstructions:
    "Scan the UPI QR code using any UPI app (GPay, PhonePe, Paytm, BHIM). Send the payment screenshot along with your Order Number to our WhatsApp number for manual verification.",
};

export function bookToBookDocument(b: Book): BookDocument {
  const now = new Date().toISOString();
  return {
    id: b.id,
    title: b.title,
    subtitle: b.subtitle || "",
    arabicTitle: b.arabicTitle || "",
    author: b.author,
    translator: b.translator || "",
    publisher: b.publisher || "",
    category: b.category,
    price: b.price,
    originalPrice: b.mrp,
    mrp: b.mrp,
    discount: b.discount,
    rating: b.rating,
    reviewCount: b.reviewCount,
    language: b.language,
    pages: b.pages,
    binding: b.binding,
    isbn: b.isbn || "",
    sku: b.id.toUpperCase(),
    dimensions: b.dimensions || "",
    edition: b.edition || "",
    stockQuantity: b.stock,
    reservedQuantity: 0,
    availableStock: b.stock,
    featured: b.featured,
    bestseller: b.bestseller,
    newArrival: b.newArrival,
    dealOfTheDay: b.dealOfTheDay,
    active: true,
    coverImage: b.coverImage,
    gallery: b.gallery || [],
    description: b.description,
    highlights: b.highlights || [],
    createdAt: now,
    updatedAt: now,
  };
}

export function bookDocumentToBook(doc: BookDocument): Book {
  const mrp = doc.mrp || doc.originalPrice || doc.price;
  const discount =
    doc.discount ?? (mrp > doc.price ? Math.round(((mrp - doc.price) / mrp) * 100) : 0);
  const available =
    typeof doc.availableStock === "number"
      ? doc.availableStock
      : Math.max(0, (doc.stockQuantity || 0) - (doc.reservedQuantity || 0));

  return {
    id: doc.id,
    title: doc.title,
    subtitle: doc.subtitle || "",
    arabicTitle: doc.arabicTitle || "",
    author: doc.author,
    translator: doc.translator || "",
    publisher: doc.publisher || "",
    category: doc.category,
    price: doc.price,
    mrp,
    discount,
    rating: doc.rating || 4.8,
    reviewCount: doc.reviewCount || 0,
    language: doc.language || "English",
    pages: doc.pages || 0,
    binding: doc.binding || "Hardcover",
    isbn: doc.isbn || "",
    dimensions: doc.dimensions || "",
    edition: doc.edition || "",
    stock: available,
    featured: Boolean(doc.featured),
    bestseller: Boolean(doc.bestseller),
    newArrival: Boolean(doc.newArrival),
    dealOfTheDay: Boolean(doc.dealOfTheDay),
    coverImage: doc.coverImage,
    gallery: doc.gallery,
    description: doc.description || "",
    highlights: doc.highlights || [],
  };
}

export function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear().toString();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ALM-${y}${m}${d}-${rand}`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildPaymentWhatsAppMessage(params: {
  orderNumber: string;
  grandTotal: number;
  customerName: string;
  businessName?: string;
}): string {
  return [
    `Assalamu Alaikum!`,
    `I have placed an order at *${params.businessName || "Alif Bookstore"}*.`,
    ``,
    `*Order Number:* ${params.orderNumber}`,
    `*Amount Payable:* ${formatINR(params.grandTotal)}`,
    `*Customer Name:* ${params.customerName}`,
    ``,
    `I am attaching my UPI payment screenshot below for verification.`,
  ].join("\n");
}

export function buildCustomerPaymentRequestMessage(params: {
  customerName: string;
  orderNumber: string;
  grandTotal: number;
  upiId?: string;
}): string {
  return [
    `Assalamu Alaikum ${params.customerName},`,
    `Thank you for your order with *Alif Bookstore*!`,
    ``,
    `*Order Number:* ${params.orderNumber}`,
    `*Amount Payable:* ${formatINR(params.grandTotal)}`,
    params.upiId ? `*UPI ID:* ${params.upiId}` : "",
    ``,
    `Please complete your UPI payment and reply here with the payment screenshot so we can verify and process your order.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildTrackingWhatsAppMessage(params: {
  customerName: string;
  orderNumber: string;
  trackingNumber: string;
}): string {
  return [
    `Assalamu Alaikum ${params.customerName},`,
    `Your order *${params.orderNumber}* from *Alif Bookstore* has been dispatched via India Post!`,
    ``,
    `*India Post Consignment Number:* ${params.trackingNumber}`,
    `*Track your parcel here:* https://www.indiapost.gov.in/`,
    ``,
    `JazakAllahu Khayran for shopping with us!`,
  ].join("\n");
}

export function matchesBookSearchQuery(
  book: {
    title: string;
    subtitle?: string;
    arabicTitle?: string;
    author: string;
    translator?: string;
    publisher?: string;
    category: string;
    language?: string;
    binding?: string;
    isbn?: string;
    sku?: string;
    description?: string;
  },
  query: string
): boolean {
  const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = [
    book.title,
    book.subtitle,
    book.arabicTitle,
    book.author,
    book.translator,
    book.publisher,
    book.category,
    book.language,
    book.binding,
    book.isbn,
    book.sku,
    book.description,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  return tokens.every((token) => haystack.includes(token));
}
