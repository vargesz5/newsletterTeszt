using Microsoft.EntityFrameworkCore;
using backend.Models;

namespace backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Subscriber> Subscribers => Set<Subscriber>();
    public DbSet<Campaign> Campaigns => Set<Campaign>();
    public DbSet<CampaignSend> CampaignSends => Set<CampaignSend>();
    public DbSet<UnsubscribeToken> UnsubscribeTokens => Set<UnsubscribeToken>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Subscriber>(e => {
            e.ToTable("subscribers");
            e.Property(s => s.Id).HasColumnName("id");
            e.Property(s => s.Email).HasColumnName("email");
            e.Property(s => s.Name).HasColumnName("name");
            e.Property(s => s.Source).HasColumnName("source");
            e.Property(s => s.IsActive).HasColumnName("is_active");
            e.Property(s => s.UnsubscribedAt).HasColumnName("unsubscribed_at");
            e.Property(s => s.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<Campaign>(e => {
            e.ToTable("campaigns");
            e.Property(c => c.Id).HasColumnName("id");
            e.Property(c => c.Title).HasColumnName("title");
            e.Property(c => c.Subject).HasColumnName("subject");
            e.Property(c => c.HtmlContent).HasColumnName("html_content");
            e.Property(c => c.Status)
                .HasColumnName("status")
                .HasConversion<string>();
            e.Property(c => c.ScheduledAt).HasColumnName("scheduled_at");
            e.Property(c => c.SentAt).HasColumnName("sent_at");
            e.Property(c => c.CreatedAt).HasColumnName("created_at");
        });

        modelBuilder.Entity<CampaignSend>(e => {
            e.ToTable("campaign_sends");
            e.Property(c => c.Id).HasColumnName("id");
            e.Property(c => c.CampaignId).HasColumnName("campaign_id");
            e.Property(c => c.SubscriberId).HasColumnName("subscriber_id");
            e.Property(c => c.SentAt).HasColumnName("sent_at");
        });

        modelBuilder.Entity<UnsubscribeToken>(e => {
            e.ToTable("unsubscribe_tokens");
            e.Property(u => u.Id).HasColumnName("id");
            e.Property(u => u.Token).HasColumnName("token");
            e.Property(u => u.SubscriberId).HasColumnName("subscriber_id");
            e.Property(u => u.CreatedAt).HasColumnName("created_at");
            e.Property(u => u.UsedAt).HasColumnName("used_at");
        });
    }
}