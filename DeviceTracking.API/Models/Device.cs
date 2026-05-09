namespace DeviceTracking.API.Models;

public class Device
{
    public Guid Id { get; set; }
    public string Name { get; set; } = default!;
    public string SerialNumber { get; set; } = default!;
    public string Status { get; set; } = "offline";
    public DateTime LastSeenUtc { get; set; }
    public string? IpAddress { get; set; }
    public string? Location { get; set; }
    public DateTime CreatedAtUtc { get; set; } = DateTime.UtcNow;
}
