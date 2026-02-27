using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;
using backend.Services;
using Hangfire;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CampaignsController : ControllerBase
{
    private readonly AppDbContext _db;
    private readonly CampaignSenderService _sender;

    public CampaignsController(AppDbContext db, CampaignSenderService sender)
    {
        _db = db;
        _sender = sender;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await _db.Campaigns.OrderByDescending(c => c.CreatedAt).ToListAsync());

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCampaignDto dto)
    {
        var campaign = new Campaign
        {
            Title = dto.Title,
            Subject = dto.Subject,
            HtmlContent = dto.HtmlContent,
            ScheduledAt = dto.ScheduledAt,
            Status = dto.ScheduledAt.HasValue ? CampaignStatus.Scheduled : CampaignStatus.Draft
        };

        _db.Campaigns.Add(campaign);
        await _db.SaveChangesAsync();

        if (dto.ScheduledAt.HasValue)
        {
            var utcTime = ConvertHungarianToUtc(dto.ScheduledAt.Value);
            BackgroundJob.Schedule<CampaignSenderService>(
                s => s.SendCampaignAsync(campaign.Id),
                utcTime
            );
        }

        return Ok(campaign);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] CreateCampaignDto dto)
    {
        var campaign = await _db.Campaigns.FindAsync(id);
        if (campaign == null) return NotFound();
        if (campaign.Status == CampaignStatus.Sent)
            return BadRequest("Már elküldött kampányt nem lehet módosítani.");

        campaign.Title = dto.Title;
        campaign.Subject = dto.Subject;
        campaign.HtmlContent = dto.HtmlContent;
        campaign.ScheduledAt = dto.ScheduledAt;
        campaign.Status = dto.ScheduledAt.HasValue ? CampaignStatus.Scheduled : CampaignStatus.Draft;

        await _db.SaveChangesAsync();

        if (dto.ScheduledAt.HasValue)
        {
            var utcTime = ConvertHungarianToUtc(dto.ScheduledAt.Value);
            BackgroundJob.Schedule<CampaignSenderService>(
                s => s.SendCampaignAsync(campaign.Id),
                utcTime
            );
        }

        return Ok(campaign);
    }

    [HttpPost("{id}/send")]
    public IActionResult Send(int id)
    {
        BackgroundJob.Enqueue<CampaignSenderService>(s => s.SendCampaignAsync(id));
        return Ok(new { message = "Küldés elindítva." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var campaign = await _db.Campaigns.FindAsync(id);
        if (campaign == null) return NotFound();

        var sends = _db.CampaignSends.Where(s => s.CampaignId == id);
        _db.CampaignSends.RemoveRange(sends);

        _db.Campaigns.Remove(campaign);
        await _db.SaveChangesAsync();

        return Ok(new { message = "Kampány törölve." });
    }

    private static DateTime ConvertHungarianToUtc(DateTime localTime)
    {
        try
        {
            // Windows időzóna név
            var tz = TimeZoneInfo.FindSystemTimeZoneById("Central European Standard Time");
            return TimeZoneInfo.ConvertTimeToUtc(
                DateTime.SpecifyKind(localTime, DateTimeKind.Unspecified), tz);
        }
        catch
        {
            // Linux időzóna név (ha szerverre kerül)
            try
            {
                var tz = TimeZoneInfo.FindSystemTimeZoneById("Europe/Budapest");
                return TimeZoneInfo.ConvertTimeToUtc(
                    DateTime.SpecifyKind(localTime, DateTimeKind.Unspecified), tz);
            }
            catch
            {
                // Fallback: kézzel adjuk hozzá az offsetet (télen +1, nyáron +2)
                var isDst = TimeZoneInfo.Local.IsDaylightSavingTime(localTime);
                return localTime.AddHours(isDst ? -2 : -1);
            }
        }
    }
}

public record CreateCampaignDto(string Title, string Subject, string HtmlContent, DateTime? ScheduledAt);