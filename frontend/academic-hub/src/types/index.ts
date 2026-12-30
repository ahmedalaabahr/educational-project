// ═══════════════════════════════════════════════════════════════════════════════
// FILE: frontend/academic-hub/src/types/index.ts
// ═══════════════════════════════════════════════════════════════════════════════

export type UserRole = "Student" | "Contributor" | "Admin";
export type ResourceType = "PDF" | "VideoLink" | "ExternalLink" | "Markdown";

export interface User {
  id: string;
  fullName: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  isBanned: boolean;
  createdAt: string;
  avatarUrl?: string;
}

export interface Course {
  id: string;
  name: string;
  code: string;
  description: string;
  academicYear: 1 | 2 | 3 | 4;
  semester: 1 | 2;
  thumbnailUrl?: string;
  isActive: boolean;
  resourceCount: number;
}

export interface Resource {
  id: string;
  title: string;
  description?: string;
  type: ResourceType;
  filePathOrUrl: string;
  fileSizeBytes?: number;
  totalDownloads: number;
  isApproved: boolean;
  isRejected: boolean;
  rejectionReason?: string;
  orderIndex: number;
  courseId: string;
  uploadedById: string;
  uploadedBy: string;
  createdAt: string;
}

export interface Comment {
  id: string;
  text: string;
  isDeleted: boolean;
  userId: string;
  author: string;
  authorEmail: string;
  resourceId: string;
  resourceTitle: string;
  courseName: string;
  createdAt: string;
}

export interface AnalyticsOverview {
  totalStudents: number;
  totalContribs: number;
  totalCourses: number;
  pendingReviews: number;
  totalResources: number;
  topDownloaded: {
    id: string;
    title: string;
    totalDownloads: number;
    courseName: string;
  }[];
  topContributors: {
    userId: string;
    userName: string;
    uploadsCount: number;
  }[];
}

export interface PaginatedResponse<T> {
  total: number;
  page: number;
  size: number;
  data: T[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}
