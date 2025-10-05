import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, Observable, switchMap } from 'rxjs';
import { CatalogService } from '../../../core/services/catalog.service';
import { AlertService } from '../../../core/services/alert.service';
import { Doctor } from '../../../shared/models/doctor.model';
import { Specialty } from '../../../shared/models/specialty.model';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-doctor-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, ModalComponent],
  templateUrl: './doctor-management.component.html',
  styleUrls: ['./doctor-management.component.css']
})
export class DoctorManagementComponent implements OnInit {

  doctors$!: Observable<Doctor[]>;
  specialties$!: Observable<Specialty[]>;
  doctorForm!: FormGroup;
  editForm!: FormGroup;

  private refreshDoctors$ = new BehaviorSubject<void>(undefined);

  // Propiedades para el modal de edición
  isEditModalVisible = false;
  doctorToEdit: Doctor | null = null;

  // Propiedades para el modal de eliminación
  isDeleteModalVisible = false;
  doctorToDelete: Doctor | null = null;

  constructor(
    private catalogService: CatalogService,
    private alertService: AlertService,
    private fb: FormBuilder
  ) {}

  ngOnInit(): void {
    // Inicializar el formulario para añadir médico
    this.doctorForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      specialtyId: ['', [Validators.required]]
    });

    //formulario para editar médico
    this.editForm = this.fb.group({
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      specialtyId: ['', [Validators.required]]
    });

    // Cargar la lista de especialidades para el formulario
    this.specialties$ = this.catalogService.getSpecialties();

    // Configurar el observable para que cargue y refresque la lista de médicos
    this.doctors$ = this.refreshDoctors$.pipe(
      switchMap(() => this.catalogService.getDoctors())
    );
  }

  // Método para añadir un nuevo médico
  addDoctor(): void {
    if (this.doctorForm.invalid) {
      return;
    }

    // El backend espera el objeto de especialidad completo, no solo el ID.
    // Creamos un objeto parcial que es suficiente para la creación.
    const doctorData = {
      ...this.doctorForm.value,
      specialty: { id: this.doctorForm.value.specialtyId }
    };
    // No necesitamos enviar el specialtyId por separado
    delete doctorData.specialtyId;

    this.catalogService.createDoctor(doctorData).subscribe({
      next: () => {
        this.alertService.success('Médico añadido con éxito.');
        this.doctorForm.reset();
        this.refreshDoctors$.next(); // Refrescar la tabla
      },
      error: (err) => {
        console.error('Error al añadir médico:', err);
        this.alertService.error('Hubo un error al añadir el médico.');
      }
    });
  }

  // Método para eliminar un médico
  deleteDoctor(doctorId: number): void {
    if (window.confirm('¿Estás seguro de que deseas eliminar este médico?')) {
      this.catalogService.deleteDoctor(doctorId).subscribe({
        next: () => {
          this.alertService.success('Médico eliminado con éxito.');
          this.refreshDoctors$.next(); // Refrescar la tabla
        },
        error: (err) => {
          console.error('Error al eliminar médico:', err);
          this.alertService.error('Hubo un error al eliminar el médico.');
        }
      });
    }
  }

  openEditModal(doctor: Doctor): void {
    this.doctorToEdit = doctor;
    // Llenar el formulario de edición con los datos actuales del médico
    this.editForm.patchValue({
      firstName: doctor.firstName,
      lastName: doctor.lastName,
      email: doctor.email,
      specialtyId: doctor.specialty.id
    });
    this.isEditModalVisible = true;
  }

  closeEditModal(): void {
    this.isEditModalVisible = false;
    this.doctorToEdit = null;
    this.editForm.reset();
  }

  onUpdateDoctor(): void {
    if (this.editForm.invalid || !this.doctorToEdit) return;

    const updatedData = {
      ...this.editForm.value,
      specialty: { id: this.editForm.value.specialtyId }
    };
    delete updatedData.specialtyId;

    this.catalogService.updateDoctor(this.doctorToEdit.id, updatedData).subscribe({
      next: () => {
        this.alertService.success('Médico actualizado con éxito.');
        this.closeEditModal();
        this.refreshDoctors$.next();
      },
      error: (err) => this.alertService.error('Hubo un error al actualizar el médico.')
    });
  }

  openDeleteModal(doctor: Doctor): void {
    this.doctorToDelete = doctor;
    this.isDeleteModalVisible = true;
  }

  closeDeleteModal(): void {
    this.isDeleteModalVisible = false;
    this.doctorToDelete = null;
  }

  confirmDeletion(): void {
    if (!this.doctorToDelete) return;

    this.catalogService.deleteDoctor(this.doctorToDelete.id).subscribe({
      next: () => {
        this.alertService.success('Médico eliminado con éxito.');
        this.closeDeleteModal();
        this.refreshDoctors$.next();
      },
      error: (err) => {
        this.alertService.error('Hubo un error al eliminar el médico.');
        this.closeDeleteModal();
      }
    });
  }
}