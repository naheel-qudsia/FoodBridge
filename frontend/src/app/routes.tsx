
import type { UserAccount, UserRole } from "../types/user.types";

export type ActiveUserRole = Exclude<UserRole, "user">;

export type NavIconKey =
  | "dashboard"
  | "listings"
  | "browse"
  | "requests"
  | "pickups"
  | "messages"
  | "history"
  | "accounts"
  | "profile"
  | "settings";

export interface RouteDefinition {
  path: string;
  title: string;
  description: string;
  allowedRoles: ActiveUserRole[];
  navLabel?: string;
  icon?: NavIconKey;
  showInNav?: boolean;
}

export const ROLE_HOME_ROUTES: Record<ActiveUserRole, string> = {
  admin: "/admin",
  business: "/business",
  receiving_organization: "/organization",
};

export const PUBLIC_ROUTES = ["/login", "/register"] as const;

export const APP_ROUTES: RouteDefinition[] = [
<<<<<<< ours
  // ==========================================
  // ADMIN ROUTES
  // ==========================================

=======

  // Admin routes
>>>>>>> theirs
  {
    path: "/admin",
    title: "Admin Dashboard",
    description: "Monitor platform accounts, activity, and coordination.",
    allowedRoles: ["admin"],
    navLabel: "Dashboard",
    icon: "dashboard",
    showInNav: true,
  },
  {
    path: "/admin/accounts",
    title: "Manage Accounts",
    description:
      "Review businesses and receiving organizations across FoodBridge.",
    allowedRoles: ["admin"],
    navLabel: "Accounts",
    icon: "accounts",
    showInNav: true,
  },
  {
    path: "/admin/listings",
    title: "Food Listing Monitor",
    description:
      "Monitor food donations and moderate inappropriate or invalid listings.",
    allowedRoles: ["admin"],
    navLabel: "Food Listings",
    icon: "listings",
    showInNav: true,
  },
  {
    path: "/admin/messages",
    title: "Monitored Messages",
    description:
      "Review platform communication when moderation is needed.",
    allowedRoles: ["admin"],
    navLabel: "Messages",
    icon: "messages",
    showInNav: true,
  },

<<<<<<< ours
  // ==========================================
  // BUSINESS ROUTES
  // ==========================================

=======
  {path:"/admin/audit",title:"Audit Log",description:"Review recorded administrative actions.",allowedRoles:["admin"],navLabel:"Audit Log",icon:"settings",showInNav:true},

  // Business routes
>>>>>>> theirs
  {
    path: "/business",
    title: "Business Dashboard",
    description:
      "Manage your surplus food listings and evening pickups.",
    allowedRoles: ["business"],
    navLabel: "Dashboard",
    icon: "dashboard",
    showInNav: true,
  },
  {
    path: "/business/listings",
    title: "My Food Listings",
    description:
      "Publish and update available surplus food donations.",
    allowedRoles: ["business"],
    navLabel: "My Listings",
    icon: "listings",
    showInNav: true,
  },
  {
    path: "/business/requests",
    title: "Incoming Requests",
    description:
      "Approve or decline donation requests from organizations.",
    allowedRoles: ["business"],
    navLabel: "Incoming Requests",
    icon: "requests",
    showInNav: true,
  },
  {
    path: "/business/pickups",
    title: "Pickup Schedules",
    description:
      "Coordinate handover windows and confirm collections.",
    allowedRoles: ["business"],
    navLabel: "Pickups",
    icon: "pickups",
    showInNav: true,
  },
  {
    path: "/business/history",
    title: "Collection History",
    description: "Review completed donations and collection confirmations.",
    allowedRoles: ["business"],
    navLabel: "Collection History",
    icon: "history",
    showInNav: true,
  },
  {
    path: "/business/messages",
    title: "Messages",
    description:
      "Chat with receiving organizations about active requests.",
    allowedRoles: ["business"],
    navLabel: "Messages",
    icon: "messages",
    showInNav: true,
  },
  {
    path: "/business/profile",
    title: "Business Profile",
    description:
      "Update your business name, type, address, and contact info.",
    allowedRoles: ["business"],
    navLabel: "Business Profile",
    icon: "profile",
    showInNav: true,
  },

  // ==========================================
  // RECEIVING ORGANIZATION ROUTES
  // ==========================================

  {
    path: "/organization",
    title: "Organization Dashboard",
    description:
      "Discover surplus food donations and track your pickups.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Dashboard",
    icon: "dashboard",
    showInNav: true,
  },
  {
    path: "/organization/browse",
    title: "Browse Food Listings",
    description:
      "Find fresh surplus food available near you.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Browse Listings",
    icon: "browse",
    showInNav: true,
  },
  {
    path: "/organization/requests",
    title: "My Requests",
    description:
      "Track pending, approved, and collected donation requests.",
    allowedRoles: ["receiving_organization"],
    navLabel: "My Requests",
    icon: "requests",
    showInNav: true,
  },
  {
    path: "/organization/pickups",
    title: "Pickup Schedules",
    description:
      "View upcoming pickups and confirm received donations.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Pickups",
    icon: "pickups",
    showInNav: true,
  },
  {
    path: "/organization/history",
    title: "Collection History",
    description: "Review completed donations and collection confirmations.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Collection History",
    icon: "history",
    showInNav: true,
  },
  {
    path: "/organization/messages",
    title: "Messages",
    description:
      "Coordinate pickup details with donating businesses.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Messages",
    icon: "messages",
    showInNav: true,
  },
  {
    path: "/organization/profile",
    title: "Organization Profile",
    description:
      "Update your organization name, type, address, and contact info.",
    allowedRoles: ["receiving_organization"],
    navLabel: "Organization Profile",
    icon: "profile",
    showInNav: true,
  },

<<<<<<< ours
  // ==========================================
  // SHARED AUTHENTICATED ACCOUNT ROUTE
  // ==========================================

=======
  ...([ ["/business/food-needs", "Food Needs", "business"], ["/organization/food-needs", "Request Food", "receiving_organization"] ] as const).map(([path,title,role]): RouteDefinition => ({path,title,description:"Connect food needs with donating businesses.",allowedRoles:[role],navLabel:title,icon:"requests",showInNav:true})),
  // Shared authenticated account route (all completed active roles)
>>>>>>> theirs
  {
    path: "/profile",
    title: "Account Settings",
    description:
      "View your personal account details and sign-in method.",
    allowedRoles: ["admin", "business", "receiving_organization"],
    navLabel: "Account Settings",
    icon: "settings",
    showInNav: true,
  },
];

export function isActiveRole(role: UserRole): role is ActiveUserRole {
  return (
    role === "admin" ||
    role === "business" ||
    role === "receiving_organization"
  );
}

export function normalizePath(path: string): string {
  const clean = path.split("?")[0]?.split("#")[0] ?? "/";

  if (clean.length > 1 && clean.endsWith("/")) {
    return clean.slice(0, -1);
  }

  return clean || "/";
}

export function getHomeRouteForRole(role: UserRole): string {
  if (isActiveRole(role)) {
    return ROLE_HOME_ROUTES[role];
  }

  return "/complete-profile";
}

export function getRouteDefinition(
  path: string
): RouteDefinition | undefined {
  const normalized = normalizePath(path);

  return APP_ROUTES.find((route) => route.path === normalized);
}

export function getNavItemsForRole(
  role: UserRole
): RouteDefinition[] {
  if (!isActiveRole(role)) {
    return [];
  }

  return APP_ROUTES.filter(
    (route) =>
      route.showInNav && route.allowedRoles.includes(role)
  );
}

export function canAccessRoute(
  user: UserAccount | null,
  route: RouteDefinition
): boolean {
  if (!user) return false;
  if (user.accountStatus !== "active") return false;
  if (!user.profileCompleted || !isActiveRole(user.role)) {
    return false;
  }

  return route.allowedRoles.includes(user.role);
}

export interface RouteResolution {
  path: string;
  redirect: boolean;
  status: "public" | "onboarding" | "allowed" | "forbidden";
  route?: RouteDefinition;
}

/**
 * Resolves the requested URL against authentication, profile completion,
 * account status, and role permissions.
 */
export function resolveRouteAccess(
  requestedPath: string,
  user: UserAccount | null
): RouteResolution {
  const path = normalizePath(requestedPath);

  // Unauthenticated or deactivated visitors can only access public auth pages.
  if (!user || user.accountStatus === "deactivated") {
<<<<<<< ours
    if (path === "/") {
      return {
        path: "/",
        redirect: false,
        status: "public",
      };
    }

=======
    if (!user && path === "/") return {path:"/",redirect:false,status:"public"};
>>>>>>> theirs
    if (path === "/register") {
      return {
        path: "/register",
        redirect: false,
        status: "public",
      };
    }

    return {
      path: "/login",
      redirect: path !== "/login",
      status: "public",
    };
  }

  // Accounts that have not completed Step 2 are pinned to /complete-profile.
  if (!user.profileCompleted || !isActiveRole(user.role)) {
    return {
      path: "/complete-profile",
      redirect: path !== "/complete-profile",
      status: "onboarding",
    };
  }

  // Any non-active completed account cannot enter dashboards.
  if (user.accountStatus !== "active") {
    return {
      path: "/login",
      redirect: path !== "/login",
      status: "public",
    };
  }

  const homePath = ROLE_HOME_ROUTES[user.role];

  // Redirect active users away from auth/onboarding/alias routes.
  if (
    path === "/" ||
    path === "/login" ||
    path === "/register" ||
    path === "/complete-profile" ||
    path === "/pending-approval" ||
    path === "/dashboard"
  ) {
    return {
      path: homePath,
      redirect: path !== homePath,
      status: "allowed",
      route: getRouteDefinition(homePath),
    };
  }

  const matched = getRouteDefinition(path);

  if (!matched) {
    return {
      path: homePath,
      redirect: true,
      status: "allowed",
      route: getRouteDefinition(homePath),
    };
  }

  if (!canAccessRoute(user, matched)) {
    return {
      path,
      redirect: false,
      status: "forbidden",
      route: matched,
    };
  }

  return {
    path,
    redirect: false,
    status: "allowed",
    route: matched,
  };
}
