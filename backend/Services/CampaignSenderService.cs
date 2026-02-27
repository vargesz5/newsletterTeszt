using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Services;

public class CampaignSenderService
{
    private readonly AppDbContext _db;
    private readonly EmailService _emailService;
    private readonly IConfiguration _config;

    public CampaignSenderService(AppDbContext db, EmailService emailService, IConfiguration config)
    {
        _db = db;
        _emailService = emailService;
        _config = config;
    }

    public async Task SendCampaignAsync(int campaignId)
    {
        var campaign = await _db.Campaigns.FindAsync(campaignId);
        if (campaign == null || campaign.Status == CampaignStatus.Sent) return;

        campaign.Status = CampaignStatus.Sending;
        await _db.SaveChangesAsync();

        var alreadySent = await _db.CampaignSends
            .Where(s => s.CampaignId == campaignId)
            .Select(s => s.SubscriberId)
            .ToListAsync();

        var subscribers = await _db.Subscribers
            .Where(s => s.IsActive && !alreadySent.Contains(s.Id))
            .ToListAsync();

        var baseUrl = _config["App:BaseUrl"];

        foreach (var subscriber in subscribers)
        {
            try
            {
                var token = Guid.NewGuid().ToString("N");
                _db.UnsubscribeTokens.Add(new UnsubscribeToken
                {
                    Token = token,
                    SubscriberId = subscriber.Id
                });
                await _db.SaveChangesAsync();

                var unsubscribeLink = $"{baseUrl}/unsubscribe/{token}";
                var htmlWithUnsubscribe = campaign.HtmlContent + $"""
                    <br/><br/>
                    <hr style="border:none;border-top:1px solid #eee;margin:20px 0"/>
                    <p style="font-size:12px;color:#999;text-align:center;">
                        Ha nem szeretne több hírlevelet kapni,
                        <a href="{unsubscribeLink}">kattintson ide a leiratkozáshoz</a>.
                    </p>
                    """;

                await _emailService.SendAsync(
                    subscriber.Email,
                    subscriber.Name ?? subscriber.Email,
                    campaign.Subject,
                    htmlWithUnsubscribe
                );

                _db.CampaignSends.Add(new CampaignSend
                {
                    CampaignId = campaignId,
                    SubscriberId = subscriber.Id
                });
                await _db.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Hiba {subscriber.Email}: {ex.Message}");
            }
        }

        campaign.Status = CampaignStatus.Sent;
        campaign.SentAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
    }
}