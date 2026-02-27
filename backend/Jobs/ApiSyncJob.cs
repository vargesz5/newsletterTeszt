namespace backend.Jobs;

public class ApiSyncJob
{
    private readonly backend.Services.ApiSyncService _sync;

    public ApiSyncJob(backend.Services.ApiSyncService sync)
    {
        _sync = sync;
    }

    public async Task Run() => await _sync.SyncAsync();
}