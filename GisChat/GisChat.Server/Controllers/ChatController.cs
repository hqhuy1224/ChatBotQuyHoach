
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json.Serialization;

namespace GisChat.Server.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly IConfiguration _configuration;

        public ChatController(
            IHttpClientFactory httpClientFactory,
            IConfiguration configuration)
        {
            _httpClientFactory = httpClientFactory;
            _configuration = configuration;
        }

        [HttpPost]
        public async Task<IActionResult> SendMessage(
            [FromBody] ChatRequest request)
        {
            var apiKey = _configuration["Dify:ApiKey"];
            var baseUrl = _configuration["Dify:BaseUrl"];

            if (string.IsNullOrEmpty(apiKey) ||
                string.IsNullOrEmpty(baseUrl))
            {
                return StatusCode(500, "Chưa cấu hình Dify API.");
            }

            var client = _httpClientFactory.CreateClient();

            var payload = new Dictionary<string, object>
            {
                ["inputs"] = new { },
                ["query"] = request.Query,
                ["user"] = request.User,
                ["response_mode"] = "blocking"
            };

            // Nếu đã có conversation_id thì gửi lại để duy trì hội thoại
            if (!string.IsNullOrEmpty(request.ConversationId))
            {
                payload["conversation_id"] = request.ConversationId;
            }

            using var message = new HttpRequestMessage(
                HttpMethod.Post,
                $"{baseUrl}/v1/chat-messages"
            );

            message.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", apiKey);

            message.Content = JsonContent.Create(payload);

            try
            {
                var response = await client.SendAsync(message);
                var responseBody = await response.Content.ReadAsStringAsync();

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(
                        (int)response.StatusCode,
                        new { error = "Dify API trả về lỗi.", detail = responseBody }
                    );
                }

                var difyResult =
                    System.Text.Json.JsonSerializer.Deserialize<DifyResponse>(
                        responseBody,
                        new System.Text.Json.JsonSerializerOptions
                        {
                            PropertyNameCaseInsensitive = true
                        });

                return Ok(new
                {
                    answer = difyResult?.Answer,
                    conversation_id = difyResult?.ConversationId,
                    message_id = difyResult?.MessageId
                });
            }
            catch (HttpRequestException ex)
            {
                return StatusCode(502, new
                {
                    error = "Không thể kết nối đến Dify.",
                    detail = ex.Message
                });
            }
        }

        // Dừng một tác vụ đang chạy trên Dify
        [HttpPost("{taskId}/stop")]
        public async Task<IActionResult> StopChat(
            string taskId,
            [FromBody] StopChatRequest request)
        {
            var apiKey = _configuration["Dify:ApiKey"];
            var baseUrl = _configuration["Dify:BaseUrl"];

            if (string.IsNullOrEmpty(apiKey) ||
                string.IsNullOrEmpty(baseUrl))
            {
                return StatusCode(500, "Chưa cấu hình Dify API.");
            }

            if (string.IsNullOrWhiteSpace(taskId))
            {
                return BadRequest("Task ID không hợp lệ.");
            }

            var client = _httpClientFactory.CreateClient();

            var payload = new
            {
                user = request.User
            };

            using var message = new HttpRequestMessage(
                HttpMethod.Post,
                $"{baseUrl.TrimEnd('/')}/v1/chat-messages/{Uri.EscapeDataString(taskId)}/stop"
            );

            message.Headers.Authorization =
                new AuthenticationHeaderValue("Bearer", apiKey);

            message.Content = JsonContent.Create(payload);

            try
            {
                using var response = await client.SendAsync(
                    message,
                    HttpContext.RequestAborted
                );

                var responseBody =
                    await response.Content.ReadAsStringAsync(
                        HttpContext.RequestAborted
                    );

                if (!response.IsSuccessStatusCode)
                {
                    return StatusCode(
                        (int)response.StatusCode,
                        new
                        {
                            error = "Không thể dừng tác vụ trên Dify.",
                            detail = responseBody
                        }
                    );
                }

                return Ok(new
                {
                    success = true,
                    message = "Đã gửi yêu cầu dừng tác vụ.",
                    detail = responseBody
                });
            }
            catch (HttpRequestException ex)
            {
                return StatusCode(502, new
                {
                    error = "Không thể kết nối đến Dify.",
                    detail = ex.Message
                });
            }
        }
    }

    public class ChatRequest
    {
        public string Query { get; set; } = string.Empty;

        public string User { get; set; } = "gis-chat-user";

        public string? ConversationId { get; set; }
    }

    public class DifyResponse
    {
        [JsonPropertyName("answer")]
        public string? Answer { get; set; }

        [JsonPropertyName("conversation_id")]
        public string? ConversationId { get; set; }

        [JsonPropertyName("message_id")]
        public string? MessageId { get; set; }
    }

    public class StopChatRequest
    {
        public string User { get; set; } = "gis-chat-user";
    }
}
