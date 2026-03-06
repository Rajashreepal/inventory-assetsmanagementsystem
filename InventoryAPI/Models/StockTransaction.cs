using System.ComponentModel.DataAnnotations;

namespace InventoryAPI.Models;

public class StockTransaction
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();
    
    [Required]
    public string ItemId { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(200)]
    public string ItemName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(20)]
    public string Type { get; set; } = string.Empty; // stock_in, stock_out
    
    public int Quantity { get; set; }
    
    public int PreviousQty { get; set; }
    
    public int NewQty { get; set; }
    
    [MaxLength(500)]
    public string Reason { get; set; } = string.Empty;
    
    [Required]
    public string PerformedBy { get; set; } = string.Empty;
    
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}
