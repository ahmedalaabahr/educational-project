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
