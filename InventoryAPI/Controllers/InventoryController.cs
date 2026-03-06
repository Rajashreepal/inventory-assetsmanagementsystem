using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InventoryAPI.Data;
using InventoryAPI.Models;
using InventoryAPI.DTOs;

namespace InventoryAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class InventoryController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public InventoryController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<InventoryItem>>> GetItems()
    {
        return await _context.InventoryItems.ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<InventoryItem>> GetItem(string id)
    {
        var item = await _context.InventoryItems.FindAsync(id);
        if (item == null)
            return NotFound();
        
        return item;
    }

    [HttpPost]
    public async Task<ActionResult<InventoryItem>> CreateItem([FromBody] InventoryItem item)
    {
        item.Id = Guid.NewGuid().ToString();
        item.CreatedAt = DateTime.UtcNow;
        item.UpdatedAt = DateTime.UtcNow;
        
        _context.InventoryItems.Add(item);
        await _context.SaveChangesAsync();
        
        await RegenerateAlerts();
        
        return CreatedAtAction(nameof(GetItem), new { id = item.Id }, item);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateItem(string id, [FromBody] InventoryItem item)
    {
        var existingItem = await _context.InventoryItems.FindAsync(id);
        if (existingItem == null)
            return NotFound();

        existingItem.Name = item.Name;
        existingItem.Sku = item.Sku;
        existingItem.Category = item.Category;
        existingItem.Quantity = item.Quantity;
        existingItem.Unit = item.Unit;
        existingItem.UnitPrice = item.UnitPrice;
        existingItem.LowStockThreshold = item.LowStockThreshold;
        existingItem.Supplier = item.Supplier;
        existingItem.Location = item.Location;
        existingItem.Description = item.Description;
        existingItem.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        await RegenerateAlerts();
        
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteItem(string id)
    {
        var item = await _context.InventoryItems.FindAsync(id);
        if (item == null)
            return NotFound();

        _context.InventoryItems.Remove(item);
        await _context.SaveChangesAsync();
        await RegenerateAlerts();
        
        return NoContent();
    }

    [HttpPost("stock")]
    public async Task<ActionResult<StockUpdateResponse>> UpdateStock([FromBody] StockUpdateRequest request)
    {
        if (request.Quantity <= 0)
        {
            return Ok(new StockUpdateResponse
            {
                Success = false,
                Message = "Quantity must be greater than 0."
            });
        }

        var item = await _context.InventoryItems.FindAsync(request.ItemId);
        if (item == null)
        {
            return Ok(new StockUpdateResponse
            {
                Success = false,
                Message = "Item not found."
            });
        }

        if (request.Type == "stock_out" && request.Quantity > item.Quantity)
        {
            return Ok(new StockUpdateResponse
            {
                Success = false,
                Message = $"Insufficient stock. Available: {item.Quantity} {item.Unit}."
            });
        }

        var previousQty = item.Quantity;
        var newQty = request.Type == "stock_in" ? previousQty + request.Quantity : previousQty - request.Quantity;

        item.Quantity = newQty;
        item.UpdatedAt = DateTime.UtcNow;

        var transaction = new StockTransaction
        {
            ItemId = item.Id,
            ItemName = item.Name,
            Type = request.Type,
            Quantity = request.Quantity,
            PreviousQty = previousQty,
            NewQty = newQty,
            Reason = request.Reason,
            PerformedBy = request.PerformedBy,
            Timestamp = DateTime.UtcNow
        };

        _context.StockTransactions.Add(transaction);
        await _context.SaveChangesAsync();
        await RegenerateAlerts();

        return Ok(new StockUpdateResponse
        {
            Success = true,
            Message = $"Stock {(request.Type == "stock_in" ? "added" : "removed")} successfully."
        });
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<DashboardStats>> GetDashboardStats()
    {
        var items = await _context.InventoryItems.ToListAsync();
        var transactions = await _context.StockTransactions
            .OrderByDescending(t => t.Timestamp)
            .Take(10)
            .ToListAsync();
        var alerts = await _context.Alerts.ToListAsync();

        var stats = new DashboardStats
        {
            TotalItems = items.Count,
            TotalValue = items.Sum(i => i.Quantity * i.UnitPrice),
            LowStockCount = alerts.Count(a => a.Type == "low_stock"),
            OutOfStockCount = alerts.Count(a => a.Type == "out_of_stock"),
            RecentTransactions = transactions.Cast<object>().ToList(),
            CategoryBreakdown = items.GroupBy(i => i.Category)
                .ToDictionary(g => g.Key, g => g.Count()),
            Items = items.Cast<object>().ToList()
        };

        return Ok(stats);
    }

    private async Task RegenerateAlerts()
    {
        var items = await _context.InventoryItems.ToListAsync();
        var existingAlerts = await _context.Alerts.ToListAsync();
        
        _context.Alerts.RemoveRange(existingAlerts);
        
        var newAlerts = new List<Alert>();
        
        foreach (var item in items)
        {
            if (item.Quantity == 0)
            {
                var existing = existingAlerts.FirstOrDefault(a => a.ItemId == item.Id && a.Type == "out_of_stock");
                newAlerts.Add(new Alert
                {
                    Id = existing?.Id ?? Guid.NewGuid().ToString(),
                    ItemId = item.Id,
                    ItemName = item.Name,
                    Sku = item.Sku,
                    CurrentQty = item.Quantity,
                    Threshold = item.LowStockThreshold,
                    Type = "out_of_stock",
                    Acknowledged = existing?.Acknowledged ?? false,
                    CreatedAt = existing?.CreatedAt ?? DateTime.UtcNow
                });
            }
            else if (item.Quantity <= item.LowStockThreshold)
            {
                var existing = existingAlerts.FirstOrDefault(a => a.ItemId == item.Id && a.Type == "low_stock");
                newAlerts.Add(new Alert
                {
                    Id = existing?.Id ?? Guid.NewGuid().ToString(),
                    ItemId = item.Id,
                    ItemName = item.Name,
                    Sku = item.Sku,
                    CurrentQty = item.Quantity,
                    Threshold = item.LowStockThreshold,
                    Type = "low_stock",
                    Acknowledged = existing?.Acknowledged ?? false,
                    CreatedAt = existing?.CreatedAt ?? DateTime.UtcNow
                });
            }
        }
        
        _context.Alerts.AddRange(newAlerts);
        await _context.SaveChangesAsync();
    }
}
