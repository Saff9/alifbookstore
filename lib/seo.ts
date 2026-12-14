import type { Metadata } from "next";
import { Book } from "@/lib/books";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://alifbookstore.in"
).replace(/\/+$/, "");

export const STORE_IDENTITY = {
  name: "Alif Bookstore",
  ownerName: "Seerat Hamid",
  email: "Hamidseerat0@gmail.com",
  phone: "+91 70064 94194",
  streetAddress: "Achabal",
  locality: "Anantnag",
  region: "Jammu and Kashmir",
  postalCode: "192201",
  country: "IN",
  latitude: 33.6819,
  longitude: 75.2289,
  instagram: "https://instagram.com/alif_bookstore1",
  facebook: "https://www.facebook.com/share/1Bd5kxAAeB/",
  facebookSecondary: "https://www.facebook.com/share/1EB74rsCof/",
};

export const STORE_KEYWORDS = [
  "Alif Bookstore",
  "alifbookstore.in",
  "Alif Bookstore Achabal Anantnag",
  "Islamic books online India",
  "buy authentic Islamic books online India",
  "Quran in Roman English and Urdu",
  "Islamic books in Roman Urdu",
  "Urdu Islamic books online India",
  "English Islamic books India",
  "Saheeh Bukhari Hadith books India",
  "Tafsir Ibn Kathir Seerah Fiqh books",
  "Islamic books for kids and women India",
  "Darussalam Goodword Idara Islamic books",
  "Islamic bookstore in Jammu and Kashmir",
  "order Islamic books via India Post",
];

export function buildBookSeoKeywords(
  book: Pick<Book, "title" | "author" | "category" | "language" | "publisher" | "isbn">
): string[] {
  return Array.from(
    new Set(
      [
        book.title,
        `buy ${book.title} online India`,
        `${book.title} by ${book.author}`,
        `${book.author} Islamic books`,
        `${book.category} Islamic books in ${book.language}`,
        `${book.language} Islamic books online India`,
        book.publisher ? `${book.publisher} editions India` : "",
        book.isbn ? `ISBN ${book.isbn}` : "",
        "Alif Bookstore",
        "Alif Bookstore Anantnag",
      ].filter(Boolean)
    )
  );
}

export function buildBookMetadata(book: Book): Metadata {
  const canonicalPath = `/book?id=${encodeURIComponent(book.id)}`;
  const shortTitle = `${book.title} by ${book.author} (${book.language})`;
  const fullOgTitle = `${shortTitle} | ${STORE_IDENTITY.name}`;
  const description =
    book.description?.trim().slice(0, 155) ||
    `Buy ${book.title} by ${book.author} in ${book.language} from Alif Bookstore, Achabal, Anantnag with All India Delivery.`;

  const images = book.coverImage
    ? [{ url: book.coverImage, alt: `${book.title} by ${book.author}` }]
    : undefined;

  return {
    title: shortTitle,
    description,
    keywords: buildBookSeoKeywords(book),
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: "book",
      title: fullOgTitle,
      description,
      url: `${SITE_URL}${canonicalPath}`,
      siteName: STORE_IDENTITY.name,
      locale: "en_IN",
      images,
    },
    twitter: {
      card: "summary_large_image",
      title: fullOgTitle,
      description,
      images: book.coverImage ? [book.coverImage] : undefined,
    },
  };
}

export function buildOrganizationAndWebsiteJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "BookStore",
      "@id": `${SITE_URL}/#bookstore`,
      name: STORE_IDENTITY.name,
      url: SITE_URL,
      logo: `${SITE_URL}/logo.svg`,
      image: `${SITE_URL}/logo.svg`,
      email: STORE_IDENTITY.email,
      telephone: STORE_IDENTITY.phone,
      founder: {
        "@type": "Person",
        "@id": `${SITE_URL}/#owner`,
        name: STORE_IDENTITY.ownerName,
      },
      address: {
        "@type": "PostalAddress",
        streetAddress: STORE_IDENTITY.streetAddress,
        addressLocality: STORE_IDENTITY.locality,
        addressRegion: STORE_IDENTITY.region,
        postalCode: STORE_IDENTITY.postalCode,
        addressCountry: STORE_IDENTITY.country,
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: STORE_IDENTITY.latitude,
        longitude: STORE_IDENTITY.longitude,
      },
      areaServed: {
        "@type": "Country",
        name: "India",
      },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: STORE_IDENTITY.phone,
        email: STORE_IDENTITY.email,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Urdu", "Hindi"],
      },
      openingHoursSpecification: {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "00:00",
        closes: "23:59",
      },
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Alif Bookstore Islamic Book Catalogue",
        url: `${SITE_URL}/catalogue`,
      },
      priceRange: "₹150 - ₹3500",
      currenciesAccepted: "INR",
      paymentAccepted: "UPI, Google Pay, PhonePe, Bank Transfer",
      sameAs: [
        STORE_IDENTITY.instagram,
        STORE_IDENTITY.facebook,
        STORE_IDENTITY.facebookSecondary,
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: STORE_IDENTITY.name,
      publisher: { "@id": `${SITE_URL}/#bookstore` },
      inLanguage: ["en-IN", "ur", "en"],
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/catalogue?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];
}

export function buildBookJsonLd(book: Book) {
  const bookUrl = `${SITE_URL}/book?id=${encodeURIComponent(book.id)}`;
  return [
    {
      "@context": "https://schema.org",
      "@type": ["Product", "Book"],
      "@id": `${bookUrl}#product`,
      name: book.title,
      description:
        book.description ||
        `${book.title} by ${book.author} in ${book.language} at Alif Bookstore.`,
      sku: book.id,
      isbn: book.isbn || undefined,
      inLanguage: book.language,
      numberOfPages: book.pages || undefined,
      bookFormat:
        book.binding === "Paperback"
          ? "https://schema.org/Paperback"
          : "https://schema.org/Hardcover",
      author: {
        "@type": "Person",
        name: book.author,
      },
      publisher: book.publisher
        ? {
            "@type": "Organization",
            name: book.publisher,
          }
        : undefined,
      brand: {
        "@type": "Brand",
        name: book.publisher || STORE_IDENTITY.name,
      },
      image: book.coverImage ? [book.coverImage] : undefined,
      category: book.category,
      url: bookUrl,
      aggregateRating:
        book.reviewCount > 0
          ? {
              "@type": "AggregateRating",
              ratingValue: book.rating,
              reviewCount: book.reviewCount,
            }
          : undefined,
      offers: {
        "@type": "Offer",
        url: bookUrl,
        priceCurrency: "INR",
        price: book.price,
        priceValidUntil: "2027-12-31",
        availability:
          book.stock > 0
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: {
            "@type": "MonetaryAmount",
            value: book.price >= 500 ? 0 : 49,
            currency: "INR",
          },
          shippingDestination: {
            "@type": "DefinedRegion",
            addressCountry: "IN",
          },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: {
              "@type": "QuantitativeValue",
              minValue: 1,
              maxValue: 2,
              unitCode: "DAY",
            },
            transitTime: {
              "@type": "QuantitativeValue",
              minValue: 3,
              maxValue: 7,
              unitCode: "DAY",
            },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "IN",
          returnPolicyCategory:
            "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 2,
          returnMethod: "https://schema.org/ReturnByMail",
        },
        seller: {
          "@id": `${SITE_URL}/#bookstore`,
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Book Catalogue",
          item: `${SITE_URL}/catalogue`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: book.title,
          item: bookUrl,
        },
      ],
    },
  ];
}

export function buildBookListJsonLd(books: Book[], listName = "Alif Bookstore Catalogue") {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: listName,
    numberOfItems: books.length,
    itemListElement: books.slice(0, 30).map((book, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: `${SITE_URL}/book?id=${encodeURIComponent(book.id)}`,
      name: `${book.title} by ${book.author}`,
    })),
  };
}
