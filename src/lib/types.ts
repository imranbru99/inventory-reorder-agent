export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  notifyOnReorder: boolean;
  role: string;
  permissions: string[];
};
