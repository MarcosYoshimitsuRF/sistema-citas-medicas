import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; 
import { AuthService } from '../../../core/services/auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule, // Módulo para formularios reactivos
    RouterLink
  ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Inicializamos el formulario con sus controles y validadores
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  onSubmit(): void {
    // Detenemos si el formulario no es válido
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched(); // Marcamos todos los campos para mostrar errores
      return;
    }

    this.errorMessage = null; // Limpiamos errores previos

    const credentials = {
      username: this.loginForm.value.email, // El backend espera 'username'
      password: this.loginForm.value.password
    };

    this.authService.login(credentials).subscribe({
      next: (response) => {
        // En caso de éxito, navegar al dashboard del paciente (ruta de ejemplo)
        console.log('Login exitoso!', response);
        this.router.navigate(['/patient-dashboard']); // Ruta a la que redirigiremos
      },
      error: (err) => {
        // En caso de error, mostrar un mensaje al usuario
        console.error('Error en el login:', err);
        this.errorMessage = 'Correo o contraseña incorrectos. Por favor, intente de nuevo.';
      }
    });
  }
}