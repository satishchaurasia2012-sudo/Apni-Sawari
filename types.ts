
export enum VehicleType {
  FOUR_WHEELER = 'FOUR_WHEELER',
  AUTO = 'AUTO',
  BATTERY_AUTO = 'BATTERY_AUTO'
}

export enum LeadStatus {
  AVAILABLE = 'AVAILABLE',
  LOCKED = 'LOCKED',
  COMPLETED = 'COMPLETED',
  EXPIRED = 'EXPIRED'
}

export enum LeadType {
  SINGLE = 'SINGLE',
  BULK = 'BULK'
}

export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  DRIVER = 'DRIVER',
  ADMIN = 'ADMIN',
  PARTNER = 'PARTNER',
  STAFF = 'STAFF'
}

export enum LocationType {
  HOME = 'HOME',
  OFFICE = 'OFFICE',
  SHOP = 'SHOP',
  STATION = 'STATION',
  OTHER = 'OTHER'
}

export interface Stop {
  address: string;
  type: LocationType;
}

export interface User {
  id: string;
  phone?: string;
  email?: string;
  name: string;
  role: UserRole;
  walletBalance: number;
  isApproved?: boolean;
  vehicleType?: VehicleType;
  operatingArea?: string;
  selfieUrl?: string;
  vehicleNumber?: string;
}

export interface Lead {
  id: string;
  customerId: string;
  customerPhone: string;
  pickupLocation: string;
  pickupType: LocationType;
  dropLocation: string; 
  dropType: LocationType;
  
  intermediateStops?: Stop[];
  lastLocation?: string;
  lastLocationType?: LocationType;
  
  pickupArea: string;
  dropArea: string;
  vehicleType: VehicleType;
  leadType: LeadType;
  quantity: number;
  generationFee: number;
  unlockFee: number;
  status: LeadStatus;
  createdAt: number;
  lockedAt?: number;
  lockedBy?: string;
  dateTime?: string;
  isConfirmed?: boolean;
  assignedVehicleNumber?: string;
  assignedDriverName?: string;
}

export interface SystemConfig {
  generationFees: Record<VehicleType, number>;
  unlockFeePerVehicle: number;
}
