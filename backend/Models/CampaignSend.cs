namespace backend.Models;

public class CampaignSend
{
    public int Id { get; set; }
    public int CampaignId { get; set; }
    public Campaign Campaign { get; set; } = null!;
    public int SubscriberId { get; set; }
    public Subscriber Subscriber { get; set; } = null!;
    public DateTime SentAt { get; set; } = DateTime.UtcNow;
}