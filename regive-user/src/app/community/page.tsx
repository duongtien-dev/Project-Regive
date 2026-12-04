'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Alert, Button, Pagination, Select, Tabs } from 'antd';
import { PenSquare, ShieldCheck, Sparkles, ArrowRight, RefreshCw } from 'lucide-react';
import { communityService } from '@/services/communityService';
import { CommunityPost, PostCategory } from '@/types';
import { useAuthStore } from '@/store/useAuthStore';
import { PostCard } from '@/components/community/PostCard';
import { CreatePostModal } from '@/components/community/CreatePostModal';
import { ReportPostModal } from '@/components/community/ReportPostModal';
import { SearchInput } from '@/components/shared/SearchInput';
import { EmptyState } from '@/components/shared/EmptyState';
import { TableSkeleton } from '@/components/shared/LoadingSkeleton';
import { getErrorMessage } from '@/lib/errors';

export default function CommunityPage() {
  const translate = useTranslations('ui');
  const router = useRouter();
  const { user } = useAuthStore();

  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [category, setCategory] = useState<PostCategory | 'all'>('all');
  const [sort, setSort] = useState<'latest' | 'popular'>('latest');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [composerOpen, setComposerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<CommunityPost | null>(null);
  const [reportingPost, setReportingPost] = useState<CommunityPost | null>(null);

  const triggerReload = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let active = true;
    communityService
      .list({
        category,
        sort,
        search: search.trim() || undefined,
        page,
        limit,
      })
      .then((data) => {
        if (!active) return;
        setPosts(data.posts);
        setTotal(data.total);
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
  }, [category, sort, search, page, limit, reloadKey, translate]);

  const handleOpenComposer = () => {
    if (!user) {
      router.push('/login?redirect=/community');
      return;
    }
    setEditingPost(null);
    setComposerOpen(true);
  };

  const handlePostSaved = (saved: CommunityPost, isEdit: boolean) => {
    if (isEdit) {
      setPosts((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
    } else {
      setPosts((prev) => [saved, ...prev]);
      setTotal((prev) => prev + 1);
    }
  };

  const handlePostDeleted = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId));
    setTotal((prev) => Math.max(0, prev - 1));
  };

  const tabItems = [
    { key: 'all', label: translate('communityAll') },
    { key: 'story', label: translate('communityStory') },
    { key: 'gratitude', label: translate('communityGratitude') },
    { key: 'activity', label: translate('communityActivity') },
    { key: 'discussion', label: translate('communityDiscussion') },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <section className="rounded-2xl bg-gradient-to-r from-p-s700 to-p-s500 text-white p-6 sm:p-8 mb-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="max-w-2xl">
            <h1 className="text-2xl sm:text-3xl font-bold text-white m-0">
              {translate('communityTitle')}
            </h1>
            <p className="text-sm sm:text-base text-white/90 mt-2 mb-0">
              {translate('communitySubtitle')}
            </p>
          </div>
          <Button
            type="primary"
            size="large"
            icon={<PenSquare className="w-4 h-4" />}
            onClick={handleOpenComposer}
            className="bg-white text-p-s700 hover:bg-n-s100 border-0 font-semibold h-11 px-5 rounded-xl shrink-0"
          >
            {translate('shareStoryBtn')}
          </Button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="bg-white rounded-2xl border border-n-s200 p-4 shadow-sm space-y-3">
            <Tabs
              activeKey={category}
              onChange={(key) => {
                setCategory(key as PostCategory | 'all');
                setPage(1);
              }}
              items={tabItems}
              className="mb-0"
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <SearchInput
                  value={search}
                  onSearch={(val) => {
                    setSearch(val);
                    setPage(1);
                  }}
                  placeholder={translate('communitySearchPlaceholder')}
                  size="middle"
                />
              </div>
              <Select
                value={sort}
                onChange={(val) => {
                  setSort(val);
                  setPage(1);
                }}
                className="w-full sm:w-44"
                options={[
                  { value: 'latest', label: translate('communitySortLatest') },
                  { value: 'popular', label: translate('communitySortPopular') },
                ]}
              />
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              <TableSkeleton rows={4} />
              <TableSkeleton rows={4} />
            </div>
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
              onAction={handleOpenComposer}
            />
          ) : (
            <>
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post._id}
                    post={post}
                    onUpdated={(updated) =>
                      setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)))
                    }
                    onDeleted={handlePostDeleted}
                    onEdit={(p) => {
                      setEditingPost(p);
                      setComposerOpen(true);
                    }}
                    onReport={(p) => setReportingPost(p)}
                  />
                ))}
              </div>

              {total > limit && (
                <div className="flex justify-center pt-2">
                  <Pagination
                    current={page}
                    pageSize={limit}
                    total={total}
                    onChange={(nextPage) => setPage(nextPage)}
                    showSizeChanger={false}
                  />
                </div>
              )}
            </>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-n-s200 p-5 shadow-sm">
            <h3 className="text-base font-bold text-n-s900 flex items-center gap-2 mb-3">
              <ShieldCheck className="w-5 h-5 text-p-s600" />
              <span>{translate('communityGuidelinesTitle')}</span>
            </h3>
            <ul className="space-y-2.5 text-sm text-n-s600 pl-4 list-disc mb-0">
              <li>{translate('communityGuideline1')}</li>
              <li>{translate('communityGuideline2')}</li>
              <li>{translate('communityGuideline3')}</li>
            </ul>
          </div>

          <div className="bg-p-s50 rounded-2xl border border-p-s100 p-5">
            <h3 className="text-base font-bold text-p-s900 flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-p-s600" />
              <span>{translate('uxCampaignsNeedSupport')}</span>
            </h3>
            <p className="text-sm text-p-s800 mb-4">{translate('uxCampaignsDescription')}</p>
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-p-s700 hover:text-p-s900 no-underline"
            >
              <span>{translate('uxExploreCampaigns')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </aside>
      </div>

      <CreatePostModal
        open={composerOpen}
        editingPost={editingPost}
        onClose={() => {
          setComposerOpen(false);
          setEditingPost(null);
        }}
        onSuccess={handlePostSaved}
      />

      <ReportPostModal post={reportingPost} onClose={() => setReportingPost(null)} />
    </div>
  );
}
