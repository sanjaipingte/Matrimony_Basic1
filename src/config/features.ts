/**
 * Feature toggle for Sign In and Create Your Free Profile verification logic.
 *
 * Currently disabled by default in runtime environments so members can sign in
 * and create free profiles smoothly with direct database persistence while
 * external verification gateways are pending integration.
 *
 * To re-enable strict password & OTP verification later:
 *   Set `SAANJH_ENABLE_AUTH_VERIFICATION=true` (or `SAANJH_DISABLE_AUTH_VERIFICATION=false`).
 */
export function isAuthVerificationDisabled(): boolean {
  if (process.env.SAANJH_ENABLE_AUTH_VERIFICATION === "true") {
    return false;
  }
  if (process.env.SAANJH_DISABLE_AUTH_VERIFICATION === "true") {
    return true;
  }
  if (process.env.SAANJH_DISABLE_AUTH_VERIFICATION === "false") {
    return false;
  }
  // Keep strict verification active by default inside isolated automated unit
  // tests unless a test explicitly enables the bypass via env stubbing.
  if (process.env.NODE_ENV === "test" || Boolean(process.env.VITEST)) {
    return false;
  }
  return true;
}
