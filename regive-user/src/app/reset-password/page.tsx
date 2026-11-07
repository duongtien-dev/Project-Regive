'use client';

import { getErrorMessage } from '@/lib/errors';
import { useTranslations } from "next-intl";
import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, Button, Alert, message, Spin } from 'antd';
import { Heart, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import { authService } from '@/services/authService';

function ResetPasswordForm() {
  const translate = useTranslations("ui");

  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') || '';

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (values: { newPassword: string }) => {
    if (!token) {
      setError(translate("invalidPasswordResetLink_1172"));
      return;
    }
    try {
      setSubmitting(true);
      setError(null);
      await authService.resetPassword({ token, newPassword: values.newPassword });
      setSuccess(true);
      message.success(translate("passwordResetSuccessfully_1173"));
    } catch (err: any) {
      setError(getErrorMessage(err, translate("somethingWentWrongPleaseTryAgain_272")));
    } finally {
      setSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="text-center space-y-4">
        <Alert
          message={translate("invalidLink_1174")}
          description={translate("thisPasswordResetLinkIsInvalidOrExpiredPlease_1175")}
          type="error"
          showIcon
        />
        <Link href="/forgot-password" className={["clay-btn-primary", undefined, "rounded-xl bg-p-s600"].filter(Boolean).join(' ')}>

            {translate("requestANewPasswordReset_1176")}
          </Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="space-y-4">
        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 text-center space-y-3">
          <CheckCircle className="w-12 h-12 text-green-500 mx-auto" />
          <h3 className="font-bold text-green-800 text-base">{translate("passwordResetSuccessfully_1173")}</h3>
          <p className="text-sm text-green-700">

            {translate("yourPasswordHasBeenUpdatedSignInWithYour_1177")}
          </p>
        </div>
        <Button
          type="primary"
          size="large"
          onClick={() => router.push('/login')}
          className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm"
        >

          {translate("signInNow_1171")}
        </Button>
      </div>
    );
  }

  return (
    <>
      {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

      <Form scrollToFirstError layout="vertical" onFinish={handleSubmit} requiredMark={false} className="space-y-4">
        <Form.Item
          label={translate("newPassword_1178")}
          name="newPassword"
          rules={[
            { required: true, message: translate("pleaseEnterANewPassword_1179") },
            { min: 6, message: translate("passwordMustContainAtLeast6Characters_1180") },
          ]}
        >
          <Input.Password
            prefix={<Lock className="w-4 h-4 text-gray-500 mr-1" />}
            placeholder={translate("atLeast6Characters_1166")}
            size="large"
            className="!rounded-xl"
          />
        </Form.Item>

        <Form.Item
          label={translate("confirmNewPassword_1181")}
          name="confirmPassword"
          dependencies={['newPassword']}
          rules={[
            { required: true, message: translate("pleaseConfirmYourPassword_1182") },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue('newPassword') === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error(translate("passwordsDoNotMatch_1183")));
              },
            }),
          ]}
        >
          <Input.Password
            prefix={<Lock className="w-4 h-4 text-gray-500 mr-1" />}
            placeholder={translate("reEnterYourNewPassword_1184")}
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
            className="w-full h-12 rounded-xl bg-p-s600 hover:bg-p-s700 text-white font-bold text-sm shadow-sm shadow-p-s600/20"
          >

            {translate("resetPassword_1185")}
          </Button>
        </div>
      </Form>

      <div className="text-center text-sm text-gray-500 pt-2 border-t border-gray-200">
        <Link href="/login" className="font-bold text-p-s600 hover:text-p-s700 inline-flex items-center gap-1">
          <ArrowLeft className="w-3 h-3" />

          {translate("backToSignIn_277")}
        </Link>
      </div>
    </>
  );
}

export default function ResetPasswordPage() {
  const translate = useTranslations("ui");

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
          <h2 className="mt-4 text-2xl font-semibold text-gray-900">{translate("resetPassword_1186")}</h2>
          <p className="mt-1 text-sm text-gray-500">

            {translate("createANewPasswordForYourRegiveAccount_1187")}
          </p>
        </div>

        <Suspense fallback={<Spin size="large" />}>
          <ResetPasswordForm />
        </Suspense>
      </div>
    </div>
  );
}
