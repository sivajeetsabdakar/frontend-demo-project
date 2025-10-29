using InventoryManagement.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace InventoryManagement.Controllers
{
    [Route("api/auth")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IConfiguration _configuration;
        private readonly ILogger<AuthController> _logger;

        public AuthController(IConfiguration configuration, ILogger<AuthController> logger)
        {
            _configuration = configuration;
            _logger = logger;
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] LoginModel loginModel)
        {
            if (loginModel == null || string.IsNullOrEmpty(loginModel.Username) || string.IsNullOrEmpty(loginModel.Password))
            {
                return BadRequest("Username or password is missing.");
            }

            if (IsValidUser(loginModel.Username, loginModel.Password))
            {
                var claims = new[]
                {
                    new Claim(ClaimTypes.Name, loginModel.Username),
                    new Claim(ClaimTypes.Role, "User")  
                };

                if (loginModel.Username == "admin") 
                {
                    claims = claims.Concat(new[] { new Claim(ClaimTypes.Role, "Admin") }).ToArray();
                }

                var secretKey = _configuration["Jwt:Key"];
                var issuer = _configuration["Jwt:Issuer"];
                var audience = _configuration["Jwt:Audience"];

                if (string.IsNullOrEmpty(secretKey) || string.IsNullOrEmpty(issuer) || string.IsNullOrEmpty(audience))
                {
                    _logger.LogError("JWT settings are not configured correctly.");
                    return StatusCode(500, "JWT configuration is missing.");
                }

                var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
                var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

                var token = new JwtSecurityToken(
                    issuer: issuer,
                    audience: audience,
                    claims: claims,
                    expires: DateTime.Now.AddMinutes(60),
                    signingCredentials: credentials
                );

                var tokenHandler = new JwtSecurityTokenHandler();
                var jwtToken = tokenHandler.WriteToken(token);

                _logger.LogInformation("Generated JWT for user: {Username}", loginModel.Username);
                return Ok(new { Token = jwtToken });
            }

            _logger.LogWarning("Invalid login attempt for user: {Username}", loginModel.Username);
            return Unauthorized("Invalid credentials");
        }

        private bool IsValidUser(string username, string password)
        {
            return (username == "testuser" && password == "password123") ||
                   (username == "admin" && password == "admin");
        }
    }
}
