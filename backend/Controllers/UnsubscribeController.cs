using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;

namespace backend.Controllers;

[ApiController]
[Route("[controller]")]
public class UnsubscribeController : ControllerBase
{
    private readonly AppDbContext _db;

    public UnsubscribeController(AppDbContext db) => _db = db;

    [HttpGet("{token}")]
    public async Task<IActionResult> Unsubscribe(string token)
    {
        var entry = await _db.UnsubscribeTokens
            .Include(t => t.Subscriber)
            .FirstOrDefaultAsync(t => t.Token == token);

        if (entry == null)
            return Content(Page("Érvénytelen link", "Ez a leiratkozási link nem érvényes.", "❌"), "text/html; charset=utf-8");

        if (entry.UsedAt != null)
            return Content(Page("Már leiratkozott", "Ez az email cím már korábban leiratkozott a hírlevelünkről.", "✅"), "text/html; charset=utf-8");

        // Ha már leiratkozott (de ez a token még nem volt használva)
        if (!entry.Subscriber.IsActive)
            return Content(Page("Már leiratkozott", 
            "Ez az email cím már korábban leiratkozott a hírlevelünkről.", "✅"), 
            "text/html; charset=utf-8");

        entry.Subscriber.IsActive = false;
        entry.Subscriber.UnsubscribedAt = DateTime.UtcNow;
        entry.UsedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();

        return Content(Page("Sikeresen leiratkozott", "Nem fog több hírlevelet kapni tőlünk. Köszönjük, hogy velünk volt!", "✅"), "text/html; charset=utf-8");
    }

   private static string Page(string title, string message, string icon) => $$"""
    <!DOCTYPE html>
    <html lang="hu">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>{{title}}</title>
        <style>
            * { box-sizing: border-box; margin: 0; padding: 0; }
            body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: #f3f4f6;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }
            .card {
                background: white;
                border-radius: 16px;
                padding: 48px 40px;
                text-align: center;
                max-width: 440px;
                width: 100%;
                box-shadow: 0 4px 24px rgba(0,0,0,0.08);
            }
            .icon { font-size: 56px; margin-bottom: 24px; }
            h1 {
                font-size: 24px;
                color: #111;
                margin-bottom: 12px;
                font-weight: 700;
            }
            p {
                color: #6b7280;
                font-size: 16px;
                line-height: 1.6;
            }
        </style>
    </head>
    <body>
        <div class="card">
            <div class="icon">{{icon}}</div>
            <h1>{{title}}</h1>
            <p>{{message}}</p>
        </div>
    </body>
    </html>
    """;
}