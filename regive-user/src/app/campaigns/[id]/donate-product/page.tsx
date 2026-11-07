'use client';
import { getErrorMessage } from '@/lib/errors';
import { useTranslations } from "next-intl";
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Form, Input, InputNumber, Button, Alert, message, Result, Select, Checkbox, Upload } from 'antd';
import { Package, ArrowLeft, ShieldCheck, CheckCircle, Info, Sparkles, Upload as UploadIcon } from 'lucide-react';
import { campaignService } from '@/services/campaignService';
import { donationService } from '@/services/donationService';
import { aiService } from '@/services/aiService';
import { uploadService } from '@/services/uploadService';
import { Campaign, Donation, AiDonationPreview } from '@/types';
import { useLocalizedFormat } from "@/i18n/useLocalizedFormat";
import { AuthGuard } from '@/components/shared/AuthGuard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { VerifyEmailNotice } from '@/components/shared/VerifyEmailNotice';


export default function DonateProductPage() {
  const { formatVND } = useLocalizedFormat();
  const translate = useTranslations("ui");
  const PRODUCT_CATEGORIES = [
    { value: 'clothing', label: translate("warmClothingFashion_71") },
    { value: 'books_stationery', label: translate("textbooksStoriesNotebooks_72") },
    { value: 'electronics', label: translate("electronicsHouseholdAppliances_73") },
    { value: 'toys', label: translate("toysLearningKits_74") },
    { value: 'essentials', label: translate("essentialsDryFood_75") },
    { value: 'other', label: translate("other_76") },
  ];

  const params = useParams();
  const router = useRouter();
  const campaignId = params?.id as string;
  const [form] = Form.useForm();

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [createdDonation, setCreatedDonation] = useState<Donation | null>(null);

  // Ảnh vật phẩm: upload thật qua /api/uploads (Cloudinary hoặc local fallback)
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);

  const handleUploadImage = async (options: any) => {
    const { file, onSuccess, onError } = options;
    try {
      setUploadingImages(true);
      const res = await uploadService.uploadImage(file as File);
      setImageUrls((prev) => (prev.length >= 5 ? prev : [...prev, res.url]));
      onSuccess?.(res);
    } catch (err: any) {
      message.error(getErrorMessage(err, translate("imageUploadFailedTryAnotherImageJpegPngGif_77")));
      onError?.(err);
    } finally {
      setUploadingImages(false);
    }
  };

  const handleRemoveImage = (file: any) => {
    setImageUrls((prev) => prev.filter((url) => url !== file?.response?.url));
  };

  // AI Assistant states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState<AiDonationPreview | null>(null);

  useEffect(() => {
    if (!campaignId) return;
    campaignService
      .getById(campaignId)
      .then((c) => setCampaign(c))
      .catch((err) => setError(getErrorMessage(err, translate("campaignNotFound_51"))));
  }, [campaignId, translate]);

  const handleAiAnalyze = async () => {
    const name = form.getFieldValue('name');
    if (!name || !name.trim()) {
      message.warning(translate("enterTheItemNameBeforeRequestingAnAiAssessment_78"));
      return;
    }
    try {
      setAiLoading(true);
      const res = await aiService.previewDonation({
        name,
        description: form.getFieldValue('description'),
        category: form.getFieldValue('category'),
        images: imageUrls,
        extraNote: form.getFieldValue('conditionNote'),
      });
      setAiResult(res);
      message.success(translate("aiAssessmentAndImpactCalculationComplete_79"));
    } catch (err: any) {
      message.error(getErrorMessage(err, translate("aiAssessmentIsCurrentlyUnavailable_80")));
    } finally {
      setAiLoading(false);
    }
  };

  const conditionLabel = (condition: string) => {
    const keys: Record<string, string> = { new: 'brandNew_321', like_new: 'likeNew_322', good: 'good_352', fair: 'fairCondition_324', poor: 'used_1466', damaged: 'damaged_1467' };
    return keys[condition] ? translate(keys[condition]) : translate('uxNotProvided');
  };
  const qualityLabel = (quality: string) => {
    const keys: Record<string, string> = { high: 'uxQualityHigh', medium: 'uxQualityMedium', low: 'uxQualityLow' };
    return keys[quality] ? translate(keys[quality]) : translate('uxNotProvided');
  };

  const handleApplyAi = () => {
    if (!aiResult) return;
    const catMap: Record<string, string> = {
      clothing: 'clothing',
      bags: 'clothing',
      books: 'books_stationery',
      electronics: 'electronics',
      toys: 'toys',
      home: 'essentials',
      other: 'other',
    };
    const mappedCategory = catMap[aiResult.assessment.category] || 'other';
    form.setFieldsValue({
      category: mappedCategory,
      estimatedValue: aiResult.assessment.suggestedPrice,
      conditionNote: translate("conditionQuality_81", { value1: conditionLabel(aiResult.assessment.condition), value2: qualityLabel(aiResult.assessment.quality) }),
    });
    message.success(translate("aiSuggestionsAppliedToTheDonationForm_82"));
  };

  const handleSubmit = async (values: any) => {
    try {
      setSubmitting(true);
      setError(null);

      if (uploadingImages) {
        message.warning(translate("imagesAreUploadingPleaseWaitAndTryAgain_83"));
        return;
      }

      const donation = await donationService.createDonation({
        campaignId,
        type: 'product',
        isAnonymous,
        productInfo: {
          name: values.name,
          category: values.category || 'other',
          quantity: values.quantity || 1,
          description: values.description || '',
          conditionNote: values.conditionNote || '',
          estimatedValue: values.estimatedValue || 0,
          images: imageUrls,
        },
        note: values.note || '',
      });

      setCreatedDonation(donation);
      message.success(translate("itemDonationSubmittedSuccessfully_84"));
    } catch (err: any) {
      setError(getErrorMessage(err, translate("unableToSubmitYourInformation_85")));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthGuard>
      <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
        <div>
          <Link
            href={`/campaigns/${campaignId}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-500 hover:text-p-s600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{translate("backToCampaignDetails_55")}</span>
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-gray-200 shadow-sm">
          <VerifyEmailNotice />
          {createdDonation ? (
            <Result
              status="success"
              title={translate("itemDonationSubmitted_86")}
              subTitle={
                <div className="text-gray-600 text-sm space-y-3 mt-3">
                  <p>

                    {translate("yourDonationId_87")}{' '}
                    <strong className="text-p-s700 font-mono text-base">
                      {createdDonation._id}
                    </strong>
                  </p>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-left space-y-1.5 text-sm text-gray-700">
                    <div>
                      <strong>{translate("item_88")}</strong> {createdDonation.productInfo?.name}
                    </div>
                    <div>
                      <strong>{translate("quantity_89")}</strong> {createdDonation.productInfo?.quantity}
                    </div>
                    {createdDonation.productInfo?.conditionNote && (
                      <div>
                        <strong>{translate("condition_90")}</strong> {createdDonation.productInfo?.conditionNote}
                      </div>
                    )}
                  </div>
                  <div className="bg-sec-s50 text-sec-s900 p-4 rounded-2xl text-sm text-left leading-relaxed border border-sec-s200">
                    <strong className="flex items-center gap-1 mb-1 font-bold text-sec-s950">
                      <Sparkles className="w-3.5 h-3.5" />

                      {translate("whatHappensNext_91")}
                    </strong>

                    {translate("aRegiveWarehouseCoordinatorWillCallYourAccountPhone_92")}
                  </div>
                </div>
              }
              extra={[
                <Link key="me" href="/me/donations" className={["clay-btn-primary", undefined, "bg-p-s600 rounded-xl h-11 px-6 font-bold"].filter(Boolean).join(' ')}>

                    {translate("viewDonationHistory_93")}
                  </Link>,
                <Link key="back" href={`/campaigns/${campaignId}`} className={["clay-btn-outline", undefined, "rounded-xl h-11 px-6"].filter(Boolean).join(' ')}>{translate("backToCampaign_94")}</Link>,
              ]}
            />
          ) : (
            <div className="space-y-6">
              <div className="border-b border-gray-200 pb-5">
                <div className="flex items-center gap-2 text-p-s700 font-bold text-sm uppercase tracking-wider mb-1">
                  <Package className="w-4 h-4" />
                  <span>{translate("giveItemsASecondLife_95")}</span>
                </div>
                <h1 className="text-2xl font-semibold text-gray-900">{translate("donateItems_96")}</h1>
                {campaign && (
                  <div className="mt-2 p-3 bg-sec-s50/60 rounded-xl border border-sec-s100/80">
                    <p className="text-sm text-sec-s800 font-medium">{translate("receivingCampaign_58")}</p>
                    <p className="text-sm font-bold text-gray-900 mt-0.5">{campaign.title}</p>
                  </div>
                )}
              </div>

              {/* Guidelines banner */}
              <div className="bg-amber-50/70 border border-amber-200/80 p-4 rounded-2xl flex items-start gap-3 text-sm text-amber-900">
                <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">{translate("regiveItemAcceptanceStandards_97")}</p>
                  <p>

                    {translate("itemsMustBeUsableAtLeast70LikeNew_98")}
                  </p>
                </div>
              </div>

              {error && <Alert message={translate("error_59")} description={error} type="error" showIcon />}

              <Form scrollToFirstError
                form={form}
                layout="vertical"
                onFinish={handleSubmit}
                initialValues={{ quantity: 1, category: 'clothing' }}
                requiredMark="optional"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Form.Item
                    label={translate("itemCategory_112")}
                    name="category"
                    rules={[{ required: true, message: translate("pleaseSelectACategory_113") }]}
                  >
                    <Select options={PRODUCT_CATEGORIES} size="large" className="!rounded-xl" />
                  </Form.Item>

                  <Form.Item
                    label={translate("quantity_114")}
                    name="quantity"
                    rules={[{ required: true, message: translate("pleaseEnterTheQuantity_115") }]}
                  >
                    <InputNumber min={1} max={1000} size="large" className="w-full !rounded-xl" />
                  </Form.Item>
                </div>

                <Form.Item
                  label={translate("donationItemName_116")}
                  name="name"
                  rules={[{ required: true, message: translate("pleaseEnterTheItemName_117") }]}
                >
                  <Input
                    placeholder={translate("eGWinterDownJacket10SetsOfGrade_118")}
                    size="large"
                    className="!rounded-xl"
                  />
                </Form.Item>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Form.Item label={translate("itemCondition_119")} name="conditionNote">
                    <Input
                      placeholder={translate("eG95LikeNewAllButtonsIntactFreshly_120")}
                      size="large"
                      className="!rounded-xl"
                    />
                  </Form.Item>

                  <Form.Item label={translate("estimatedValueVnd_121")} name="estimatedValue">
                    <InputNumber
                      min={0}
                      step={50000}
                      formatter={(val) => `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                      placeholder={translate("eG300000_122")}
                      size="large"
                      className="w-full !rounded-xl"
                    />
                  </Form.Item>
                </div>

                <Form.Item
                  label={translate("actualItemPhotosUpTo5JpegPngGif_123")}
                  required={false}
                  extra={translate("realPhotosHelpRegiveStaffAndAiAssessThe_124")}
                >
                  <Upload
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    listType="picture-card"
                    multiple
                    maxCount={5}
                    customRequest={handleUploadImage}
                    onRemove={handleRemoveImage}
                  >
                    <div className="flex flex-col items-center justify-center gap-1 text-gray-500">
                      <UploadIcon className="w-5 h-5 text-p-s700" />
                      <span className="text-sm font-medium">{translate("chooseTakePhotos_125")}</span>
                    </div>
                  </Upload>
                  {uploadingImages && <p className="text-sm text-gray-500 mt-1">{translate("uploadingImages_126")}</p>}
                </Form.Item>

                <Form.Item label={translate("detailedDescription_127")} name="description">
                  <Input.TextArea
                    rows={3}
                    placeholder={translate("colorSizeAndOtherDetailsToNote_128")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                <details className="mb-6 rounded-xl border border-n-s200 p-4">
                  <summary className="min-h-11 cursor-pointer font-semibold text-p-s700">{translate('uxAiOptional')}</summary>
                  <p className="my-3 text-sm text-n-s600">{translate('uxAiNotice')}</p>
                <div className="bg-bg-soft border border-sec-s200/80 rounded-2xl p-4 sm:p-5 mb-5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-p-s500 text-white flex items-center justify-center shadow-sm">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{translate("aiAssessmentValuationAssistant_99")}</h4>
                        <p className="text-sm text-gray-500">{translate('uxAiNotice')}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleAiAnalyze}
                      disabled={aiLoading}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-p-s500 hover:bg-sec-s700 text-white font-bold text-sm shadow-sm shadow-sec-s600/20 disabled:bg-n-s200 disabled:text-n-s500 disabled:shadow-none transition-colors shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${aiLoading ? 'animate-spin' : ''}`} />
                      <span>{aiLoading ? translate("aiIsAnalyzing_101") : translate("assessWithAi_102")}</span>
                    </button>
                  </div>

                  {aiResult && (
                    <div className="mt-3 p-4 bg-white/90 rounded-xl border border-sec-s200 space-y-3 text-sm">
                      <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                        <span className="font-bold text-sec-s900 text-sm flex items-center gap-1.5">
                          <span>{translate("aiAssessmentResults_103")}</span>
                          <span className="text-sm font-semibold px-2 py-0.5 rounded-full bg-sec-s100 text-sec-s800">

                            {translate("confidence_104")} {(aiResult.assessment.confidence * 100).toFixed(0)}%
                          </span>
                        </span>
                        <Button
                          type="dashed"
                          size="small"
                          onClick={handleApplyAi}
                          className="!text-sec-s700 !border-sec-s400 font-bold hover:!bg-sec-s50"
                        >

                          {translate("applyTheseSuggestions_105")}
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="text-gray-500 block text-sm">{translate("condition_90")}</span>
                          <StatusBadge type="product" status={aiResult.assessment.condition} />
                        </div>
                        <div className="p-2 bg-slate-50 rounded-lg">
                          <span className="text-gray-500 block text-sm">{translate("quality_107")}</span>
                          <span className="font-bold text-gray-800 uppercase">{qualityLabel(aiResult.assessment.quality)}</span>
                        </div>
                        <div className="p-2 bg-p-s50 rounded-lg col-span-2 sm:col-span-1 border border-p-s100">
                          <span className="text-p-s600 block text-sm font-medium">{translate("estimatedValue_108")}</span>
                          <span className="font-semibold text-p-s800 text-sm">
                            {formatVND(aiResult.assessment.suggestedPrice)}
                          </span>
                        </div>
                      </div>

                    </div>
                  )}
                </div>
                </details>

                <Form.Item label={translate("deliveryNotesPreferredContactTime_129")} name="note">
                  <Input.TextArea
                    rows={2}
                    placeholder={translate("yourDistrictOrTheTimesYouCanAnswerA_130")}
                    className="!rounded-xl"
                  />
                </Form.Item>

                {/* Anonymous Option */}
                <div className="p-3 bg-slate-50 border border-slate-200/80 rounded-2xl mb-4">
                  <Checkbox
                    checked={isAnonymous}
                    onChange={(e) => setIsAnonymous(e.target.checked)}
                    className="text-sm font-bold text-gray-800"
                  >

                    {translate("appearAnonymouslyOnTheDonorBoard_131")}
                  </Checkbox>
                </div>

                <div className="pt-2">
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={submitting}
                    size="large"
                    className="w-full h-12 rounded-xl bg-p-s500 hover:bg-sec-s700 text-white font-bold text-base shadow-sm shadow-sec-s600/25"
                  >

                    {translate("submitItemDonation_132")}
                  </Button>
                </div>
              </Form>

              <div className="pt-2 flex items-center justify-center gap-2 text-sm text-gray-500 text-center">
                <ShieldCheck className="w-4 h-4 text-p-s600" />
                <span>{translate("regiveStaffWillInspectYourItemsAndDistributeThem_133")}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </AuthGuard>
  );
}
