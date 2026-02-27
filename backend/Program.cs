using Microsoft.EntityFrameworkCore;
using Hangfire;
using Hangfire.MySql;
using backend.Data;
using backend.Services;
using backend.Jobs;

var builder = WebApplication.CreateBuilder(args);
var connStr = builder.Configuration.GetConnectionString("Default");

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseMySql(connStr, ServerVersion.AutoDetect(connStr)));

builder.Services.AddHangfire(config =>
    config.UseStorage(new MySqlStorage(connStr, new MySqlStorageOptions
    {
        TablesPrefix = "hangfire_"
    })));
builder.Services.AddHangfireServer();

builder.Services.AddHttpClient();
builder.Services.AddScoped<EmailService>();
builder.Services.AddScoped<CampaignSenderService>();
builder.Services.AddScoped<ApiSyncService>();
builder.Services.AddScoped<ApiSyncJob>();
builder.Services.AddScoped<ScheduledCampaignJob>();

builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
   options.AddPolicy("AllowReact", policy =>
    policy.WithOrigins("http://localhost:3000")
          .AllowAnyHeader()
          .WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS"));
});

var app = builder.Build();

var uploadsPath = Path.Combine(builder.Environment.ContentRootPath, "uploads");
Directory.CreateDirectory(uploadsPath);
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new Microsoft.Extensions.FileProviders.PhysicalFileProvider(uploadsPath),
    RequestPath = "/uploads"
});

app.UseCors("AllowReact");
app.UseAuthorization();
app.MapControllers();
app.UseHangfireDashboard("/hangfire");

RecurringJob.AddOrUpdate<ApiSyncJob>("api-sync", job => job.Run(), "0 2 * * *");

app.Run();