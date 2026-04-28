using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace ChoreMon.Api.Services;

public interface IEmailService
{
    Task SendRegistrationOtpAsync(string toEmail, string displayName, string otp);
}

public class BrevoEmailService : IEmailService
{
    private const string BrevoSmtpEmailApiUrl = "https://api.brevo.com/v3/smtp/email";

    private readonly IConfiguration _configuration;
    private readonly HttpClient _httpClient;

    public BrevoEmailService(IConfiguration configuration, HttpClient httpClient)
    {
        _configuration = configuration;
        _httpClient = httpClient;
    }

    public async Task SendRegistrationOtpAsync(string toEmail, string displayName, string otp)
    {
        var apiKey = _configuration["Brevo:ApiKey"] ?? _configuration["BrevoApiKey"]
            ?? throw new InvalidOperationException("Brevo API key is not configured.");

        var fromEmail = _configuration["Brevo:FromEmail"]
            ?? throw new InvalidOperationException("Brevo from email is not configured.");

        var fromName = _configuration["Brevo:FromName"] ?? "ChoreMon";

        using var request = new HttpRequestMessage(HttpMethod.Post, BrevoSmtpEmailApiUrl)
        {
            Content = JsonContent.Create(new BrevoEmailRequest(
                new BrevoSender(fromName, fromEmail),
                [new BrevoRecipient(toEmail, displayName)],
                "Your ChoreMon verification code",
                $"<p>Hi {displayName},</p><p>Your verification code is <strong>{otp}</strong>.</p><p>This code expires in 10 minutes.</p>"))
        };

        request.Headers.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        request.Headers.Add("api-key", apiKey);

        var response = await _httpClient.SendAsync(request);
        if (response.IsSuccessStatusCode) return;

        var error = await response.Content.ReadAsStringAsync();
        throw new InvalidOperationException($"Brevo email send failed: {(int)response.StatusCode} {response.ReasonPhrase}. {error}");
    }

    private sealed record BrevoEmailRequest(
        [property: JsonPropertyName("sender")] BrevoSender Sender,
        [property: JsonPropertyName("to")] BrevoRecipient[] To,
        [property: JsonPropertyName("subject")] string Subject,
        [property: JsonPropertyName("htmlContent")] string HtmlContent);

    private sealed record BrevoSender(
        [property: JsonPropertyName("name")] string Name,
        [property: JsonPropertyName("email")] string Email);

    private sealed record BrevoRecipient(
        [property: JsonPropertyName("email")] string Email,
        [property: JsonPropertyName("name")] string Name);
}
