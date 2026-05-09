import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Device } from './device.model';

export interface CreateDeviceDto {
  name: string;
  serialNumber: string;
  status: string;
  ipAddress?: string;
  location?: string;
}

export interface DeviceMetric {
  temperature: number;
  memoryUsage: number;
  timestamp: string;
}

@Injectable({ providedIn: 'root' })
export class DeviceService {
  private readonly apiBase = 'http://localhost:5000/api';
  constructor(private readonly http: HttpClient) {}

  getDevices(): Promise<Device[]> {
    return firstValueFrom(this.http.get<Device[]>(`${this.apiBase}/devices`));
  }

  getDevice(id: string): Promise<Device> {
    return firstValueFrom(this.http.get<Device>(`${this.apiBase}/devices/${id}`));
  }

  createDevice(dto: CreateDeviceDto): Promise<Device> {
    return firstValueFrom(this.http.post<Device>(`${this.apiBase}/devices`, dto));
  }

  updateDevice(id: string, dto: Partial<CreateDeviceDto>): Promise<void> {
    const body = { id, ...dto };
    return firstValueFrom(this.http.put<void>(`${this.apiBase}/devices/${id}`, body));
  }

  deleteDevice(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.apiBase}/devices/${id}`));
  }

  sendMetric(id: string, metric: DeviceMetric): Promise<void> {
    return firstValueFrom(
      this.http.post<void>(`${this.apiBase}/devices/${id}/metrics`, metric)
    );
  }
}