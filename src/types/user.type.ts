export const Role = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  BRANCH_MANAGER: "branch_manager",
  CUSTOMER: "customer",
  SENDER: "sender",
  RECEIVER: "receiver",
  DELIVERY_PERSONNEL: "delivery_personnel",
} as const

export type Role = (typeof Role)[keyof typeof Role];

export const isCustomerRole = (r?: string): boolean =>
  r === Role.CUSTOMER || r === Role.SENDER || r === Role.RECEIVER;

export interface ISavedAddress {
  _id?: string;
  label: string;
  address: string;
  district?: string;
  city?: string;
  area?: string;
  postalCode?: string;
  contactName?: string;
  contactPhone?: string;
  isDefault?: boolean;
}

export const IsActive = {
  ACTIVE: "active",
  INACTIVE: "inactive",
  BLOCKED: "blocked",
} as const;

export type IsActive = (typeof IsActive)[keyof typeof IsActive];

export interface IUser {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  defaultAddress?: string;
  branch?: string;
  savedAddresses?: ISavedAddress[];
  phone?: string;
  picture?: string;
  role: Role;
  isVerified?: boolean;
  isActive?: IsActive;
  isDeleted?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export type IUserParams = Partial<Omit<IUser, "isActive" | "role">> & {
  searchTerm?: string;
  page?: number;
  limit?: number;
  sort?: string;
  isActive?: IsActive[];
  role?: Role[];
};
