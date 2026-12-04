'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Dropdown, Image, Popconfirm, Tag, message } from 'antd';
import {
  Heart,
  MessageCircle,
  Share2,
  MoreHorizontal,
  Pin,
  Flag,
  Pencil,
  Trash2,
  ExternalLink,
  Eye,
} from 'lucide-react';
import { CommunityLinkedCampaign, CommunityPost, PostCategory } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { useLocalizedFormat } from '@/i18n/useLocalizedFormat';
import { communityService } from '@/services/communityService';
import { getErrorMessage } from '@/lib/errors';

interface PostCardProps {
  post: CommunityPost;
  isDetail?: boolean;
  onUpdated?: (updated: CommunityPost) => void;
  onDeleted?: (postId: string) => void;
  onEdit?: (post: CommunityPost) => void;
  onReport?: (post: CommunityPost) => void;
}

const CATEGORY_COLOR: Record<PostCategory, string> = {
  story: 'blue',
  gratitude: 'green',
  activity: 'cyan',
  discussion: 'purple',
};

export const PostCard: React.FC<PostCardProps> = ({
  post,
  isDetail = false,
  onUpdated,
  onDeleted,
  onEdit,
  onReport,
}) => {
  const translate = useTranslations('ui');
  const { formatDateTime, formatVND } = useLocalizedFormat();
  const { user } = useAuthStore();

  const [liking, setLiking] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [likedByMe, setLikedByMe] = useState(post.likedByMe);

  const authorObj = typeof post.author === 'string' ? null : post.author;
  const authorId = typeof post.author === 'string' ? post.author : post.author?._id || post.author?.id;
  const authorName = authorObj?.fullName || translate('user_1420');
  const authorRole = authorObj?.role;
  const isOwner = Boolean(user && authorId && user.id === authorId);

  const linkedCampaign: CommunityLinkedCampaign | null =
    post.linkedCampaign && typeof post.linkedCampaign !== 'string' ? post.linkedCampaign : null;

  const categoryLabelMap: Record<PostCategory, string> = {
    story: translate('communityStory'),
    gratitude: translate('communityGratitude'),
    activity: translate('communityActivity'),
    discussion: translate('communityDiscussion'),
  };

  const handleToggleLike = async () => {
    if (!user) {
      message.info(translate('communityLoginToPost'));
      return;
    }
    try {
      setLiking(true);
      const res = await communityService.toggleLike(post._id);
      setLikeCount(res.likeCount);
      setLikedByMe(res.likedByMe);
      onUpdated?.({ ...post, likeCount: res.likeCount, likedByMe: res.likedByMe });
    } catch (err) {
      message.error(getErrorMessage(err, translate('unableToLike_1417')));
    } finally {
      setLiking(false);
    }
  };

  const handleShare = async () => {
    try {
      const url = `${window.location.origin}/community/${post._id}`;
      await navigator.clipboard.writeText(url);
      message.success(translate('communityLinkCopied'));
    } catch {
      message.info(`/community/${post._id}`);
    }
  };

  const handleDelete = async () => {
    try {
      await communityService.remove(post._id);
      message.success(translate('communityPostDeleted'));
      onDeleted?.(post._id);
    } catch (err) {
      message.error(getErrorMessage(err, translate('uxDataUnavailable')));
    }
  };

  const menuItems = [
    ...(isOwner && onEdit
      ? [
          {
            key: 'edit',
            icon: <Pencil className="w-4 h-4" />,
            label: translate('communityEdit'),
            onClick: () => onEdit(post),
          },
        ]
      : []),
    ...(isOwner
      ? [
          {
            key: 'delete',
            icon: <Trash2 className="w-4 h-4" />,
            danger: true,
            label: (
              <Popconfirm
                title={translate('communityDeleteConfirm')}
                onConfirm={handleDelete}
                okText={translate('communityDelete')}
              >
                <span>{translate('communityDelete')}</span>
              </Popconfirm>
            ),
          },
        ]
      : []),
    ...(!isOwner && user && onReport
      ? [
          {
            key: 'report',
            icon: <Flag className="w-4 h-4" />,
            label: translate('communityReport'),
            onClick: () => onReport(post),
          },
        ]
      : []),
  ];

  const renderImages = () => {
    if (!post.images || post.images.length === 0) return null;
    if (isDetail) {
      return (
        <Image.PreviewGroup>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            {post.images.map((src, idx) => (
              <div key={idx} className="overflow-hidden rounded-xl border border-n-s200 bg-n-s50">
                <Image
                  src={src}
                  alt={`${post.title} - ${idx + 1}`}
                  className="w-full max-h-80 object-cover"
                />
              </div>
            ))}
          </div>
        </Image.PreviewGroup>
      );
    }

    const displayImages = post.images.slice(0, 3);
    const extraCount = post.images.length - displayImages.length;

    return (
      <div
        className={`grid gap-2 mt-4 ${
          displayImages.length === 1
            ? 'grid-cols-1'
            : displayImages.length === 2
              ? 'grid-cols-2'
              : 'grid-cols-3'
        }`}
      >
        {displayImages.map((src, idx) => {
          const isLastWithMore = idx === displayImages.length - 1 && extraCount > 0;
          return (
            <Link
              key={idx}
              href={`/community/${post._id}`}
              className="relative block overflow-hidden rounded-xl border border-n-s200 bg-n-s50 aspect-[16/10]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${post.title} - ${idx + 1}`}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
              {isLastWithMore && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white font-semibold text-lg">
                  +{extraCount}
                </div>
              )}
            </Link>
          );
        })}
      </div>
    );
  };

  return (
    <article className="bg-white rounded-2xl border border-n-s200 p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow">
      {post.status === 'hidden' && (
        <div className="mb-4 px-3 py-2 rounded-lg bg-w-s50 border border-w-s200 text-w-s800 text-xs font-medium">
          {translate('communityHiddenNotice')}
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-full bg-p-s100 text-p-s700 font-semibold flex items-center justify-center shrink-0">
            {authorName.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-n-s900 text-sm truncate">{authorName}</span>
              {authorRole && (
                <span
                  className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                    authorRole === 'BENEFICIARY'
                      ? 'bg-sec-s50 text-sec-s800 border border-sec-s200'
                      : 'bg-p-s50 text-p-s700 border border-p-s200'
                  }`}
                >
                  {authorRole === 'BENEFICIARY'
                    ? translate('communityBeneficiaryRole')
                    : translate('communityDonorRole')}
                </span>
              )}
              {post.isPinned && (
                <Tag color="gold" className="m-0 inline-flex items-center gap-1 text-[11px]">
                  <Pin className="w-3 h-3" />
                  {translate('communityPinned')}
                </Tag>
              )}
            </div>
            <p className="text-xs text-n-s500 mt-0.5">{formatDateTime(post.createdAt)}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Tag color={CATEGORY_COLOR[post.category] || 'default'} className="m-0 rounded-full px-2.5">
            {categoryLabelMap[post.category]}
          </Tag>
          {menuItems.length > 0 && (
            <Dropdown trigger={['click']} menu={{ items: menuItems }}>
              <button
                type="button"
                aria-label="More actions"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-n-s500 hover:bg-n-s100 cursor-pointer"
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </Dropdown>
          )}
        </div>
      </div>

      <div className="mt-4">
        {isDetail ? (
          <h1 className="text-xl sm:text-2xl font-bold text-n-s900 leading-snug">{post.title}</h1>
        ) : (
          <Link href={`/community/${post._id}`} className="no-underline group">
            <h2 className="text-lg font-bold text-n-s900 group-hover:text-p-s600 transition-colors leading-snug">
              {post.title}
            </h2>
          </Link>
        )}

        <p
          className={`mt-2 text-sm sm:text-[15px] text-n-s700 leading-relaxed whitespace-pre-line ${
            isDetail ? '' : 'line-clamp-4'
          }`}
        >
          {post.content}
        </p>

        {renderImages()}

        {post.tags && post.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-4">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="text-xs text-p-s700 bg-p-s50 px-2.5 py-0.5 rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {linkedCampaign && (
          <Link
            href={`/campaigns/${linkedCampaign._id}`}
            className="mt-4 flex items-center justify-between gap-3 p-3 rounded-xl border border-p-s100 bg-p-s50/50 hover:bg-p-s50 transition-colors no-underline"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-p-s700">
                {translate('communityLinkedCampaign')}
              </p>
              <p className="text-sm font-semibold text-n-s900 truncate mt-0.5">
                {linkedCampaign.title}
              </p>
              {typeof linkedCampaign.raisedAmount === 'number' &&
                typeof linkedCampaign.targetAmount === 'number' &&
                linkedCampaign.targetAmount > 0 && (
                  <p className="text-xs text-n-s600 mt-0.5">
                    {formatVND(linkedCampaign.raisedAmount)} / {formatVND(linkedCampaign.targetAmount)}
                  </p>
                )}
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-p-s700 shrink-0">
              {translate('communityViewCampaign')}
              <ExternalLink className="w-3.5 h-3.5" />
            </span>
          </Link>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-n-s100 flex items-center justify-between gap-2 text-sm text-n-s600">
        <div className="flex items-center gap-1 sm:gap-3">
          <button
            type="button"
            disabled={liking}
            onClick={handleToggleLike}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              likedByMe
                ? 'bg-e-s50 text-e-s600 font-semibold'
                : 'hover:bg-n-s100 text-n-s600'
            }`}
          >
            <Heart className={`w-4 h-4 ${likedByMe ? 'fill-e-s500 text-e-s500' : ''}`} />
            <span>{likeCount}</span>
          </button>

          <Link
            href={`/community/${post._id}#comments`}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-n-s100 text-n-s600 no-underline"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{post.commentCount}</span>
          </Link>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-n-s100 text-n-s600 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">{translate('communityShare')}</span>
          </button>
        </div>

        <div className="inline-flex items-center gap-1 text-xs text-n-s400">
          <Eye className="w-3.5 h-3.5" />
          <span>{post.viewCount}</span>
        </div>
      </div>
    </article>
  );
};
