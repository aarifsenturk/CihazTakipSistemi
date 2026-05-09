import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DeviceService, CreateDeviceDto } from '../../device.service';
import { Device } from '../../device.model';

@Component({
  selector: 'app-device-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './device-form.component.html',
  styleUrl: './device-form.component.scss',
})
export class DeviceFormComponent implements OnInit {
  @Input() device: Device | null = null;
  @Output() deviceCreated = new EventEmitter<void>();
  @Output() deviceUpdated = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  isLoading = false;
  errorMessage = '';
  isEditMode = false;

  readonly validStatuses = ['Active', 'Inactive', 'Maintenance'];

  formData: CreateDeviceDto = {
    name: '',
    serialNumber: '',
    status: 'Active',
    ipAddress: '',
    location: '',
  };

  errors: Record<string, string> = {};

  constructor(private deviceService: DeviceService) {}

  ngOnInit(): void {
    if (this.device) {
      this.isEditMode = true;
      this.formData = {
        name: this.device.name,
        serialNumber: this.device.serialNumber,
        status: this.device.status,
        ipAddress: this.device.ipAddress ?? '',
        location: this.device.location ?? '',
      };
    }
  }

  private validateIp(ip: string): boolean {
    if (!ip) return true; // opsiyonel alan
    const ipRegex = /^(25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)\.(25[0-5]|2[0-4]\d|1\d{2}|[1-9]\d|\d)$/;
    return ipRegex.test(ip);
  }

  private validate(): boolean {
    this.errors = {};

    if (!this.formData.name.trim()) {
      this.errors['name'] = 'Cihaz adı zorunludur.';
    } else if (this.formData.name.trim().length < 2) {
      this.errors['name'] = 'Cihaz adı en az 2 karakter olmalıdır.';
    }

    if (!this.formData.serialNumber.trim()) {
      this.errors['serialNumber'] = 'Seri numara zorunludur.';
    } else if (this.formData.serialNumber.trim().length < 3) {
      this.errors['serialNumber'] = 'Seri numara en az 3 karakter olmalıdır.';
    }

    if (!this.validStatuses.includes(this.formData.status)) {
      this.errors['status'] = 'Geçersiz durum değeri.';
    }

    if (this.formData.ipAddress && !this.validateIp(this.formData.ipAddress)) {
      this.errors['ipAddress'] = 'Geçerli bir IP adresi girin. (Örn: 192.168.1.1)';
    }

    return Object.keys(this.errors).length === 0;
  }

  async onSubmit(): Promise<void> {
    this.errorMessage = '';
    if (!this.validate()) return;

    this.isLoading = true;

    try {
      if (this.isEditMode && this.device) {
        await this.deviceService.updateDevice(this.device.id, this.formData);
        this.isLoading = false;
        this.deviceUpdated.emit();
      } else {
        await this.deviceService.createDevice(this.formData);
        this.isLoading = false;
        this.deviceCreated.emit();
      }
    } catch (err) {
      this.isLoading = false;
      this.errorMessage = this.isEditMode
        ? 'Cihaz güncellenirken hata oluştu.'
        : 'Cihaz eklenirken hata oluştu.';
      console.error(err);
    }
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}