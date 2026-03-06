using System.ComponentModel.DataAnnotations;

namespace InventoryAPI.Models;

public class Alert
{
    [Key]
    public string Id { get; set; } = Guid.NewGuid().ToString();
    
    [Required]
    public string ItemId { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(200)]
    public string ItemName { get; set; } = string.Empty;
    
    [Required]
    [MaxLength(50)]
    public string Sku { get; set; } = string.Empty;
    
    public int CurrentQty { get; set; }
    
    public int Threshold { get; set; }
    
    [Required]
    [MaxLength(20)]
    public string Type { get; set; } = string.Empty; // low_stock, out_of_stock
    
    public bool Acknowledged { get; set; } = false;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
