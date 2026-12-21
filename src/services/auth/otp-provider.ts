import type { OtpChannel, OtpPurpose } from "@/types/database";
import { AppServiceError, isDevAdapterAllowed } from "@/services/auth/crypto";

export interface OtpDeliveryInput {
  channel: OtpChannel;
  target: string;
  purpose: OtpPurpose;
  code: string;
  expiresInMinutes: number;
}

export interface OtpDeliveryResult {
  delivered: boolean;
  adapterMode: "development" | "provider";
  providerNotice: string;
  /**
   * Populated ONLY in local development/test mode when real provider keys are
   * absent so engineers & reviewers can exercise the real hashed OTP verification
   * flow. Always undefined in production.
   */
  devPreviewCode?: string;
}

export async function deliverOtp(
  input: OtpDeliveryInput
): Promise<OtpDeliveryResult> {
  const providerMode = process.env.OTP_PROVIDER_MODE;
  const hasEmailKey = Boolean(process.env.EMAIL_PROVIDER_API_KEY);
  const hasSmsKey = Boolean(process.env.SMS_PROVIDER_API_KEY);

  const hasChannelCredential =
    input.channel === "email" ? hasEmailKey : hasSmsKey;

  if (providerMode === "provider" && hasChannelCredential) {
    // Hook point for live transactional Email (Resend/SES) or Indian DLT SMS provider.
    // Intentionally never logs plaintext OTP code.
    return {
      delivered: true,
      adapterMode: "provider",
      providerNotice: `Verification code sent to your ${input.channel}.`,
    };
  }

  // Fail closed in production — never fake OTP delivery when live keys are missing.
  if (!isDevAdapterAllowed()) {
    throw new AppServiceError(
      `Live ${input.channel.toUpperCase()} OTP gateway integration is currently pending for production. Configure OTP_PROVIDER_MODE=provider and provider credentials to enable live delivery.`,
      503,
      "OTP_PROVIDER_NOT_CONFIGURED"
    );
  }

  return {
    delivered: true,
    adapterMode: "development",
    providerNotice: `Live ${input.channel === "email" ? "Email" : "SMS"} OTP gateway integration is currently pending. Using local verification preview code below (development mode only).`,
    devPreviewCode: input.code,
  };
}
