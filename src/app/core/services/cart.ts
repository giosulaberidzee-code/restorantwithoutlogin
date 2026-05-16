import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private apiUrl = 'https://restaurantapi.stepacademy.ge/api';

  constructor(private http: HttpClient ) {}

  getCart(): Observable<Cart> {
    return this.http.get<Cart>(`${this.apiUrl}/cart`);
  }

  addToCart(productId: number, quantity: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/cart/add-to-cart`, { productId, quantity });
  }

  editQuantity(productId: number, quantity: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/cart/edit-quantity`, { productId, quantity });
  }

  removeFromCart(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/cart/remove-from-cart/${productId}`);
  }

  checkout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/cart/checkout`, {});
  }
}