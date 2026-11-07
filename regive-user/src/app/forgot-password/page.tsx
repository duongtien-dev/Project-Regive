'use client';

import { getErrorMessage } from '@/lib/errors';
import { useTranslations } from "next-intl";
import React, { useState } from 'react';
import Link from 'next/link';
import { Form, Input, Button, Alert, message } from 'antd';
import { Heart, Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import { authService } from '@/services/authService';

export default function ForgotPasswordPage() {
  const translate = useTranslations("ui");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [sentMessage, setSentMessage] = useState('');

  const handleSubmit = async (values: { email: string }) => {
    try {
      setSubmitting(true);
      setError(null);
      const msg = await authService.forgotPassword({ email: values.email });
      setSentMessage(msg);
      setSent(true);
    } catch (err: any) {
      setError(getErrorMessage(err, translate("somethingWentWrongPleaseTryAgain_272")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl border border-gray-200 shadow-sm">
        {/* Header */}
        <div className="text-center">
          <Link href="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-p-s600 flex items-center justify-center text-white shadow-sm">
              <Heart className="w-5 h-5 fill-white" />
            </div>
            <span className="text-2xl font-semibold text-gray-900">
              Re<span className="text-p-s600">Give</span>
            </span>
          </Link>
          <h2 className="mt-4 text-2xl font-semibold text-gray-900">{translate("forgotPassword_273")}</h2>
          <p className="mt-1 text-sm text-gray-500">

            {translate("enterYourRegisteredEmailToReceivePasswordResetInstructions_274")}
          </p>
        </div>

        {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

        {sent ? (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center space-y-3">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
              <h3 className="font-bold text-green-800 text-base">{translate("instructionsSent_275")}</h3>
              <p className="text-sm text-green-700">{sentMessage}</p>
              <p className="text-sm text-green-600">

                {translate("checkYourInboxIncludingSpamForAnEmailFrom_276")}
              </p>
            </div>
            <Link href="/login" className={["clay-btn-primary", undefined, "w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm"].filter(Boolean).join(' ')}>{<ArrowLeft className="w-4 h-4" />}

                {translate("backToSignIn_277")}
              </Link>
          </div>
        ) : (
          <>
            <Form scrollToFirstError layout="vertical" onFinish={handleSubmit} requiredMark={false} className="space-y-4">
              <Form.Item
                label={translate("registeredEmail_278")}
                name="email"
                rules={[
                  { required: true, message: translate("pleaseEnterYourEmail_279") },
                  { type: 'email', message: translate("invalidEmailAddress_280") },
                ]}
              >
                <Input
                  prefix={<Mail className="w-4 h-4 text-gray-500 mr-1" />}
                  placeholder="example@regive.vn"
                  size="large"
                  className="!rounded-xl"
                />
              </Form.Item>

              <div className="pt-2">
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitting}
                  size="large"
                  icon={<Send className="w-4 h-4" />}
                  className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-sm shadow-p-s600/20"
                >

                  {translate("sendPasswordResetInstructions_281")}
                </Button>
              </div>
            </Form>

            <div className="text-center text-sm text-gray-500 pt-2 border-t border-gray-200">

              {translate("rememberYourPassword_282")}{' '}
              <Link href="/login" className="font-bold text-p-s600 hover:text-p-s700">

                {translate("backToSignIn_277")}
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
