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
