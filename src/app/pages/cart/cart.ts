import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

const VALID_PROMO = 'ITSTEP';
const DISCOUNT_RATE = 0.1;

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './cart.html',
  styleUrl: './cart.scss'
})
export class CartComponent implements OnInit {
  cartItems: any[] = [];
  total = 0;
  message = '';

  promoCode = '';
  discountApplied = false;
  promoError = '';

  get finalTotal(): string {
    const t = this.discountApplied ? this.total * (1 - DISCOUNT_RATE) : this.total;
    return t.toFixed(2);
  }

  ngOnInit() {
    this.loadCart();
  }

  loadCart() {
    this.cartItems = JSON.parse(localStorage.getItem('localCart') || '[]');
    this.calculateTotal();
  }

  calculateTotal() {
    this.total = this.cartItems.reduce(
      (sum, item) => sum + (item.price * (item.quantity || 1)), 0
    );
  }

  updateQuantity(item: any, delta: number) {
    const newQty = (item.quantity || 1) + delta;
    if (newQty < 1) {
      this.removeItem(item.id);
      return;
    }
    const stored: any[] = JSON.parse(localStorage.getItem('localCart') || '[]');
    const found = stored.find((x: any) => x.id === item.id);
    if (found) found.quantity = newQty;
    localStorage.setItem('localCart', JSON.stringify(stored));
    this.cartItems = stored;
    this.calculateTotal();
  }

  removeItem(itemId: number) {
    const stored: any[] = JSON.parse(localStorage.getItem('localCart') || '[]');
    const updated = stored.filter((x: any) => x.id !== itemId);
    localStorage.setItem('localCart', JSON.stringify(updated));
    this.cartItems = updated;
    this.calculateTotal();
  }

  applyPromo() {
    this.promoError = '';
    if (this.promoCode.trim().toUpperCase() === VALID_PROMO) {
      this.discountApplied = true;
    } else {
      this.promoError = 'Invalid promo code. Try ITSTEP!';
    }
  }

  checkout() {
    this.message = '🚧 Online checkout will be adding soon!';
  }
}
