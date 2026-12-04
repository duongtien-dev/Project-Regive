'use client';

import React, { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Form, Input, Modal, Select, Upload, message } from 'antd';
import type { UploadFile } from 'antd';
import { ImagePlus } from 'lucide-react';
import { Campaign, CommunityPost, CreatePostPayload, PostCategory } from '@/types';
import { campaignService } from '@/services/campaignService';
import { communityService } from '@/services/communityService';
import { uploadService } from '@/services/uploadService';
import { getErrorMessage } from '@/lib/errors';

interface CreatePostModalProps {
  open: boolean;
  editingPost?: CommunityPost | null;
  onClose: () => void;
  onSuccess: (post: CommunityPost, isEdit: boolean) => void;
}

const PostComposerForm: React.FC<{
  editingPost?: CommunityPost | null;
  campaigns: Campaign[];
  onClose: () => void;
  onSuccess: (post: CommunityPost, isEdit: boolean) => void;
}> = ({ editingPost, campaigns, onClose, onSuccess }) => {
  const translate = useTranslations('ui');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [fileList, setFileList] = useState<UploadFile[]>(() =>
    editingPost
      ? (editingPost.images || []).map((url, idx) => ({
          uid: `existing-${idx}`,
          name: `image-${idx + 1}`,
          status: 'done',
          url,
        }))
      : []
  );

  const initialValues = editingPost
    ? {
        title: editingPost.title,
        category: editingPost.category,
        content: editingPost.content,
        tags: editingPost.tags || [],
        linkedCampaign:
          typeof editingPost.linkedCampaign === 'string'
            ? editingPost.linkedCampaign
            : editingPost.linkedCampaign?._id || undefined,
      }
    : { category: 'story' as PostCategory, tags: [] };

  const handleFinish = async (values: {
    title: string;
    category: PostCategory;
    content: string;
    tags?: string[];
    linkedCampaign?: string;
  }) => {
    try {
      setSubmitting(true);

      const existingUrls = fileList
        .filter((f) => f.url && !f.originFileObj)
        .map((f) => f.url as string);
      const newFiles = fileList
        .filter((f) => f.originFileObj)
        .map((f) => f.originFileObj as File);

      let uploadedUrls: string[] = [];
      if (newFiles.length > 0) {
        const res = await uploadService.uploadMultipleImages(newFiles);
        uploadedUrls = res.files.map((f) => f.url);
      }

      const payload: CreatePostPayload = {
        title: values.title.trim(),
        category: values.category,
        content: values.content.trim(),
        tags: values.tags || [],
        images: [...existingUrls, ...uploadedUrls].slice(0, 5),
        linkedCampaign: values.linkedCampaign || null,
      };

      if (editingPost) {
        const updated = await communityService.update(editingPost._id, payload);
        message.success(translate('communityPostUpdated'));
        onSuccess(updated, true);
      } else {
        const created = await communityService.create(payload);
        message.success(translate('communityPostCreated'));
        onSuccess(created, false);
      }
      onClose();
    } catch (err) {
      message.error(getErrorMessage(err, translate('uxDataUnavailable')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      initialValues={initialValues}
      onFinish={handleFinish}
      className="mt-4"
    >
      <Form.Item
        name="title"
        label={translate('communityFieldTitle')}
        rules={[
          { required: true, message: translate('communityFieldTitle') },
          { min: 3, max: 200 },
        ]}
      >
        <Input placeholder={translate('communityFieldTitlePlaceholder')} size="large" />
      </Form.Item>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Form.Item
          name="category"
          label={translate('communityFieldCategory')}
          rules={[{ required: true }]}
        >
          <Select
            size="large"
            options={[
              { value: 'story', label: translate('communityStory') },
              { value: 'gratitude', label: translate('communityGratitude') },
              { value: 'activity', label: translate('communityActivity') },
              { value: 'discussion', label: translate('communityDiscussion') },
            ]}
          />
        </Form.Item>

        <Form.Item name="linkedCampaign" label={translate('communityFieldCampaign')}>
          <Select
            size="large"
            allowClear
            showSearch
            optionFilterProp="label"
            placeholder={translate('communityFieldCampaignPlaceholder')}
            options={campaigns.map((c) => ({ value: c._id, label: c.title }))}
          />
        </Form.Item>
      </div>

      <Form.Item
        name="content"
        label={translate('communityFieldContent')}
        rules={[
          { required: true, message: translate('communityFieldContent') },
          { min: 10, max: 5000 },
        ]}
      >
        <Input.TextArea
          rows={5}
          showCount
          maxLength={5000}
          placeholder={translate('communityFieldContentPlaceholder')}
        />
      </Form.Item>

      <Form.Item name="tags" label={translate('communityFieldTags')}>
        <Select
          mode="tags"
          size="large"
          tokenSeparators={[',']}
          maxCount={8}
          placeholder={translate('communityFieldTagsPlaceholder')}
        />
      </Form.Item>

      <Form.Item label={translate('communityFieldImages')}>
        <Upload
          listType="picture-card"
          accept="image/*"
          multiple
          maxCount={5}
          fileList={fileList}
          beforeUpload={() => false}
          onChange={({ fileList: nextList }) => setFileList(nextList.slice(0, 5))}
        >
          {fileList.length < 5 && (
            <div className="flex flex-col items-center justify-center text-n-s500">
              <ImagePlus className="w-5 h-5 mb-1" />
              <span className="text-xs">Upload</span>
            </div>
          )}
        </Upload>
      </Form.Item>

      <div className="flex justify-end gap-2 pt-2">
        <Button onClick={onClose}>Hủy</Button>
        <Button
          type="primary"
          htmlType="submit"
          loading={submitting}
          className="bg-p-s600 hover:bg-p-s700"
        >
          {editingPost ? translate('communitySaveBtn') : translate('communityPublishBtn')}
        </Button>
      </div>
    </Form>
  );
};

export const CreatePostModal: React.FC<CreatePostModalProps> = ({
  open,
  editingPost,
  onClose,
  onSuccess,
}) => {
  const translate = useTranslations('ui');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    if (!open) return;
    campaignService
      .listPublic({ status: 'active' })
      .then(setCampaigns)
      .catch(() => setCampaigns([]));
  }, [open]);

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={640}
      destroyOnHidden
      title={editingPost ? translate('communityEditTitle') : translate('communityCreateTitle')}
    >
      {open && (
        <PostComposerForm
          key={editingPost?._id || 'new'}
          editingPost={editingPost}
          campaigns={campaigns}
          onClose={onClose}
          onSuccess={onSuccess}
        />
      )}
    </Modal>
  );
};
