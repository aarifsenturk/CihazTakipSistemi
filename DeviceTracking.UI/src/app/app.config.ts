import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  APP_INITIALIZER,
} from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { MetricService } from './metric.service';
import { DeviceService } from './device.service';

function initGlobalMetrics(
  metricService: MetricService,
  deviceService: DeviceService
): () => Promise<void> {
  return async () => {
    try {
      const devices = await deviceService.getDevices();
      const ids = devices.map(d => d.id);
      metricService.startGlobal(ids);
    } catch (err) {
      console.error('Global metrik başlatılamadı:', err);
    }
  };
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideClientHydration(withEventReplay()),
    provideHttpClient(),
    provideRouter(routes),
    {
      provide: APP_INITIALIZER,
      useFactory: initGlobalMetrics,
      deps: [MetricService, DeviceService],
      multi: true,
    },
  ],
};