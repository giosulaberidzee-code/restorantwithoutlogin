import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss'
})
export class RegisterComponent {
  formData = { firstName: '', lastName: '', email: '', password: '' };
  error = '';
  loading = false;
  showPassword = false;
  registered = false; // show "check your email" screen

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.authService.register(this.formData).subscribe({
      next: () => {
        // API sends a verification email — show confirmation screen
        this.registered = true;
        this.loading = false;
      },
      error: (err) => {
        const msg = err.error?.message || err.error?.errors?.join(', ') || 'Registration failed. Please try again.';
        this.error = Array.isArray(msg) ? msg.join(', ') : msg;
        this.loading = false;
      }
    });
  }
}
