import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'https://restaurantapi.stepacademy.ge/api';

  constructor(private http: HttpClient) {}

  getProducts(): Observable<any> {
    return this.http.get(`${this.apiUrl}/products`);
  }

  getProductById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/products/${id}`);
  }

  filterProducts(filters: {
    Query?: string;
    Vegetarian?: boolean;
    Spiciness?: number;
    Rate?: number;
    MinPrice?: number;
    MaxPrice?: number;
    CategoryId?: number;
    Take?: number;
    Page?: number;
  }): Observable<any> {
    let params = new HttpParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, value.toString());
      }
    });
    return this.http.get(`${this.apiUrl}/products/filter`, { params });
  }
}