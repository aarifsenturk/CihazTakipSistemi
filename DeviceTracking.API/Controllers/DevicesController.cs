using DeviceTracking.API.Data;
using DeviceTracking.API.Models;
using InfluxDB.Client;
using InfluxDB.Client.Writes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InfluxDB.Client.Api.Domain;

namespace DeviceTracking.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DevicesController : ControllerBase
{
    private readonly DeviceDbContext _db;
    private readonly InfluxDBClient _influx;
    private readonly IConfiguration _configuration;

    public DevicesController(DeviceDbContext db, InfluxDBClient influx, IConfiguration configuration)
    {
        _db = db;
        _influx = influx;
        _configuration = configuration;
    }

    [HttpGet]
    public async Task<IEnumerable<Device>> GetAll()
    {
        return await _db.Devices.ToListAsync();
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<Device>> Get(Guid id)
    {
        var device = await _db.Devices.FindAsync(id);
        return device is null ? NotFound() : Ok(device);
    }

    [HttpPost]
    public async Task<ActionResult<Device>> Create(Device device)
    {
        device.Id = Guid.NewGuid();
        device.CreatedAtUtc = DateTime.UtcNow;
        device.LastSeenUtc = device.LastSeenUtc == default ? DateTime.UtcNow : device.LastSeenUtc;

        _db.Devices.Add(device);
        await _db.SaveChangesAsync();

        return CreatedAtAction(nameof(Get), new { id = device.Id }, device);
    }

    [HttpPut("{id:guid}")]
    public async Task<IActionResult> Update(Guid id, Device updated)
    {
        if (id != updated.Id)
            return BadRequest();

        var existing = await _db.Devices.FindAsync(id);
        if (existing is null)
            return NotFound();

        existing.Name = updated.Name;
        existing.SerialNumber = updated.SerialNumber;
        existing.Status = updated.Status;
        existing.LastSeenUtc = updated.LastSeenUtc;
        existing.IpAddress = updated.IpAddress;
        existing.Location = updated.Location;

        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var existing = await _db.Devices.FindAsync(id);
        if (existing is null)
            return NotFound();

        _db.Devices.Remove(existing);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id:guid}/metrics")]
    public IActionResult WriteMetric(Guid id, [FromBody] DeviceMetric metric)
    {
        var point = PointData
            .Measurement("device_metrics")
            .Tag("deviceId", id.ToString())
            .Field("temperature", metric.Temperature)
            .Field("memoryUsage", metric.MemoryUsage)
            .Timestamp(metric.Timestamp.ToUniversalTime(), WritePrecision.Ns);

        var bucket = _configuration.GetValue<string>("InfluxDb:Bucket")!;
        var org = _configuration.GetValue<string>("InfluxDb:Org")!;
        using var writeApi = _influx.GetWriteApi();
        writeApi.WritePoint(point, bucket, org);

        return Accepted();
    }
}

public record DeviceMetric(double Temperature, double MemoryUsage, DateTime Timestamp);
