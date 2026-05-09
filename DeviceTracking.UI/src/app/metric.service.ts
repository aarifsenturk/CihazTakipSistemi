import { Injectable, OnDestroy, inject } from '@angular/core';
import { DeviceService, DeviceMetric } from './device.service';

@Injectable({ providedIn: 'root' })
export class MetricService implements OnDestroy {
  private readonly deviceService = inject(DeviceService);

  private globalIntervalId: ReturnType<typeof setInterval> | null = null;
  private localIntervalId: ReturnType<typeof setInterval> | null = null;
  private trackedDeviceIds: string[] = [];

  // --- Global: tüm cihazlar için 30sn ---

  startGlobal(deviceIds: string[]): void {
    this.trackedDeviceIds = deviceIds;
    if (this.globalIntervalId !== null) return; // zaten çalışıyor
    this.globalIntervalId = setInterval(() => {
      this.trackedDeviceIds.forEach(id => this.send(id));
    }, 30_000);
  }

  updateGlobalDevices(deviceIds: string[]): void {
    this.trackedDeviceIds = deviceIds;
  }

  stopGlobal(): void {
    if (this.globalIntervalId !== null) {
      clearInterval(this.globalIntervalId);
      this.globalIntervalId = null;
    }
  }

  // --- Local: detay sayfası için 5sn ---

  startLocal(deviceId: string): void {
    this.stopLocal(); // önceki varsa temizle
    this.send(deviceId); // hemen bir tane gönder
    this.localIntervalId = setInterval(() => {
      this.send(deviceId);
    }, 5_000);
  }

  stopLocal(): void {
    if (this.localIntervalId !== null) {
      clearInterval(this.localIntervalId);
      this.localIntervalId = null;
    }
  }

  // --- Ortak metrik üretici ---

  private generateMetric(): DeviceMetric {
    return {
      temperature: parseFloat((20 + Math.random() * 60).toFixed(1)),
      memoryUsage: parseFloat((10 + Math.random() * 85).toFixed(1)),
      timestamp: new Date().toISOString(),
    };
  }

  send(deviceId: string): void {
    this.deviceService.sendMetric(deviceId, this.generateMetric()).catch(err => {
      console.error(`Metrik gönderilemedi [${deviceId}]:`, err);
    });
  }

  ngOnDestroy(): void {
    this.stopGlobal();
    this.stopLocal();
  }
}