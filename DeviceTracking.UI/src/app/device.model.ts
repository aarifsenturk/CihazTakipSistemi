export interface Device {
  id: string;
  name: string;
  serialNumber: string;
  status: string;
  lastSeenUtc: string;
  ipAddress?: string;
  location?: string;
  createdAtUtc: string;
}
