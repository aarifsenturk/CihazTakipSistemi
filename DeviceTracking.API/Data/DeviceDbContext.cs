using DeviceTracking.API.Models;
using Microsoft.EntityFrameworkCore;

namespace DeviceTracking.API.Data;

public class DeviceDbContext : DbContext
{
    public DeviceDbContext(DbContextOptions<DeviceDbContext> options)
        : base(options)
    {
    }

    public DbSet<Device> Devices => Set<Device>();
}
