'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button, Form, Input, Modal, Radio, message } from 'antd';
import { CommunityPost, ReportReason } from '@/types';
import { communityService } from '@/services/communityService';
import { getErrorMessage } from '@/lib/errors';

interface ReportPostModalProps {
  post: CommunityPost | null;
  onClose: () => void;
}

const REASONS: { value: ReportReason; labelVi: string }[] = [
  { value: 'spam', labelVi: 'Tin rác / Quảng cáo không phù hợp' },
  { value: 'misleading', labelVi: 'Thông tin sai sự thật / Kêu gọi chuyển khoản cá nhân' },
  { value: 'inappropriate', labelVi: 'Nội dung phản cảm / Không phù hợp' },
  { value: 'harassment', labelVi: 'Quấy rối / Công kích cá nhân' },
  { value: 'other', labelVi: 'Lý do khác' },
];

export const ReportPostModal: React.FC<ReportPostModalProps> = ({ post, onClose }) => {
  const translate = useTranslations('ui');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);

  const handleFinish = async (values: { reason: ReportReason; description?: string }) => {
    if (!post) return;
    try {
      setSubmitting(true);
      await communityService.report(post._id, values);
      message.success(translate('communityReportSuccess'));
      form.resetFields();
      onClose();
    } catch (err) {
      message.error(getErrorMessage(err, translate('uxDataUnavailable')));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={Boolean(post)}
      onCancel={onClose}
      footer={null}
      destroyOnHidden
      title={translate('communityReportTitle')}
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="mt-4">
        <Form.Item
          name="reason"
          label={translate('communityReportReason')}
          rules={[{ required: true }]}
        >
          <Radio.Group className="flex flex-col gap-2">
            {REASONS.map((r) => (
              <Radio key={r.value} value={r.value}>
                {r.labelVi}
              </Radio>
            ))}
          </Radio.Group>
        </Form.Item>

        <Form.Item name="description" label={translate('communityReportDesc')}>
          <Input.TextArea rows={3} maxLength={1000} />
        </Form.Item>

        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Hủy</Button>
          <Button type="primary" danger htmlType="submit" loading={submitting}>
            {translate('communityReportSubmit')}
          </Button>
        </div>
      </Form>
    </Modal>
  );
};
