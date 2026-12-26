import type { DonationRequest, RequestStatus } from "../../features/donation-requests/requests.types";
import type { FoodCategory } from "../../features/food-categories/categories.types";
import type { FoodListing, ListingFormPayload } from "../../features/food-listings/listings.types";
import type { MeasurementUnit } from "../../features/measurement-units/units.types";
import type { ChatMessage } from "../../features/messages/messages.types";
import type { PickupSchedule, PickupSchedulePayload } from "../../features/pickup-schedules/pickups.types";
import type { AccountStatus, UserAccount } from "../../types/user.types";

const API_BASE = import.meta.env.VITE_API_URL ?? "";
const USE_MOCK = import.meta.env.VITE_USE_MOCK !== "false" && !API_BASE;

let accessToken: string | null = null;
export function setAccessToken(token: string | null) {
  accessToken = token;
}

const sessionListeners = new Set<(message: string) => void>();
export function subscribeSessionInvalidation(listener: (message: string) => void) {
  sessionListeners.add(listener);
  return () => { sessionListeners.delete(listener); };
}

const NOW = Date.now();
const minsFromNow = (m: number) => new Date(NOW + m * 60000).toISOString();
const minsAgo = (m: number) => new Date(NOW - m * 60000).toISOString();
const daysFromNow = (d: number) => new Date(NOW + d * 86400000).toISOString().slice(0, 10);

export const mockStore: {
  accounts: UserAccount[];
  categories: FoodCategory[];
  units: MeasurementUnit[];
  listings: FoodListing[];
  requests: DonationRequest[];
  messages: ChatMessage[];
  pickups: PickupSchedule[];
  listeners: Set<() => void>;
} = {
  accounts: [
    {
      id: 1,
      fullName: "Nadia Mansour",
      email: "admin@foodbridge.org",
      role: "admin",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 45),
      profile: {
        name: "FoodBridge Operations",
        type: "admin",
        phone: "+1 555 0100",
        address: "100 Civic Plaza",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 2,
      fullName: "Karim Haddad",
      email: "bakery@freshoven.com",
      role: "business",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 30),
      profile: {
        name: "Fresh Oven Bakery",
        type: "bakery",
        phone: "+1 555 0142",
        address: "Fresh Oven, Main Street",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 3,
      fullName: "Lina Farouk",
      email: "pickup@hopefoundation.org",
      role: "receiving_organization",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 26),
      profile: {
        name: "Hope Foundation",
        type: "NGO",
        phone: "+1 555 0188",
        address: "42 Oakridge Avenue",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 4,
      fullName: "Marco Rossi",
      email: "kitchen@bistromarigold.com",
      role: "business",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 20),
      profile: {
        name: "Bistro Marigold",
        type: "restaurant",
        phone: "+1 555 0175",
        address: "218 Riverfront Walk",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 5,
      fullName: "Hannah Brooks",
      email: "care@sunrisecare.org",
      role: "receiving_organization",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 18),
      profile: {
        name: "Sunrise Elderly Care Home",
        type: "elderly_care_home",
        phone: "+1 555 0164",
        address: "77 Maplewood Lane",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 6,
      fullName: "Tariq Al-Sayed",
      email: "manager@greenmarketcoop.com",
      role: "business",
      accountStatus: "active",
      createdAt: minsAgo(60 * 24 * 14),
      profile: {
        name: "GreenMarket Co-op",
        type: "supermarket",
        phone: "+1 555 0192",
        address: "510 Hawthorne Boulevard",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 7,
      fullName: "Sara Ahmad",
      email: "sara@cedarorphanage.org",
      role: "receiving_organization",
      accountStatus: "pending",
      createdAt: minsAgo(90),
      profile: {
        name: "Cedar Orphanage",
        type: "orphanage",
        phone: "+1 555 0131",
        address: "19 Cedar Street",
        city: "Portland",
        country: "United States",
      },
    },
    {
      id: 8,
      fullName: "Daniel Cho",
      email: "owner@cornerstonegrocer.com",
      role: "business",
      accountStatus: "deactivated",
      statusReason: "Business closed for seasonal renovation; reactivate upon reopening.",
      createdAt: minsAgo(60 * 24 * 40),
      profile: {
        name: "Cornerstone Grocer",
        type: "supermarket",
        phone: "+1 555 0119",
        address: "88 Pinehurst Road",
        city: "Portland",
        country: "United States",
      },
    },
  ],
  categories: [
    { id: 1, name: "Bakery", description: "Bread, pastries, and baked goods" },
    { id: 2, name: "Prepared meals", description: "Packaged kitchen meals and trays" },
    { id: 3, name: "Produce", description: "Fresh fruit and vegetables" },
    { id: 4, name: "Dairy", description: "Milk, yogurt, and chilled dairy" },
    { id: 5, name: "Packaged goods", description: "Sealed dry pantry items" },
  ],
  units: [
    { id: 1, name: "Packages", symbol: "packages" },
    { id: 2, name: "Portions", symbol: "portions" },
    { id: 3, name: "Crates", symbol: "crates" },
    { id: 4, name: "Cartons", symbol: "cartons" },
    { id: 5, name: "Kilograms", symbol: "kg" },
  ],
  listings: [
    {
      id: 101,
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      foodName: "Bread packages",
      category: "Bakery",
      description: "Fresh and packaged assorted sourdough and whole-wheat loaves baked today.",
      totalQuantity: 30,
      reservedQuantity: 0,
      collectedQuantity: 0,
      unit: "packages",
      condition: "Fresh and packaged",
      collectionDeadline: minsFromNow(115),
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Use the side bakery entrance and ring the delivery bell.",
      storageInfo: "Store in a dry place",
      allergenInfo: "Contains wheat",
      expiryDate: daysFromNow(2),
      status: "available",
      createdAt: minsAgo(110),
    },
    {
      id: 102,
      businessId: 4,
      businessName: "Bistro Marigold",
      foodName: "Roasted vegetable pasta trays",
      category: "Prepared meals",
      description: "Foil-sealed catering trays of penne with seasonal roasted vegetables.",
      totalQuantity: 22,
      reservedQuantity: 10,
      collectedQuantity: 0,
      unit: "portions",
      condition: "Chilled and sealed",
      collectionDeadline: minsFromNow(140),
      pickupAddress: "218 Riverfront Walk",
      pickupInstructions: "Ask for the evening kitchen lead at the back prep door.",
      storageInfo: "Keep refrigerated below 4 C",
      allergenInfo: "Contains wheat; may contain dairy",
      expiryDate: daysFromNow(1),
      status: "available",
      createdAt: minsAgo(150),
    },
    {
      id: 103,
      businessId: 6,
      businessName: "GreenMarket Co-op",
      foodName: "Crisp apples and citrus crates",
      category: "Produce",
      description: "Surplus orchard apples and navel oranges sorted into sturdy wooden crates.",
      totalQuantity: 18,
      reservedQuantity: 0,
      collectedQuantity: 0,
      unit: "crates",
      condition: "Fresh whole produce",
      collectionDeadline: minsFromNow(260),
      pickupAddress: "510 Hawthorne Boulevard",
      pickupInstructions: "Check in at the produce loading dock before 9:30 PM.",
      storageInfo: "Keep in a cool dry room",
      allergenInfo: "None",
      expiryDate: daysFromNow(5),
      status: "available",
      createdAt: minsAgo(180),
    },
    {
      id: 104,
      businessId: 6,
      businessName: "GreenMarket Co-op",
      foodName: "Plain yogurt and milk cartons",
      category: "Dairy",
      description: "Unopened 1L whole milk cartons and plain yogurt tubs.",
      totalQuantity: 24,
      reservedQuantity: 24,
      collectedQuantity: 0,
      unit: "cartons",
      condition: "Refrigerated, unopened",
      collectionDeadline: minsFromNow(210),
      pickupAddress: "510 Hawthorne Boulevard",
      pickupInstructions: "Bring insulated cool bags to the side receiving bay.",
      storageInfo: "Refrigerate immediately at 2-4 C",
      allergenInfo: "Contains milk",
      expiryDate: daysFromNow(1),
      status: "fully_reserved",
      createdAt: minsAgo(240),
    },
    {
      id: 105,
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      foodName: "Morning pastry trays",
      category: "Bakery",
      description: "Boxed cinnamon rolls and croissants from this morning.",
      totalQuantity: 16,
      reservedQuantity: 0,
      collectedQuantity: 16,
      unit: "boxes",
      condition: "Fresh and boxed",
      collectionDeadline: minsAgo(60),
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Front counter pickup.",
      storageInfo: "Store in a dry place",
      allergenInfo: "Contains wheat, eggs, milk",
      expiryDate: daysFromNow(1),
      status: "completed",
      createdAt: minsAgo(480),
    },
    {
      id: 106,
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      foodName: "Seeded sandwich rolls",
      category: "Bakery",
      description: "Unsold afternoon sandwich rolls.",
      totalQuantity: 12,
      reservedQuantity: 0,
      collectedQuantity: 0,
      unit: "bags",
      condition: "Fresh",
      collectionDeadline: minsAgo(45),
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Side bakery door.",
      storageInfo: "Store in a dry place",
      allergenInfo: "Contains wheat, sesame",
      expiryDate: daysFromNow(1),
      status: "expired",
      createdAt: minsAgo(600),
    },
  ],
  requests: [
    {
      id: 201,
      listingId: 101,
      foodName: "Bread packages",
      category: "Bakery",
      unit: "packages",
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Use the side bakery entrance and ring the delivery bell.",
      collectionDeadline: minsFromNow(115),
      organizationId: 3,
      organizationName: "Hope Foundation",
      organizationType: "NGO",
      requestedQuantity: 20,
      status: "pending",
      businessConfirmed: false,
      organizationConfirmed: false,
      createdAt: minsAgo(45),
    },
    {
      id: 202,
      listingId: 102,
      foodName: "Roasted vegetable pasta trays",
      category: "Prepared meals",
      unit: "portions",
      businessId: 4,
      businessName: "Bistro Marigold",
      pickupAddress: "218 Riverfront Walk",
      pickupInstructions: "Ask for the evening kitchen lead at the back prep door.",
      collectionDeadline: minsFromNow(140),
      organizationId: 3,
      organizationName: "Hope Foundation",
      organizationType: "NGO",
      requestedQuantity: 10,
      status: "approved",
      businessConfirmed: true,
      organizationConfirmed: false,
      createdAt: minsAgo(120),
    },
    {
      id: 203,
      listingId: 104,
      foodName: "Plain yogurt and milk cartons",
      category: "Dairy",
      unit: "cartons",
      businessId: 6,
      businessName: "GreenMarket Co-op",
      pickupAddress: "510 Hawthorne Boulevard",
      pickupInstructions: "Bring insulated cool bags to the side receiving bay.",
      collectionDeadline: minsFromNow(210),
      organizationId: 5,
      organizationName: "Sunrise Elderly Care Home",
      organizationType: "elderly_care_home",
      requestedQuantity: 24,
      status: "approved",
      businessConfirmed: false,
      organizationConfirmed: false,
      createdAt: minsAgo(160),
    },
    {
      id: 204,
      listingId: 105,
      foodName: "Morning pastry trays",
      category: "Bakery",
      unit: "boxes",
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Front counter pickup.",
      collectionDeadline: minsAgo(60),
      organizationId: 3,
      organizationName: "Hope Foundation",
      organizationType: "NGO",
      requestedQuantity: 16,
      status: "collected",
      businessConfirmed: true,
      organizationConfirmed: true,
      collectedAt: minsAgo(75),
      createdAt: minsAgo(420),
    },
    {
      id: 205,
      listingId: 103,
      foodName: "Crisp apples and citrus crates",
      category: "Produce",
      unit: "crates",
      businessId: 6,
      businessName: "GreenMarket Co-op",
      pickupAddress: "510 Hawthorne Boulevard",
      pickupInstructions: "Check in at the produce loading dock before 9:30 PM.",
      collectionDeadline: minsFromNow(260),
      organizationId: 3,
      organizationName: "Hope Foundation",
      organizationType: "NGO",
      requestedQuantity: 8,
      status: "cancelled",
      decisionReason: "Volunteer van unavailable for produce dock window.",
      businessConfirmed: false,
      organizationConfirmed: false,
      createdAt: minsAgo(200),
    },
    {
      id: 206,
      listingId: 106,
      foodName: "Seeded sandwich rolls",
      category: "Bakery",
      unit: "bags",
      businessId: 2,
      businessName: "Fresh Oven Bakery",
      pickupAddress: "Fresh Oven, Main Street",
      pickupInstructions: "Side bakery door.",
      collectionDeadline: minsAgo(45),
      organizationId: 5,
      organizationName: "Sunrise Elderly Care Home",
      organizationType: "elderly_care_home",
      requestedQuantity: 12,
      status: "not_collected",
      decisionReason: "Pickup window closed before arrival.",
      businessConfirmed: false,
      organizationConfirmed: false,
      createdAt: minsAgo(500),
    },
  ],
  messages: [
    {
      id: 301,
      requestId: 201,
      senderId: 3,
      senderName: "Lina Farouk (Hope Foundation)",
      senderRole: "receiving_organization",
      body: "Hello Fresh Oven team, our driver can arrive at Main Street around 7:15 PM for the 20 bread packages.",
      createdAt: minsAgo(40),
    },
    {
      id: 302,
      requestId: 201,
      senderId: 2,
      senderName: "Karim Haddad (Fresh Oven Bakery)",
      senderRole: "business",
      body: "7:15 PM works well. We have the 20 packages packed in two kraft crates by the side door.",
      createdAt: minsAgo(28),
    },
    {
      id: 303,
      requestId: 202,
      senderId: 4,
      senderName: "Marco Rossi (Bistro Marigold)",
      senderRole: "business",
      body: "Your 10 pasta trays are labeled for Hope Foundation in the walk-in chiller.",
      createdAt: minsAgo(65),
    },
    {
      id: 304,
      requestId: 204,
      senderId: 3,
      senderName: "Lina Farouk (Hope Foundation)",
      senderRole: "receiving_organization",
      body: "Thank you! Everything was packed neatly and distributed to two shelters.",
      createdAt: minsAgo(76),
    },
  ],
  pickups: [
    {
      id: 401,
      requestId: 202,
      foodName: "Roasted vegetable pasta trays",
      requestedQuantity: 10,
      unit: "portions",
      businessName: "Bistro Marigold",
      organizationName: "Hope Foundation",
      pickupAddress: "218 Riverfront Walk",
      pickupInstructions: "Ask for the evening kitchen lead at the back prep door.",
      scheduledDate: daysFromNow(0),
      timeWindowStart: "19:00",
      timeWindowEnd: "20:00",
      collectionDeadline: minsFromNow(140),
      status: "scheduled",
      notes: "Bring insulated carrier.",
    },
    {
      id: 402,
      requestId: 203,
      foodName: "Plain yogurt and milk cartons",
      requestedQuantity: 24,
      unit: "cartons",
      businessName: "GreenMarket Co-op",
      organizationName: "Sunrise Elderly Care Home",
      pickupAddress: "510 Hawthorne Boulevard",
      pickupInstructions: "Bring insulated cool bags to the side receiving bay.",
      scheduledDate: daysFromNow(0),
      timeWindowStart: "19:30",
      timeWindowEnd: "20:30",
      collectionDeadline: minsFromNow(210),
      status: "scheduled",
    },
  ],
  listeners: new Set(),
};

export function notifyMockStore() {
  mockStore.listeners.forEach((cb) => cb());
}

export function subscribeMockStore(cb: () => void): () => void {
  mockStore.listeners.add(cb);
  return () => {
    mockStore.listeners.delete(cb);
  };
}

export function isUsingMockApi(): boolean {
  return USE_MOCK;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {}
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const requestToken = accessToken;
  if (requestToken) {
    headers.set("Authorization", `Bearer ${requestToken}`);
  }

  const res = await fetch(`${API_BASE}/api${path}`, {
    ...init,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    let code: string | undefined;
    try {
      const payload = (await res.json()) as { message?: string; details?: { code?: string } };
      if (payload.message) message = payload.message;
      code = payload.details?.code;
    } catch {
      // ignore non-json
    }
    // Ignore stale responses from a previous session and ordinary role denials.
    if (requestToken && requestToken === accessToken && !path.startsWith("/auth/") &&
        (res.status === 401 || (res.status === 403 &&
          (code === "ACCOUNT_INACTIVE" || code === "SESSION_PERMISSIONS_CHANGED")))) {
      setAccessToken(null);
      sessionListeners.forEach(listener => listener(message));
    }
    throw new Error(message);
  }
  return (await res.json()) as T;
}

// Helper mutations on mockStore used by *.api.ts when USE_MOCK is true
export const mockMutations = {
  updateAccountStatus(id: number, status: AccountStatus, reason?: string): UserAccount {
    let updated: UserAccount | undefined;
    mockStore.accounts = mockStore.accounts.map((acc) => {
      if (acc.id !== id) return acc;
      updated = { ...acc, accountStatus: status, statusReason: reason };
      return updated;
    });
    if (!updated) throw new Error("Account not found.");
    notifyMockStore();
    return updated;
  },
  createListing(business: UserAccount, payload: ListingFormPayload): FoodListing {
    const id = Math.max(100, ...mockStore.listings.map((l) => l.id)) + 1;
    const item: FoodListing = {
      id,
      businessId: business.id,
      businessName: business.profile.name,
      ...payload,
      reservedQuantity: 0,
      collectedQuantity: 0,
      status: "available",
      createdAt: new Date().toISOString(),
    };
    mockStore.listings = [item, ...mockStore.listings];
    notifyMockStore();
    return item;
  },
  updateListing(id: number, payload: ListingFormPayload): FoodListing {
    let updated: FoodListing | undefined;
    mockStore.listings = mockStore.listings.map((l) => {
      if (l.id !== id) return l;
      updated = { ...l, ...payload };
      return updated;
    });
    if (!updated) throw new Error("Listing not found.");
    notifyMockStore();
    return updated;
  },
  closeListing(id: number) {
    mockStore.listings = mockStore.listings.map((l) =>
      l.id === id ? { ...l, status: "closed" } : l
    );
    notifyMockStore();
  },
  removeListing(id: number) {
    mockStore.listings = mockStore.listings.filter((l) => l.id !== id);
    notifyMockStore();
  },
  createRequest(org: UserAccount, listingId: number, requestedQuantity: number): DonationRequest {
    const listing = mockStore.listings.find((l) => l.id === listingId);
    if (!listing) throw new Error("Listing not found.");
    const avail = listing.totalQuantity - listing.reservedQuantity - listing.collectedQuantity;
    if (requestedQuantity > avail) throw new Error(`Only ${avail} ${listing.unit} available.`);
    const id = Math.max(200, ...mockStore.requests.map((r) => r.id)) + 1;
    const req: DonationRequest = {
      id,
      listingId: listing.id,
      foodName: listing.foodName,
      category: listing.category,
      unit: listing.unit,
      businessId: listing.businessId,
      businessName: listing.businessName,
      pickupAddress: listing.pickupAddress,
      pickupInstructions: listing.pickupInstructions,
      collectionDeadline: listing.collectionDeadline,
      organizationId: org.id,
      organizationName: org.profile.name,
      organizationType: org.profile.type,
      requestedQuantity,
      status: "pending",
      businessConfirmed: false,
      organizationConfirmed: false,
      createdAt: new Date().toISOString(),
    };
    mockStore.requests = [req, ...mockStore.requests];
    notifyMockStore();
    return req;
  },
  setRequestStatus(requestId: number, status: RequestStatus, reason?: string) {
    const req = mockStore.requests.find((r) => r.id === requestId);
    if (!req) throw new Error("Request not found.");
    if (status === "approved") {
      const listing = mockStore.listings.find((l) => l.id === req.listingId);
      if (!listing) throw new Error("Listing not found.");
      const avail = listing.totalQuantity - listing.reservedQuantity - listing.collectedQuantity;
      if (req.requestedQuantity > avail) {
        throw new Error(`Cannot approve: only ${avail} ${listing.unit} left.`);
      }
      const nextRes = listing.reservedQuantity + req.requestedQuantity;
      const rem = listing.totalQuantity - nextRes - listing.collectedQuantity;
      mockStore.listings = mockStore.listings.map((l) =>
        l.id === listing.id
          ? { ...l, reservedQuantity: nextRes, status: rem <= 0 ? "fully_reserved" : l.status }
          : l
      );
      mockStore.pickups = [
        {
          id: Math.max(400, ...mockStore.pickups.map((p) => p.id)) + 1,
          requestId: req.id,
          foodName: req.foodName,
          requestedQuantity: req.requestedQuantity,
          unit: req.unit,
          businessName: req.businessName,
          organizationName: req.organizationName,
          pickupAddress: req.pickupAddress,
          pickupInstructions: req.pickupInstructions,
          scheduledDate: new Date().toISOString().slice(0, 10),
          timeWindowStart: "19:00",
          timeWindowEnd: "20:00",
          collectionDeadline: req.collectionDeadline,
          status: "scheduled",
        },
        ...mockStore.pickups,
      ];
    }
    if (status === "not_collected" && req.status === "approved") {
      mockStore.listings = mockStore.listings.map((l) =>
        l.id === req.listingId
          ? {
              ...l,
              reservedQuantity: Math.max(0, l.reservedQuantity - req.requestedQuantity),
              status: l.status === "fully_reserved" ? "available" : l.status,
            }
          : l
      );
    }
    mockStore.requests = mockStore.requests.map((r) =>
      r.id === requestId ? { ...r, status, decisionReason: reason ?? r.decisionReason } : r
    );
    notifyMockStore();
  },
  confirmCollection(requestId: number, side: "business" | "receiving_organization"): DonationRequest {
    const target = mockStore.requests.find((r) => r.id === requestId);
    if (!target) throw new Error("Request not found.");
    const updated: DonationRequest = {
      ...target,
      businessConfirmed: side === "business" ? true : target.businessConfirmed,
      organizationConfirmed:
        side === "receiving_organization" ? true : target.organizationConfirmed,
    };
    if (updated.businessConfirmed && updated.organizationConfirmed) {
      updated.status = "collected";
      updated.collectedAt = new Date().toISOString();
      mockStore.listings = mockStore.listings.map((l) => {
        if (l.id !== updated.listingId) return l;
        const nextRes = Math.max(0, l.reservedQuantity - updated.requestedQuantity);
        const nextColl = l.collectedQuantity + updated.requestedQuantity;
        const done = nextColl >= l.totalQuantity || (nextRes === 0 && l.totalQuantity - nextColl <= 0);
        return {
          ...l,
          reservedQuantity: nextRes,
          collectedQuantity: nextColl,
          status: done ? "completed" : l.status,
        };
      });
      mockStore.pickups = mockStore.pickups.map((p) =>
        p.requestId === requestId ? { ...p, status: "completed" } : p
      );
    }
    mockStore.requests = mockStore.requests.map((r) => (r.id === requestId ? updated : r));
    notifyMockStore();
    return updated;
  },
  upsertPickup(payload: PickupSchedulePayload) {
    const existing = mockStore.pickups.find((p) => p.requestId === payload.requestId);
    if (existing) {
      mockStore.pickups = mockStore.pickups.map((p) =>
        p.requestId === payload.requestId
          ? {
              ...p,
              scheduledDate: payload.scheduledDate,
              timeWindowStart: payload.timeWindowStart,
              timeWindowEnd: payload.timeWindowEnd,
              notes: payload.notes,
              status: "rescheduled",
            }
          : p
      );
    }
    notifyMockStore();
  },
  sendMessage(requestId: number, sender: UserAccount, body: string) {
    const id = Math.max(300, ...mockStore.messages.map((m) => m.id)) + 1;
    mockStore.messages = [
      ...mockStore.messages,
      {
        id,
        requestId,
        senderId: sender.id,
        senderName: `${sender.fullName} (${sender.profile.name})`,
        senderRole: sender.role,
        body,
        createdAt: new Date().toISOString(),
      },
    ];
    notifyMockStore();
  },
};
