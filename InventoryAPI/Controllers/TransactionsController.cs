using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using InventoryAPI.Data;
using InventoryAPI.Models;

namespace InventoryAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public TransactionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<StockTransaction>>> GetTransactions()
    {
        return await _context.StockTransactions
            .OrderByDescending(t => t.Timestamp)
            .ToListAsync();
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<StockTransaction>> GetTransaction(string id)
    {
        var transaction = await _context.StockTransactions.FindAsync(id);
        if (transaction == null)
            return NotFound();
        
        return transaction;
    }
}
