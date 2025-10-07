import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Observable, combineLatest, map, startWith } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../shared/models/user.model';
import { Role } from '../../../shared/models/role.model';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-management.component.html',
  styleUrls: ['./user-management.component.css']
})
export class UserManagementComponent implements OnInit {

  users$!: Observable<User[]>;
  filterForm!: FormGroup;

  constructor(
    private authService: AuthService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    // 1. Inicializar el formulario de filtros
    this.filterForm = this.fb.group({
      searchTerm: [''],
      role: ['']
    });

    // 2. Obtener la lista original de usuarios
    const initialUsers$ = this.authService.getUsers();

    // 3. Obtener los observables para los cambios en los filtros
    const searchTerm$ = this.filterForm.get('searchTerm')!.valueChanges.pipe(startWith(''));
    const role$ = this.filterForm.get('role')!.valueChanges.pipe(startWith(''));

    // 4. Combinar todo para crear la lista de usuarios filtrada
    this.users$ = combineLatest([initialUsers$, searchTerm$, role$]).pipe(
      map(([users, searchTerm, role]) => {
        let filteredUsers = users;

        // Filtrar por término de búsqueda (nombre, apellido o email)
        if (searchTerm) {
          filteredUsers = filteredUsers.filter(user =>
            user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        // Filtrar por rol
        if (role) {
          filteredUsers = filteredUsers.filter(user =>
            user.roles.some(userRole => userRole.name === role)
          );
        }

        return filteredUsers;
      })
    );
  }

  formatRoles(roles: Role[]): string {
    if (!roles || roles.length === 0) {
      return 'N/A';
    }
    return roles
      .map(role => role.name.replace('ROLE_', ''))
      .join(', ');
  }
}