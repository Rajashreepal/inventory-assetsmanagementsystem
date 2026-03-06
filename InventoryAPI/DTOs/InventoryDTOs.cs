namespace InventoryAPI.DTOs;

public class StockUpdateRequest
{
    public string ItemId { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty; // stock_in, stock_out
    public int Quantity { get; set; }
    public string Reason { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = string.Empty;
}

public class StockUpdateResponse
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
}

public class DashboardStats
{
    public int TotalItems { get; set; }
    public decimal TotalValue { get; set; }
    public int LowStockCount { get; set; }
    public int OutOfStockCount { get; set; }
    public List<object> RecentTransactions { get; set; } = new();
    public Dictionary<string, int> CategoryBreakdown { get; set; } = new();
    public List<object> Items { get; set; } = new();
}
