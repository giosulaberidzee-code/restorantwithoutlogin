import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  formData = { email: '', password: '' };
  error = '';
  loading = false;
  showPassword = false;
  needsVerification = false; // show "resend email" hint

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    this.loading = true;
    this.error = '';
    this.needsVerification = false;

    this.authService.login(this.formData).subscribe({
      next: () => this.router.navigate(['/']),
      error: (err) => {
        const status = err.status;
        const msg: string = err.error?.message || '';

        // Detect "email not verified" response (403 or message contains verify/confirm)
        if (status === 403 || msg.toLowerCase().includes('verif') || msg.toLowerCase().includes('confirm')) {
          this.needsVerification = true;
          this.error = 'Your email is not verified yet. Please check your inbox and click the verification link.';
        } else if (status === 401 || status === 400) {
          this.error = 'Incorrect email or password. Please try again.';
        } else {
          this.error = msg || 'Login failed. Please try again.';
        }
        this.loading = false;
      }
    });
  }
}
