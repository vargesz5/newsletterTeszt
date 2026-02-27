using Microsoft.EntityFrameworkCore;
using backend.Data;
using backend.Models;

namespace backend.Services;

public class ApiSyncService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly HttpClient _http;

    public ApiSyncService(AppDbContext db, IConfiguration config, IHttpClientFactory httpClientFactory)
    {
        _db = db;
        _config = config;
        _http = httpClientFactory.CreateClient();
    }

    public async Task SyncAsync()
    {
        var externalSubscribers = await FetchSubscribersFromApiAsync();

        foreach (var ext in externalSubscribers)
        {
            var existing = await _db.Subscribers
                .FirstOrDefaultAsync(s => s.Email == ext.Email);

            if (existing == null)
            {
                _db.Subscribers.Add(new Subscriber
                {
                    Email = ext.Email,
                    Name = ext.Name,
                    Source = "external_api",
                    IsActive = true
                });
            }
        }

        await _db.SaveChangesAsync();
    }

    private async Task<List<ExternalSubscriber>> FetchSubscribersFromApiAsync()
    {
        // TODO: ide kerül a valódi API hívás majd
        return new List<ExternalSubscriber>();
    }
}

public record ExternalSubscriber(string Email, string? Name);