'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert, Button } from 'antd';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { communityService } from '@/services/communityService';
import { CommunityPost } from '@/types';
import { PostCard } from '@/components/community/PostCard';
import { CreatePostModal } from '@/components/community/CreatePostModal';
import { ReportPostModal } from '@/components/community/ReportPostModal';
import { CommentSection } from '@/components/shared/CommentSection';
import { DetailSkeleton } from '@/components/shared/LoadingSkeleton';
import { getErrorMessage } from '@/lib/errors';

export default function CommunityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const translate = useTranslations('ui');
  const postId = typeof params?.id === 'string' ? params.id : '';

  const [post, setPost] = useState<CommunityPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [reportingPost, setReportingPost] = useState<CommunityPost | null>(null);

  const triggerReload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!postId) return;
    let active = true;
    communityService
      .getById(postId)
      .then((data) => {
        if (!active) return;
        setPost(data);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        setError(getErrorMessage(err, translate('uxDataUnavailable')));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [postId, reloadKey, translate]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <Link
          href="/community"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-p-s700 hover:text-p-s900 no-underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{translate('communityBackToFeed')}</span>
        </Link>
      </div>

      {loading ? (
        <DetailSkeleton />
      ) : error || !post ? (
        <Alert
          type="error"
          showIcon
          message={translate('uxDataUnavailable')}
          description={error || translate('communityEmpty')}
          action={
            <Button size="small" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={triggerReload}>
              Retry
            </Button>
          }
        />
      ) : (
        <>
          <PostCard
            post={post}
            isDetail
            onUpdated={(updated) => setPost(updated)}
            onDeleted={() => router.push('/community')}
            onEdit={() => setEditOpen(true)}
            onReport={(p) => setReportingPost(p)}
          />

          <div id="comments">
            <CommentSection targetType="post" targetId={post._id} />
          </div>

          <CreatePostModal
            open={editOpen}
            editingPost={post}
            onClose={() => setEditOpen(false)}
            onSuccess={(updated) => setPost(updated)}
          />

          <ReportPostModal post={reportingPost} onClose={() => setReportingPost(null)} />
        </>
      )}
    </div>
  );
}
