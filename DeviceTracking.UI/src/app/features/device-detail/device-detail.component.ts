import { Component, inject, signal, OnDestroy, computed, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser, CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DeviceService } from '../../device.service';
import { Device } from '../../device.model';
import { DeviceFormComponent } from '../device-form/device-form.component';
import { MetricService } from '../../metric.service';

const GRAFANA_BASE = 'http://localhost:3000';
const DASHBOARD_UID = 'cb0c404b-ae3c-4e50-9028-0ddba4562520';

@Component({
  selector: 'app-device-detail',
  standalone: true,
  imports: [CommonModule, DeviceFormComponent],
  templateUrl: './device-detail.component.html',
  styleUrl: './device-detail.component.scss'
})
export class DeviceDetailComponent implements OnDestroy {
  protected readonly device = signal<Device | null>(null);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly metricSent = signal<string | null>(null);
  protected readonly sendingMetric = signal(false);
  protected readonly autoMetricActive = signal(false);
  protected readonly isBrowser: boolean;
  protected showEditModal = false;

  private readonly deviceService = inject(DeviceService);
  private readonly metricService = inject(MetricService);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  protected readonly grafanaTemperatureUrl = computed<SafeResourceUrl>(() => {
    const id = this.device()?.id ?? '';
    const url = `${GRAFANA_BASE}/d-solo/${DASHBOARD_UID}/cihaz-izleme?orgId=1&panelId=1&var-deviceId=${id}&refresh=5s&from=now-5m&to=now&theme=dark`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  protected readonly grafanaMemoryUrl = computed<SafeResourceUrl>(() => {
    const id = this.device()?.id ?? '';
    const url = `${GRAFANA_BASE}/d-solo/${DASHBOARD_UID}/cihaz-izleme?orgId=1&panelId=2&var-deviceId=${id}&refresh=5s&from=now-5m&to=now&theme=dark`;
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  });

  constructor() {
    this.isBrowser = isPlatformBrowser(this.platformId);
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadDevice(id);
    }
  }

  protected async loadDevice(id: string): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const result = await this.deviceService.getDevice(id);
      this.device.set(result);
      this.metricService.startLocal(id);
      this.autoMetricActive.set(true);
    } catch {
      this.error.set('Cihaz bulunamadı.');
    } finally {
      this.loading.set(false);
    }
  }

  protected goBack(): void {
    this.router.navigate(['/devices']);
  }

  protected openEditModal(): void {
    this.showEditModal = true;
  }

  protected onDeviceUpdated(): void {
    this.showEditModal = false;
    const id = this.device()?.id;
    if (id) this.loadDevice(id);
  }

  protected onModalCancelled(): void {
    this.showEditModal = false;
  }

  protected async sendTestMetric(): Promise<void> {
    const id = this.device()?.id;
    if (!id) return;

    this.sendingMetric.set(true);
    this.metricSent.set(null);
    this.error.set(null);

    const metric = {
      temperature: parseFloat((20 + Math.random() * 60).toFixed(1)),
      memoryUsage: parseFloat((10 + Math.random() * 85).toFixed(1)),
      timestamp: new Date().toISOString(),
    };

    try {
      await this.deviceService.sendMetric(id, metric);
      this.metricSent.set(
        `✓ Metrik gönderildi — Sıcaklık: ${metric.temperature}°C, Bellek: ${metric.memoryUsage}%`
      );
    } catch {
      this.error.set('Metrik gönderilemedi.');
    } finally {
      this.sendingMetric.set(false);
    }
  }

  protected async deleteDevice(): Promise<void> {
    const id = this.device()?.id;
    if (!id) return;

    const confirmed = confirm('Bu cihazı silmek istediğinize emin misiniz?');
    if (!confirmed) return;

    try {
      await this.deviceService.deleteDevice(id);
      this.router.navigate(['/devices']);
    } catch {
      this.error.set('Cihaz silinemedi.');
    }
  }

  ngOnDestroy(): void {
    this.metricService.stopLocal();
    this.autoMetricActive.set(false);
  }
}