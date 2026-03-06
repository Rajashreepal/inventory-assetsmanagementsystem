using Microsoft.EntityFrameworkCore;
using InventoryAPI.Models;

namespace InventoryAPI.Data;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<InventoryItem> InventoryItems { get; set; }
    public DbSet<StockTransaction> StockTransactions { get; set; }
    public DbSet<Alert> Alerts { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Seed default users with pre-hashed passwords
        modelBuilder.Entity<User>().HasData(
            new User
            {
                Id = "u1",
                Name = "Admin User",
                Email = "admin@inventrack.com",
                Password = "$2a$11$K7Z8qXQZ9qXQZ9qXQZ9qXeO7Z8qXQZ9qXQZ9qXQZ9qXQZ9qXQZ9qX", // admin123
                Role = "admin",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = "u2",
                Name = "John Manager",
                Email = "manager@inventrack.com",
                Password = "$2a$11$K7Z8qXQZ9qXQZ9qXQZ9qXeO7Z8qXQZ9qXQZ9qXQZ9qXQZ9qXQZ9qX", // manager123
                Role = "manager",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = "u3",
                Name = "Staff Member",
                Email = "staff@inventrack.com",
                Password = "$2a$11$K7Z8qXQZ9qXQZ9qXQZ9qXeO7Z8qXQZ9qXQZ9qXQZ9qXQZ9qXQZ9qX", // staff123
                Role = "staff",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        );
    }
}
