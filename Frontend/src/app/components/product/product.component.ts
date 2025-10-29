import { Component, OnInit } from '@angular/core';
import { ProductService } from '../../services/product.service';
import { Product } from '../../models/product.model';

@Component({
  selector: 'app-product',
  templateUrl: './product.component.html',
  styleUrls: ['./product.component.css'],
})
export class ProductComponent implements OnInit {
  products: Product[] = [];
  newProduct: Product = {
    id: 0,
    name: '',
    price: null,
    stockQuantity: null,
  };

  editedProduct: Product = {
    id: 0,
    name: '',
    price: 0,
    stockQuantity: 0,
  };
  isEditing = false;

  constructor(private productService: ProductService) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.productService.getAllProducts().subscribe(
      (data) => (this.products = data),
      (error) => console.error(error)
    );
  }

  addProduct(productForm: any): void {
    if (productForm.invalid) {
      return; 
    }

    this.productService.addProduct(this.newProduct).subscribe(
      (data) => {
        this.newProduct = {
          id: 0,
          name: '',
          price: null, 
          stockQuantity: null, 
        };
        this.loadProducts();
      },
      (error) => console.error(error)
    );
  }

  editProduct(product: Product): void {
    this.isEditing = true;
    this.editedProduct = { ...product };
  }

  updateProduct(): void {
    this.productService
      .updateProduct(this.editedProduct.id, this.editedProduct)
      .subscribe(
        (data) => {
          const index = this.products.findIndex(
            (product) => product.id === data.id
          );
          if (index !== -1) {
            this.products[index] = data;
          }
          this.cancelEdit();
        },
        (error) => console.error(error)
      );
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editedProduct = { id: 0, name: '', price: 0, stockQuantity: 0 };
  }

  // Delete product by ID
  deleteProduct(id: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.productService.deleteProduct(id).subscribe(
        () => {
          this.products = this.products.filter((product) => product.id !== id);
        },
        (error) => console.error(error)
      );
    }
  }
}
