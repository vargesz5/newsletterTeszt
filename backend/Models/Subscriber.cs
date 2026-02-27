using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models;

public class Subscriber
{
    public int Id { get; set; }
    public string Email { get; set; } = string.Empty;
    public string? Name { get; set; }
    public string? Source { get; set; }

    [Column("is_active")]
    public bool IsActive { get; set; } = true;

    [Column("unsubscribed_at")]
    public DateTime? UnsubscribedAt { get; set; }

    [Column("created_at")]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}