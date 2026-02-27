namespace backend.Jobs;

public class ScheduledCampaignJob
{
    private readonly backend.Services.CampaignSenderService _sender;

    public ScheduledCampaignJob(backend.Services.CampaignSenderService sender)
    {
        _sender = sender;
    }

    public async Task Run(int campaignId) =>
        await _sender.SendCampaignAsync(campaignId);
}