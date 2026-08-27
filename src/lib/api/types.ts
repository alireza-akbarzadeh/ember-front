/**
 * The API contract, as it arrives over the wire.
 *
 * Mirrors the backend's response DTOs with one deliberate difference: every
 * `Date` is typed `string` here, because JSON has no date type and the backend
 * serialises them to ISO-8601. Typing them `Date` would compile and then fail
 * at `value.getTime()` on the first render.
 *
 * The backend publishes an OpenAPI document at `/docs-json`, which is the
 * source of truth. When endpoints change, update this file against it — see
 * `.claude/skills/api-layer/SKILL.md` for the workflow.
 */

/** ISO-8601 timestamp, e.g. `2026-08-27T18:14:00.000Z`. */
export type IsoDateTime = string;

/** The envelope every list endpoint returns (`common/dto/paginated.dto.ts`). */
export interface Paginated<T> {
  items: T[];
  /** Rows matching the filters, ignoring pagination. */
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
}

export interface PaginationQuery {
  /** 1–100, defaults to 20 server-side. */
  limit?: number;
  offset?: number;
}

// ---------------------------------------------------------------------------
// Auth & users
// ---------------------------------------------------------------------------

export type UserRole = "customer" | "courier" | "restaurant_owner" | "admin";
export type UserStatus = "active" | "suspended" | "deleted";

export interface User {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  emailVerifiedAt: IsoDateTime | null;
  createdAt: IsoDateTime;
}

export interface AuthResponse {
  tokenType: "Bearer";
  accessToken: string;
  /** Opaque, and rotated on every use — never reuse a spent one. */
  refreshToken: string;
  /** Access token lifetime in seconds. */
  expiresIn: number;
  user: User;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  /** 10–128 characters; the backend rejects anything shorter. */
  password: string;
  fullName: string;
  phone?: string;
}

// ---------------------------------------------------------------------------
// Addresses
// ---------------------------------------------------------------------------

export interface Address {
  id: string;
  /** User-chosen, e.g. "Home", "Office". */
  label: string;
  line1: string;
  line2: string | null;
  city: string;
  postalCode: string | null;
  latitude: number;
  longitude: number;
  isDefault: boolean;
}

// ---------------------------------------------------------------------------
// Restaurants & menus
// ---------------------------------------------------------------------------

export interface Restaurant {
  id: string;
  ownerId: string;
  name: string;
  description: string | null;
  addressLine: string;
  city: string;
  phone: string | null;
  imageUrl: string | null;
  cuisines: string[];
  /** 1 to 4. */
  priceLevel: number;
  deliveryFeeCents: number;
  minimumOrderCents: number;
  ratingAverage: number;
  ratingCount: number;
  preparationMinutes: number;
  isOpen: boolean;
  latitude: number | null;
  longitude: number | null;
  /** Kilometres from the caller, to one decimal. Null when no location is known. */
  distanceKm: number | null;
  createdAt: IsoDateTime;
}

export const RESTAURANT_SORTS = [
  "distance",
  "rating",
  "deliveryFee",
  "prepTime",
  "popularity",
] as const;

export type RestaurantSort = (typeof RESTAURANT_SORTS)[number];

export interface ListRestaurantsQuery extends PaginationQuery {
  /** Free text over name, description and cuisine. */
  search?: string;
  city?: string;
  /** A restaurant matches if it has *any* of these. */
  cuisine?: string[];
  /** Each entry 1–4. */
  priceLevel?: number[];
  minRating?: number;
  maxDeliveryFeeCents?: number;
  openNow?: boolean;
  latitude?: number;
  longitude?: number;
  /** 0.5–100. Only applies when a location is known. */
  radiusKm?: number;
  /** Defaults to distance when a location is known, otherwise rating. */
  sort?: RestaurantSort;
}

export interface MenuCategory {
  id: string;
  restaurantId: string;
  name: string;
  description: string | null;
  sortOrder: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  categoryId: string | null;
  name: string;
  description: string | null;
  priceCents: number;
  isAvailable: boolean;
}

export interface MenuCategoryWithItems extends MenuCategory {
  items: MenuItem[];
}

/** The whole restaurant page in one response. */
export interface RestaurantMenu {
  restaurant: Restaurant;
  categories: MenuCategoryWithItems[];
  /** Items not filed under any category. */
  uncategorizedItems: MenuItem[];
}

// ---------------------------------------------------------------------------
// Cart
// ---------------------------------------------------------------------------

export interface CartLine {
  menuItemId: string;
  name: string;
  /** Live price from the menu, in cents. */
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  /** False once the restaurant marks the dish sold out; the line stays visible. */
  isAvailable: boolean;
}

export interface Cart {
  id: string | null;
  restaurantId: string | null;
  restaurantName: string | null;
  items: CartLine[];
  /** Available lines only. */
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  minimumOrderCents: number;
  canCheckout: boolean;
  /** Why checkout is blocked; empty when it is not. */
  blockers: string[];
}

export interface AddCartItemInput {
  menuItemId: string;
  /** 1–50, defaults to 1. */
  quantity?: number;
}

export interface CheckoutInput {
  deliveryAddress: string;
  deliveryNotes?: string;
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: string;
  menuItemId: string | null;
  /** Item name as it was when ordered. */
  name: string;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
}

export interface Order {
  id: string;
  customerId: string;
  restaurantId: string;
  courierId: string | null;
  status: OrderStatus;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  deliveryAddress: string;
  deliveryNotes: string | null;
  items: OrderItem[];
  createdAt: IsoDateTime;
  deliveredAt: IsoDateTime | null;
  /** Set when payment captures; a restaurant cannot confirm while this is null. */
  paidAt: IsoDateTime | null;
  cancelledAt: IsoDateTime | null;
}

export interface ListOrdersQuery extends PaginationQuery {
  status?: OrderStatus;
}
