export type UserRole = "admin" | "customer";

export interface UserAddress {
  street: string;
  number: string;
  city: string;
  state: string;
  neighborhood: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  address: UserAddress;
}

export interface GetUsersResponse {
  users: User[];
}
