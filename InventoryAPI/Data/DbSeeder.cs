using InventoryAPI.Models;
using Microsoft.EntityFrameworkCore;

namespace InventoryAPI.Data;

public static class DbSeeder
{
    public static async Task SeedDatabase(ApplicationDbContext context)
    {
        // Ensure database is created
        await context.Database.EnsureCreatedAsync();

        // Check if users already exist
        if (await context.Users.AnyAsync())
        {
            // Update existing users with correct password hashes
            var users = await context.Users.ToListAsync();
            
            foreach (var user in users)
            {
                if (user.Email == "admin@inventrack.com")
                {
                    user.Password = BCrypt.Net.BCrypt.HashPassword("admin123");
                }
                else if (user.Email == "manager@inventrack.com")
                {
                    user.Password = BCrypt.Net.BCrypt.HashPassword("manager123");
                }
                else if (user.Email == "staff@inventrack.com")
                {
                    user.Password = BCrypt.Net.BCrypt.HashPassword("staff123");
                }
            }
            
            await context.SaveChangesAsync();
            return;
        }

        // Seed default users if none exist
        var defaultUsers = new[]
        {
            new User
            {
                Id = "u1",
                Name = "Admin User",
                Email = "admin@inventrack.com",
                Password = BCrypt.Net.BCrypt.HashPassword("admin123"),
                Role = "admin",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = "u2",
                Name = "John Manager",
                Email = "manager@inventrack.com",
                Password = BCrypt.Net.BCrypt.HashPassword("manager123"),
                Role = "manager",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            },
            new User
            {
                Id = "u3",
                Name = "Staff Member",
                Email = "staff@inventrack.com",
                Password = BCrypt.Net.BCrypt.HashPassword("staff123"),
                Role = "staff",
                CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc)
            }
        };

        context.Users.AddRange(defaultUsers);
        await context.SaveChangesAsync();
    }
}
