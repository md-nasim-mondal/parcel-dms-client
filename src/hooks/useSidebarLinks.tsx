/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  Package,
  Truck,
  Users,
  History,
  LayoutGrid,
  BarChart2,
  Settings,
  MapPin,
  ShieldCheck,
  Building2,
  type LucideIcon,
} from "lucide-react";
import { Role, isCustomerRole } from "@/types/user.type";

// Map each role to its route prefix; legacy sender/receiver map to /customer
export const getRoleBasedPathPrefix = (
  userRole: string | undefined
): string => {
  if (!userRole) return "";
  if (isCustomerRole(userRole)) return "/customer";
  switch (userRole) {
    case Role.SUPER_ADMIN:
    case Role.BRANCH_MANAGER:
      return "/admin";
    case Role.DELIVERY_PERSONNEL:
      return "/delivery-personnel";
    default:
      return `/${userRole.toLowerCase()}`;
  }
};

interface NavLink {
  title: string;
  url: string;
  icon: LucideIcon;
  roles: Role[];
}

interface NavLinkGroup {
  title: string;
  links: NavLink[];
}

// This data structure is correct and needs no changes.
export const navLinkGroups: NavLinkGroup[] = [
  {
    title: "Parcels",
    links: [
      {
        title: "Manage All Parcels",
        url: "/manage-parcels",
        icon: Package,
        roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.BRANCH_MANAGER],
      },
      {
        title: "Send a Parcel",
        url: "/book-parcel",
        icon: Truck,
        roles: [Role.CUSTOMER],
      },
      {
        title: "My Shipments",
        url: "/parcels",
        icon: Package,
        roles: [Role.CUSTOMER],
      },
      {
        title: "Incoming Parcels",
        url: "/incoming-parcels",
        icon: Truck,
        roles: [Role.CUSTOMER],
      },
      {
        title: "Delivery History",
        url: "/delivery-history",
        icon: History,
        roles: [Role.CUSTOMER],
      },
    ],
  },
  {
    title: "Account",
    links: [
      {
        title: "Address Book",
        url: "/addresses",
        icon: MapPin,
        roles: [Role.CUSTOMER],
      },
    ],
  },
  {
    title: "Users",
    links: [
      {
        title: "Manage Users",
        url: "/manage-users",
        icon: Users,
        roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.BRANCH_MANAGER],
      },
    ],
  },
  {
    title: "Operations",
    links: [
      {
        title: "Branches & Hubs",
        url: "/branches",
        icon: Building2,
        roles: [Role.SUPER_ADMIN, Role.ADMIN],
      },
      {
        title: "Reports",
        url: "/reports",
        icon: BarChart2,
        roles: [Role.SUPER_ADMIN, Role.ADMIN, Role.BRANCH_MANAGER],
      },
      {
        title: "Settings",
        url: "/settings",
        icon: Settings,
        roles: [Role.SUPER_ADMIN, Role.ADMIN],
      },
      {
        title: "System Oversight",
        url: "/oversight",
        icon: ShieldCheck,
        roles: [Role.SUPER_ADMIN],
      },
    ],
  },
];

/**
 * A custom hook that generates role-based dashboard navigation links.
 * It encapsulates the logic for filtering and creating dynamic URLs.
 */
export function useSidebarLinks() {
  const { user } = useAuth();
  const pathPrefix = getRoleBasedPathPrefix(user?.role);

  const navItems = useMemo(() => {
    const userRole = user?.role;
    if (!userRole) return []; // Return empty array if user/role is not available

    const dashboardPrefix = `${pathPrefix}/dashboard`;

    const addPrefixToUrls = (links: any[]) =>
      links.map((link) => ({
        ...link,
        url: `${dashboardPrefix}${link.url}`,
      }));

    // Group for the main "Dashboard" link, with no title.
    const topGroup = {
      title: "Dashboard",
      links: addPrefixToUrls([
        {
          title: isCustomerRole(userRole) ? "Overview" : "Statistics",
          url: "",
          icon: LayoutGrid,
        },
      ]),
    };

    const effectiveRole = isCustomerRole(userRole) ? Role.CUSTOMER : userRole;

    const filteredGroups = navLinkGroups
      .map((group) => ({
        ...group,
        links: group.links.filter((link) => link.roles.includes(effectiveRole)),
      }))
      .filter((group) => group.links.length > 0)
      .map((group) => ({
        ...group,
        links: addPrefixToUrls(group.links),
      }));

    // Optional: Group for the "Settings" link
    // const bottomGroup = {
    //   title: "",
    //   links: addPrefixToUrls([
    //     { title: "Settings", url: "/settings", icon: Settings },
    //   ]),
    // };

    return [topGroup, ...filteredGroups];
  }, [user?.role, pathPrefix]);

  // A custom hook must return a value.
  return navItems;
}
