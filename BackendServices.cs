// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.Application/DTOs/CourseDto.cs
// ═══════════════════════════════════════════════════════════════════════════════
namespace AcademicHub.Application.DTOs;

public record CreateCourseDto(
    string Name,
    string Code,
    string Description,
    int AcademicYear,
    int Semester
);

public record UpdateCourseDto(
    string Name,
    string Description,
    int AcademicYear,
    int Semester,
    bool IsActive
);

public record ChangeRoleDto(string NewRole);

public record RejectResourceDto(string Reason);

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.Application/Common/Interfaces/IApplicationDbContext.cs
// ═══════════════════════════════════════════════════════════════════════════════
using AcademicHub.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.Application.Common.Interfaces;

public interface IApplicationDbContext
{
    DbSet<User> Users { get; }
    DbSet<Course> Courses { get; }
    DbSet<Resource> Resources { get; }
    DbSet<Comment> Comments { get; }
    DbSet<ResourceBookmark> ResourceBookmarks { get; }
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.Application/Common/Interfaces/IJwtService.cs
// ═══════════════════════════════════════════════════════════════════════════════
using AcademicHub.Domain.Entities;

namespace AcademicHub.Application.Common.Interfaces;

public interface IJwtService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.Infrastructure/Services/JwtService.cs
// ═══════════════════════════════════════════════════════════════════════════════
using AcademicHub.Application.Common.Interfaces;
using AcademicHub.Domain.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;

namespace AcademicHub.Infrastructure.Services;

public class JwtService : IJwtService
{
    private readonly IConfiguration _config;

    public JwtService(IConfiguration config) => _config = config;

    public string GenerateAccessToken(User user)
    {
        var jwtSettings = _config.GetSection("JwtSettings");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["SecretKey"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Name, user.FullName),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
        };

        var token = new JwtSecurityToken(
            issuer:   jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims:   claims,
            expires:  DateTime.UtcNow.AddMinutes(int.Parse(jwtSettings["AccessTokenExpiryMinutes"]!)),
            signingCredentials: creds
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public string GenerateRefreshToken()
    {
        var bytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(bytes);
        return Convert.ToBase64String(bytes);
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.WebAPI/Controllers/AuthController.cs
// ═══════════════════════════════════════════════════════════════════════════════
using AcademicHub.Application.Common.Interfaces;
using AcademicHub.Domain.Entities;
using AcademicHub.Domain.Enums;
using AcademicHub.Infrastructure.Persistence;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AcademicHub.WebAPI.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _db;
    private readonly IJwtService _jwt;
    private readonly IConfiguration _config;

    public AuthController(ApplicationDbContext db, IJwtService jwt, IConfiguration config)
    {
        _db = db; _jwt = jwt; _config = config;
    }

    // POST /api/auth/register
    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest req)
    {
        if (await _db.Users.AnyAsync(u => u.Email == req.Email.ToLower()))
            return Conflict(new { message = "An account with this email already exists." });

        var user = new User
        {
            FullName     = req.FullName.Trim(),
            Email        = req.Email.Trim().ToLower(),
            // BCrypt with cost factor 12 — intentionally slow for password hashing
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(req.Password, workFactor: 12),
            Role         = UserRole.Student,
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();

        var accessToken  = _jwt.GenerateAccessToken(user);
        var refreshToken = _jwt.GenerateRefreshToken();

        user.RefreshToken       = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        SetTokenCookies(accessToken, refreshToken);

        return Ok(new
        {
            user = new { user.Id, user.FullName, user.Email, Role = user.Role.ToString() }
        });
    }

    // POST /api/auth/login
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == req.Email.ToLower() && !u.IsBanned);

        if (user is null || !BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash))
            return Unauthorized(new { message = "Invalid email or password." });

        if (!user.IsActive)
            return Unauthorized(new { message = "This account has been deactivated." });

        var accessToken  = _jwt.GenerateAccessToken(user);
        var refreshToken = _jwt.GenerateRefreshToken();

        user.RefreshToken       = refreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        SetTokenCookies(accessToken, refreshToken);

        return Ok(new
        {
            user = new { user.Id, user.FullName, user.Email, Role = user.Role.ToString() }
        });
    }

    // POST /api/auth/refresh
    [HttpPost("refresh")]
    public async Task<IActionResult> RefreshToken()
    {
        var refreshToken = Request.Cookies["refresh_token"];
        if (string.IsNullOrEmpty(refreshToken))
            return Unauthorized();

        var user = await _db.Users.FirstOrDefaultAsync(u =>
            u.RefreshToken == refreshToken &&
            u.RefreshTokenExpiry > DateTime.UtcNow);

        if (user is null) return Unauthorized(new { message = "Invalid or expired refresh token." });

        var newAccessToken  = _jwt.GenerateAccessToken(user);
        var newRefreshToken = _jwt.GenerateRefreshToken();

        user.RefreshToken       = newRefreshToken;
        user.RefreshTokenExpiry = DateTime.UtcNow.AddDays(7);
        await _db.SaveChangesAsync();

        SetTokenCookies(newAccessToken, newRefreshToken);
        return Ok(new { message = "Token refreshed." });
    }

    // POST /api/auth/logout
    [HttpPost("logout")]
    [Authorize]
    public async Task<IActionResult> Logout()
    {
        var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value!);
        var user   = await _db.Users.FindAsync(userId);
        if (user is not null)
        {
            user.RefreshToken       = null;
            user.RefreshTokenExpiry = null;
            await _db.SaveChangesAsync();
        }

        // Clear both cookies
        Response.Cookies.Delete("access_token");
        Response.Cookies.Delete("refresh_token");

        return Ok(new { message = "Logged out." });
    }

    // ── Helpers ──────────────────────────────────────────────────────────────
    private void SetTokenCookies(string accessToken, string refreshToken)
    {
        var cookieOpts = new CookieOptions
        {
            HttpOnly  = true,                // JS cannot read this cookie
            Secure    = true,                // HTTPS only
            SameSite  = SameSiteMode.Strict, // CSRF protection
        };

        Response.Cookies.Append("access_token", accessToken, cookieOpts with
        {
            Expires = DateTimeOffset.UtcNow.AddMinutes(
                int.Parse(_config["JwtSettings:AccessTokenExpiryMinutes"]!))
        });

        Response.Cookies.Append("refresh_token", refreshToken, cookieOpts with
        {
            Expires = DateTimeOffset.UtcNow.AddDays(7),
            Path    = "/api/auth/refresh" // Refresh cookie only sent to this path
        });
    }
}

// ═══════════════════════════════════════════════════════════════════════════════
// FILE: src/AcademicHub.WebAPI/Controllers/AuthController.cs — Request Models
// ═══════════════════════════════════════════════════════════════════════════════
public record RegisterRequest(
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MinLength(2)]
    string FullName,

    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.EmailAddress]
    string Email,

    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.MinLength(8)]
    string Password
);

public record LoginRequest(
    [System.ComponentModel.DataAnnotations.Required]
    [System.ComponentModel.DataAnnotations.EmailAddress]
    string Email,

    [System.ComponentModel.DataAnnotations.Required]
    string Password
);
