'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Alert, Button } from 'antd';
import { PenSquare, RefreshCw } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { communityService } from '@/services/communityService';
import { CommunityPost } from '@/types';
import { PostCard } from '@/components/community/PostCard';
import { CreatePostModal } from '@/components/community/CreatePostModal';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { getErrorMessage } from '@/lib/errors';

export default function MyPostsPage() {
  const translate = useTranslations('ui');

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<CommunityPost | null>(null);

  const triggerReload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    communityService
      .list({ mine: true, limit: 50 })
      .then((data) => {
        if (!active) return;
        setPosts(data.posts);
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
  }, [reloadKey, translate]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-n-s900 m-0">{translate('myPostsTitle')}</h1>
            <p className="text-sm text-n-s600 mt-1 mb-0">{translate('myPostsSubtitle')}</p>
          </div>
          <Button
            type="primary"
            icon={<PenSquare className="w-4 h-4" />}
            onClick={() => {
              setEditingPost(null);
              setComposerOpen(true);
            }}
            className="bg-p-s600 hover:bg-p-s700 rounded-lg"
          >
            {translate('shareStoryBtn')}
          </Button>
        </div>

        {loading ? (
          <TableSkeleton rows={5} />
        ) : error ? (
          <Alert
            type="error"
            showIcon
            message={translate('uxDataUnavailable')}
            description={error}
            action={
              <Button size="small" icon={<RefreshCw className="w-3.5 h-3.5" />} onClick={triggerReload}>
                Retry
              </Button>
            }
          />
        ) : posts.length === 0 ? (
          <EmptyState
            title={translate('communityEmpty')}
            description={translate('communityEmptyDesc')}
            actionText={translate('shareStoryBtn')}
            onAction={() => {
              setEditingPost(null);
              setComposerOpen(true);
            }}
          />
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard
                key={post._id}
                post={post}
                onUpdated={(updated) =>
                  setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
                }
                onDeleted={(postId) => setPosts((prev) => prev.filter((p) => p._id !== postId))}
                onEdit={(p) => {
                  setEditingPost(p);
                  setComposerOpen(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      <CreatePostModal
        open={composerOpen}
        editingPost={editingPost}
        onClose={() => {
          setComposerOpen(false);
          setEditingPost(null);
        }}
        onSuccess={(saved, isEdit) => {
          if (isEdit) {
            setPosts((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
          } else {
            setPosts((prev) => [saved, ...prev]);
          }
        }}
      />
    </DashboardLayout>
  );
}
