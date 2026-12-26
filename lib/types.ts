import type { CropCategory } from "./constants";

export type Role = "user" | "operator" | "admin";
export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";
export type PaymentStatus = "unpaid" | "paid" | "refund_pending";

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  district?: string;
  address?: string;
  farmName?: string;
  isVerified: boolean;
  createdAt?: string;
}

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  isActive: boolean;
  createdAt: string;
}

export interface Batch {
  _id: string;
  cropId: string | { _id: string; name: string; category: string };
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  harvestDate: string;
  totalKg: number;
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Order {
  _id: string;
  batchId: string;
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  buyerName: string;
  buyerEmail: string;
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  tranId: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  valId?: string;
  amount: number;
  currency: string;
  status: "VALID" | "FAILED" | "CANCELLED";
  cardType: string;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
}

export interface PaginatedBatches {
  success: boolean;
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
}

export interface OperatorStats {
  totalBatches: number;
  openBatches: number;
  dispatchedBatches: number;
  deliveredBatches: number;
  cancelledBatches: number;
  totalKgListed: number;
  totalKgAvailable: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalKgSold: number;
  recentOrders: Order[];
}

export interface UserStats {
  totalOrders: number;
  activeOrders: number;
  completedOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  recentOrders: Order[];
}

export interface AdminStats {
  totalUsers: number;
  totalBuyers: number;
  totalOperators: number;
  verifiedOperators: number;
  pendingOperators: number;
  totalCrops: number;
  activeCrops: number;
  totalBatches: number;
  openBatches: number;
  totalOrders: number;
  totalPayments: number;
  totalRevenue: number;
  monthlyRevenue: { month: string; revenue: number }[];
}
