import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DeviceService } from '../../device.service';
import { Device } from '../../device.model';
import { DeviceFormComponent } from '../device-form/device-form.component';

@Component({
  selector: 'app-device-list',
  standalone: true,
  imports: [CommonModule, DeviceFormComponent],
  templateUrl: './device-list.component.html',
  styleUrl: './device-list.component.scss'
})
export class DeviceListComponent {
  protected readonly devices = signal<Device[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected showAddModal = false;
  protected editingDevice: Device | null = null;

  private readonly deviceService = inject(DeviceService);
  private readonly router = inject(Router);

  constructor() {
    this.loadDevices();
  }

  protected async loadDevices(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const result = await this.deviceService.getDevices();
      this.devices.set(result);
    } catch {
      this.error.set('Cihazlar yüklenemedi.');
    } finally {
      this.loading.set(false);
    }
  }

  protected goToDetail(id: string): void {
    this.router.navigate(['/devices', id]);
  }

  protected openAddModal(): void {
    this.editingDevice = null;
    this.showAddModal = true;
  }

  protected openEditModal(event: MouseEvent, device: Device): void {
    event.stopPropagation();
    this.editingDevice = device;
    this.showAddModal = true;
  }

  protected onDeviceCreated(): void {
    this.showAddModal = false;
    this.editingDevice = null;
    this.loadDevices();
  }

  protected onDeviceUpdated(): void {
    this.showAddModal = false;
    this.editingDevice = null;
    this.loadDevices();
  }

  protected onModalCancelled(): void {
    this.showAddModal = false;
    this.editingDevice = null;
  }

  protected async deleteDevice(event: MouseEvent, id: string): Promise<void> {
    event.stopPropagation();
    const confirmed = confirm('Bu cihazı silmek istediğinize emin misiniz?');
    if (!confirmed) return;

    try {
      await this.deviceService.deleteDevice(id);
      this.devices.update(list => list.filter(d => d.id !== id));
    } catch {
      this.error.set('Cihaz silinemedi.');
    }
  }
}