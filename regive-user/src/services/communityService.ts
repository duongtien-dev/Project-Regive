import { apiClient } from './apiClient';
import {
  ApiResponse,
  CommunityPost,
  CreatePostPayload,
  PostCategory,
  ReportPostPayload,
  UpdatePostPayload,
} from '@/types';

export type ListCommunityParams = {
  category?: PostCategory | 'all';
  search?: string;
  tag?: string;
  campaignId?: string;
  authorId?: string;
  mine?: boolean;
  sort?: 'latest' | 'popular';
  page?: number;
  limit?: number;
};

export const communityService = {
  async list(
    params?: ListCommunityParams
  ): Promise<{ posts: CommunityPost[]; total: number; page: number; limit: number }> {
    const res = await apiClient.get<
      ApiResponse<{ posts: CommunityPost[]; total: number; page: number; limit: number }>
    >('/community', { params });
    return res.data.data;
  },

  async getById(id: string): Promise<CommunityPost> {
    const res = await apiClient.get<ApiResponse<{ post: CommunityPost }>>(`/community/${id}`);
    return res.data.data.post;
  },

  async create(payload: CreatePostPayload): Promise<CommunityPost> {
    const res = await apiClient.post<ApiResponse<{ post: CommunityPost }>>('/community', payload);
    return res.data.data.post;
  },

  async update(id: string, payload: UpdatePostPayload): Promise<CommunityPost> {
    const res = await apiClient.patch<ApiResponse<{ post: CommunityPost }>>(
      `/community/${id}`,
      payload
    );
    return res.data.data.post;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete<ApiResponse<null>>(`/community/${id}`);
  },

  async toggleLike(
    id: string
  ): Promise<{ _id: string; likeCount: number; likedByMe: boolean }> {
    const res = await apiClient.post<
      ApiResponse<{ post: { _id: string; likeCount: number; likedByMe: boolean } }>
    >(`/community/${id}/like`);
    return res.data.data.post;
  },

  async report(
    id: string,
    payload: ReportPostPayload
  ): Promise<{ reportCount: number; status: string }> {
    const res = await apiClient.post<
      ApiResponse<{ reportCount: number; status: string }>
    >(`/community/${id}/report`, payload);
    return res.data.data;
  },
};
