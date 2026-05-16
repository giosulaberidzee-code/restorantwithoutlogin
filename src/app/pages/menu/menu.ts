import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from 'src/app/core/services/product';
import { CartService } from 'src/app/core/services/cart';
import { AuthService } from 'src/app/core/services/auth';
 
@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './menu.html',
  styleUrl: './menu.scss'
})
export class MenuComponent {
  productArr: any[] = [];
  filteredProducts: any[] = [];
  pagedProducts: any[] = [];
 
  categories = [
    { id: 1, name: 'Desserts' },
    { id: 2, name: 'First Courses' },
    { id: 3, name: 'Main Courses' },
    { id: 4, name: 'Pizzas' },
    { id: 5, name: 'Side Dishes' },
    { id: 6, name: 'Appetizers' }
  ];
 
  // Mock category mapping (since mock data has no categoryId)
  private categoryMap: Record<number, number[]> = {
    1: [1, 2, 3, 4, 5, 6, 7, 8, 13, 17],   // Desserts
    2: [20],                                  // First Courses
    3: [15, 19],                              // Main Courses
    4: [11],                                  // Pizzas
    5: [9, 10],                               // Side Dishes
    6: [14, 16, 18, 12]                       // Appetizers
  };
 
  search = '';
  selectedCategoryId: number | null = null;
  vegetarianOnly = false;
  spiciness = 0;
  minRating = 0;
  minPrice = 0;
  maxPrice = 500;
 
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
 
  cartMessage: { [id: number]: string } = {};
  selectedProduct: any = null;
  toastVisible = false;
  toastText = '';
  private toastTimer: any;
 
  constructor(
    private api: ProductService,
    private cartService: CartService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private authService: AuthService
  ) {}
 
  ngOnInit() {
    this.loadProducts();
  }
 
  private readonly mockProducts = [
    { id: 1,  name: 'Sfogliatelle',      description: 'Flaky, shell-shaped pastries filled with sweet ricotta and candied citrus.',       price: 8,    rate: 2.7, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400' },
    { id: 2,  name: 'Affogato',          description: 'Vanilla gelato drowned in hot espresso.',                                          price: 6.5,  rate: 3.9, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1497034825429-c343d7c6a68f?w=400' },
    { id: 3,  name: 'Cassata Siciliana', description: 'Elaborate Sicilian cake with ricotta, marzipan, candied fruit.',                   price: 11,   rate: 5.0, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400' },
    { id: 4,  name: 'Cannoli Siciliani', description: 'Crispy fried pastry tubes filled with sweetened ricotta cheese.',                   price: 8.5,  rate: 1.1, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?w=400' },
    { id: 5,  name: 'Gelato',            description: 'Italian ice cream known for its dense, rich texture and intense flavors.',          price: 6,    rate: 1.2, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1501443762994-82bd5dace89a?w=400' },
    { id: 6,  name: 'Torta Caprese',     description: 'Rich, flourless chocolate and almond cake from the island of Capri.',               price: 10,   rate: 3.4, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=400' },
    { id: 7,  name: 'Crostata di Frutta',description: 'Sweet pastry tart filled with custard and topped with fresh fruit.',               price: 9.5,  rate: 3.7, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1464305795204-6f5bbfc7fb81?w=400' },
    { id: 8,  name: 'Zabaione',          description: 'Light, foamy custard made with egg yolks, sugar, and sweet wine.',                 price: 7,    rate: 2.7, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
    { id: 9,  name: 'Caponata',          description: 'Sweet and sour Sicilian eggplant dish with celery, olives, and capers.',            price: 8,    rate: 2.6, spiciness: 1, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1572453800999-e8d2d1589b7c?w=400' },
    { id: 10, name: 'Peperonata',        description: 'Slow-cooked sweet peppers with onions and tomatoes.',                              price: 7.5,  rate: 2.8, spiciness: 1, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=400' },
    { id: 11, name: 'Margherita Pizza',  description: 'Classic pizza with tomato sauce, mozzarella and fresh basil.',                     price: 12,   rate: 4.5, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=400' },
    { id: 12, name: 'Pasta Carbonara',   description: 'Classic Roman pasta with eggs, cheese, pancetta and pepper.',                      price: 13,   rate: 4.8, spiciness: 0, isVegetarian: false, image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=400' },
    { id: 13, name: 'Tiramisu',          description: 'Classic Italian dessert with coffee-soaked ladyfingers and mascarpone.',            price: 8,    rate: 4.9, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=400' },
    { id: 14, name: 'Bruschetta',        description: 'Toasted bread topped with tomatoes, garlic and fresh basil.',                      price: 5,    rate: 4.2, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=400' },
    { id: 15, name: 'Risotto',           description: 'Creamy Italian rice dish cooked with broth and parmesan.',                         price: 14,   rate: 4.6, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=400' },
    { id: 16, name: 'Arancini',          description: 'Crispy fried rice balls stuffed with meat sauce and mozzarella.',                  price: 7,    rate: 4.3, spiciness: 1, isVegetarian: false, image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400' },
    { id: 17, name: 'Panna Cotta',       description: 'Silky Italian cream dessert topped with berry sauce.',                             price: 7.5,  rate: 4.7, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=400' },
    { id: 18, name: 'Focaccia',          description: 'Soft Italian flatbread with olive oil, rosemary and sea salt.',                    price: 6,    rate: 4.1, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400' },
    { id: 19, name: 'Osso Buco',         description: 'Braised veal shanks with vegetables, white wine and broth.',                       price: 18,   rate: 4.8, spiciness: 0, isVegetarian: false, image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400' },
    { id: 20, name: 'Minestrone',        description: 'Hearty Italian vegetable soup with pasta and beans.',                              price: 8,    rate: 4.0, spiciness: 0, isVegetarian: true,  image: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?w=400' }
  ];
 
  loadProducts() {
    this.api.getProducts().subscribe({
      next: (resp: any) => {
        this.productArr = resp.data?.products || resp.products || [];
        this.applyLocalFilters();
      },
      error: () => {
        // API unavailable — use mock data
        this.productArr = this.mockProducts;
        this.applyLocalFilters();
      }
    });
  }
 
  applyFilters() {
    this.applyLocalFilters();
  }
 
  applyLocalFilters() {
    let result = [...this.productArr];
 
    // Search filter
    if (this.search.trim()) {
      const q = this.search.toLowerCase();
      result = result.filter(p =>
        p.name?.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
      );
    }
 
    // Category filter (uses mock mapping when no categoryId on product)
    if (this.selectedCategoryId) {
      const idsInCategory = this.categoryMap[this.selectedCategoryId] || [];
      result = result.filter(p =>
        p.categoryId === this.selectedCategoryId || idsInCategory.includes(p.id)
      );
    }
 
    // Vegetarian filter
    if (this.vegetarianOnly) {
      result = result.filter(p => p.isVegetarian === true);
    }
 
    // Spiciness filter
    if (this.spiciness > 0) {
      result = result.filter(p => p.spiciness === this.spiciness);
    }
 
    // Rating filter
    if (this.minRating > 0) {
      result = result.filter(p => (p.rate || p.rating || 0) >= this.minRating);
    }
 
    // Price filters
    if (this.minPrice > 0) {
      result = result.filter(p => p.price >= this.minPrice);
    }
    if (this.maxPrice < 500) {
      result = result.filter(p => p.price <= this.maxPrice);
    }
 
    this.filteredProducts = result;
    this.currentPage = 1;
    this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize) || 1;
    this.updatePage();
    this.cdr.detectChanges();
  }
 
  updatePage() {
    const start = (this.currentPage - 1) * this.pageSize;
    this.pagedProducts = this.filteredProducts.slice(start, start + this.pageSize);
  }
 
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.updatePage();
      window.scrollTo(0, 0);
    }
  }
 
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePage();
      window.scrollTo(0, 0);
    }
  }
 
  toggleCategory(id: number) {
    this.selectedCategoryId = this.selectedCategoryId === id ? null : id;
    this.applyLocalFilters();
  }
 
  isSelected(id: number): boolean {
    return this.selectedCategoryId === id;
  }
 
  clearFilters() {
    this.search = '';
    this.selectedCategoryId = null;
    this.vegetarianOnly = false;
    this.spiciness = 0;
    this.minRating = 0;
    this.minPrice = 0;
    this.maxPrice = 500;
    this.applyLocalFilters();
  }
 
  openProduct(item: any) {
    this.selectedProduct = item;
  }

  closeProduct() {
    this.selectedProduct = null;
  }

  addToCartFromModal(item: any) {
    this.addToCart(item);
    this.closeProduct();
  }

  private showToast(name: string) {
    this.toastText = `${name} added to cart!`;
    this.toastVisible = true;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, 2500);
  }

  addToCart(item: any) {
    this.cartService.addToCart(item.id, 1).subscribe({
      next: () => {
        this.cartMessage[item.id] = '✓ Added!';
        this.showToast(item.name);
        setTimeout(() => { delete this.cartMessage[item.id]; this.cdr.detectChanges(); }, 2000);
      },
      error: () => {
        // If API unavailable, store in localStorage as fallback
        const stored = JSON.parse(localStorage.getItem('localCart') || '[]');
        const existing = stored.find((x: any) => x.id === item.id);
        if (existing) {
          existing.quantity++;
        } else {
          stored.push({ ...item, quantity: 1 });
        }
        localStorage.setItem('localCart', JSON.stringify(stored));
        this.cartMessage[item.id] = '✓ Added!';
        this.showToast(item.name);
        setTimeout(() => { delete this.cartMessage[item.id]; this.cdr.detectChanges(); }, 2000);
      }
    });
  }
}