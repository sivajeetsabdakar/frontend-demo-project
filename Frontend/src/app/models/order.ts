import { OrderItem } from './order-item.model';

export interface Order {
  id: number;
  items: OrderItem[];
  status: string;
  createdDate?: Date | null;
  fulfilledDate?: Date | null; // Nullable Date
}
