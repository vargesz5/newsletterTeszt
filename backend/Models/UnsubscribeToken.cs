namespace backend.Models;

public class UnsubscribeToken
{
    public int Id { get; set; }
    public string Token { get; set; } = string.Empty;
    public int SubscriberId { get; set; }
    public Subscriber Subscriber { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UsedAt { get; set; }
}