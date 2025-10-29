import { Component, OnInit } from '@angular/core';
import { OrderService } from '../../services/order.service';
import { OrderItem } from '../../models/order-item.model';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';
import { Order } from '../../models/order';

@Component({
  selector: 'app-order',
  templateUrl: './order.component.html',
  styleUrls: ['./order.component.css'],
})
export class OrderComponent implements OnInit {
  orderItems: OrderItem[] = [{ productId: '', quantity: null }];
  products: Product[] = []; 
  errorMessage: string = '';
  successMessage: string = '';
  loading: boolean = false;
  orders: Order[] = [];
  cancellationMessage: string = '';

  constructor(
    private productService: ProductService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadOrders();
  }

  loadOrders(): void {
    this.orderService.getAllOrders().subscribe(
      (data) => (this.orders = data),
      (error) => console.error(error)
    );
  }

  // Fetch products from the productService
  loadProducts(): void {
    this.productService.getAllProducts().subscribe(
      (data) => {
        this.products = data; 
      },
      (error) => {
        console.error('Error fetching products:', error);
        this.errorMessage = 'Failed to load products';
      }
    );
  }

  // Add a new item to the order
  addNewItem(): void {
    this.orderItems.push({ productId: '', quantity: null });
  }

  // Remove an item from the order
  removeItem(index: number): void {
    if (this.orderItems.length > 1) {
      this.orderItems.splice(index, 1);
    }
  }

  // Place the order
  placeOrder(): void {
    for (const item of this.orderItems) {
      if (!item.productId || !item.quantity) {
        this.errorMessage = 'Please provide both Product ID and Quantity.';
        return; 
      }
    }

    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.orders = [
      {
        id: 0,
        items: this.orderItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),

        status: 'Pending Fulfillment', 
      },
    ];

    // Place the order via the orderService
    this.orderService.placeOrder(this.orderItems).subscribe(
      (order: Order) => {
        this.loading = false;
        this.successMessage = 'Order placed successfully!';
        this.orders.push(order);
        this.cancellationMessage = '';

        // Update the quantities in the local products array
        this.updateProductQuantities(this.orderItems);
        
        // Reload orders
        this.loadOrders();
        
        // Reset the order form
        this.orderItems = [{ productId: '', quantity: null }];
      },
      (error) => {
        this.loading = false;
        if (error.status === 500) {
          this.errorMessage = 'Insufficient stock for one or more products.';
          this.orders[0].status = 'out of stock';
        } else {
          this.errorMessage =
            'An error occurred while placing the order. Please try again later.';
          this.orders[0].status = 'failed';
        }
        this.successMessage = '';
      }
    );
  }

  // Cancel the order
  cancelOrder(orderId: number): void {
    this.orderService.cancelOrder(orderId).subscribe(
      (response: any) => {
        if (response.success) {
          this.cancellationMessage = 'Order canceled successfully.';
          this.loadOrders();
        }
      },
      (error) => {
        this.cancellationMessage = "Can't cancel, order is already Fulfilled.";
      }
    );
  }

  getStock(product: any): number {
    const stock = product.stockQuantity || product.quantityInStock || product.quantity || product.stock || product.inventory || 0;
    return stock;
  }

updateProductQuantities(orderItems: any[]): void {
  orderItems.forEach(orderItem => {
    if (orderItem.productId && orderItem.quantity) {
      const product = this.products.find(p => p.id == orderItem.productId);
      if (product) {
        const currentStock = product.stockQuantity || 0;
        // Update the stockQuantity
        product.stockQuantity = Math.max(0, currentStock - orderItem.quantity);
      }
    }
  });
}
}
