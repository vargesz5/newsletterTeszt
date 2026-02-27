using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SubscribersController : ControllerBase
{
    private readonly AppDbContext _db;

    public SubscribersController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 50,
        [FromQuery] string filter = "all")
    {
        var query = _db.Subscribers.AsQueryable();

        query = filter switch
        {
            "active" => query.Where(s => s.IsActive),
            "unsubscribed" => query.Where(s => !s.IsActive),
            _ => query
        };

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(s => s.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return Ok(new { total, page, pageSize, items });
    }

    [HttpGet("stats")]
    public async Task<IActionResult> GetStats()
    {
        var total = await _db.Subscribers.CountAsync();
        var active = await _db.Subscribers.CountAsync(s => s.IsActive);
        var unsubscribed = total - active;
        return Ok(new { total, active, unsubscribed });
    }
}