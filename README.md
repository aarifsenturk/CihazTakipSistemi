# Cihaz Takip Sistemi — Sistem İzleme Paneli

Şirket ağındaki cihazları (sunucu, switch, router vb.) takip eden, anlık metrik verilerini izleyen bir web uygulaması.

---

## Ekran Görüntüleri

### Cihaz Listesi
![Cihaz Listesi](screenshots/screenshot-1-cihaz-listesi.png)

### Cihaz Detayı & Canlı Metrik Grafikleri
![Cihaz Detayı](screenshots/screenshot-2-cihaz-detay.png)

### Grafana Dashboard
![Grafana](screenshots/screenshot-3-grafana.png)

### Yeni Cihaz Ekleme
![Cihaz Ekle](screenshots/screenshot-4-cihaz-ekle.png)

---

## Teknolojiler

| Katman | Teknoloji |
|---|---|
| Frontend | Angular 21 (Standalone, SSR) |
| Backend | .NET 8 Web API |
| İlişkisel Veritabanı | PostgreSQL 16 |
| Zaman Serisi Veritabanı | InfluxDB 2.7 |
| Görselleştirme | Grafana 10 |
| Konteyner | Docker / Docker Compose |

---

## Özellikler

- Cihaz ekleme, listeleme, düzenleme ve silme (CRUD)
- IP adresi, konum, durum, seri no takibi
- Her cihaz için otomatik metrik gönderimi (5 saniyede bir — detay sayfası)
- Tüm cihazlar için arka planda global metrik gönderimi (30 saniyede bir)
- Detay sayfasında canlı Grafana grafikleri (sıcaklık + bellek kullanımı)
- Form validasyonu (zorunlu alanlar, IP format kontrolü)
- Dark tema arayüz

---

## Proje Yapısı

```
CihazTakipSistemi/
├── DeviceTracking.API/        → .NET 8 Web API
├── DeviceTracking.UI/         → Angular 21
├── screenshots/               → Ekran görüntüleri
└── docker-compose.yml         → PostgreSQL, InfluxDB, Grafana
```

---

## Kurulum ve Çalıştırma

### 1. Gereksinimleri Kur

- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [.NET 8 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/)

### 2. Servisleri Başlat (PostgreSQL, InfluxDB, Grafana)

```bash
cd CihazTakipSistemi
docker-compose up -d
```

### 3. API'yi Başlat

```bash
cd DeviceTracking.API
dotnet run
```

API çalışma adresi: `http://localhost:5000`

### 4. Angular Uygulamasını Başlat

```bash
cd DeviceTracking.UI
npm install
ng serve
```

Uygulama adresi: `http://localhost:4200`

---

## Servis Adresleri

| Servis | Adres | Kullanıcı Adı | Şifre |
|---|---|---|---|
| Angular UI | http://localhost:4200 | — | — |
| .NET API | http://localhost:5000 | — | — |
| Grafana | http://localhost:3000 | admin | admin |
| InfluxDB | http://localhost:8086 | influxuser | InfluxPass123! |
| PostgreSQL | localhost:5432 | devuser | DevPass123! |

> ⚠️ Bu projede yer alan şifre ve token değerleri yalnızca yerel geliştirme ortamı içindir, production kullanımına uygun değildir.

---

## API Endpoint'leri

| Method | Endpoint | Açıklama |
|---|---|---|
| GET | /api/devices | Tüm cihazları listele |
| POST | /api/devices | Yeni cihaz ekle |
| GET | /api/devices/{id} | Cihaz detayı |
| PUT | /api/devices/{id} | Cihaz güncelle |
| DELETE | /api/devices/{id} | Cihaz sil |
| POST | /api/devices/{id}/metrics | Metrik gönder |

> `POST /api/devices/{id}/metrics` — case'de belirtilen `POST /api/metrics` endpoint'inin cihaz bazlı, daha doğru REST tasarımıyla implement edilmiş halidir.

---

## InfluxDB Yapılandırması

| Alan | Değer |
|---|---|
| Bucket | device-bucket |
| Org | device-org |
| Token | influx-token-123 |
| Measurement | device_metrics |
| Field'lar | temperature, memoryUsage |
| Tag | deviceId |

---

## Grafana Dashboard

Grafana otomatik olarak yapılandırılmış gelir. `http://localhost:3000` adresinde iki panel bulunur:

- **Sıcaklık (°C)** — cihaz bazlı sıcaklık verisi
- **Bellek Kullanımı (%)** — cihaz bazlı bellek verisi

Paneller Angular detay sayfasına iframe ile gömülüdür, 5 saniyede bir otomatik yenilenir.

---

## Mimari Kararlar

- **`POST /api/devices/{id}/metrics`** — Metrikler cihaza bağlı olduğundan, endpoint cihaz ID'sini path'te taşır. Bu yaklaşım standart REST prensiplerine uygundur.
- **InfluxDB** — Zaman serisi verisi için ilişkisel veritabanı yerine InfluxDB tercih edilmiştir; yüksek frekanslı metrik yazımlarında çok daha performanslıdır.
- **Angular SSR** — Server-Side Rendering aktif olduğundan Grafana iframe'leri `isPlatformBrowser` kontrolüyle yalnızca browser tarafında render edilir.
- **MetricService** — Metrik gönderme mantığı ayrı bir servis katmanına alınmıştır; hem global (30sn) hem de sayfa bazlı (5sn) interval yönetimi buradan yapılır.
