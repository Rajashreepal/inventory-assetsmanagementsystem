using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InventoryAPI.Data;
using InventoryAPI.Models;

namespace InventoryAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AlertsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public AlertsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Alert>>> GetAlerts()
    {
        return await _context.Alerts.OrderByDescending(a => a.CreatedAt).ToListAsync();
    }

    [HttpPut("{id}/acknowledge")]
    public async Task<IActionResult> AcknowledgeAlert(string id)
    {
        var alert = await _context.Alerts.FindAsync(id);
        if (alert == null)
            return NotFound();

        alert.Acknowledged = true;
        await _context.SaveChangesAsync();
        
        return NoContent();
    }

    [HttpPut("acknowledge-all")]
    public async Task<IActionResult> AcknowledgeAll()
    {
        var alerts = await _context.Alerts.ToListAsync();
        foreach (var alert in alerts)
        {
            alert.Acknowledged = true;
        }
        await _context.SaveChangesAsync();
        
        return NoContent();
    }

    [HttpGet("unacknowledged-count")]
    public async Task<ActionResult<int>> GetUnacknowledgedCount()
    {
        var count = await _context.Alerts.CountAsync(a => !a.Acknowledged);
        return Ok(count);
    }
}
