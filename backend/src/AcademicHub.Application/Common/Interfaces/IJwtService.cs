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
