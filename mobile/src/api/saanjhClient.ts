/**
 * SAANJH Matrimony — Shared Native Mobile API Client (Phase 10)
 * Reuses the exact same Next.js server-side API endpoints, business rules,
 * mutual-consent guards, and RLS boundaries as the web application.
 */

export interface MobileLoginResponse {
  account: {
    userId: string;
    email: string;
    fullName: string;
    accountStatus: string;
    emailVerified: boolean;
    phoneVerified: boolean;
  };
  bearerToken: string;
  tokenType: "Bearer";
}

export class SaanjhMobileApiClient {
  private readonly baseUrl: string;
  private bearerToken: string | null = null;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
  }

  setBearerToken(token: string | null): void {
    this.bearerToken = token;
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(init.headers as Record<string, string> | undefined),
    };
    if (this.bearerToken) {
      headers.Authorization = `Bearer ${this.bearerToken}`;
    }

    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data?.error?.message || `Request failed (${res.status})`);
    }
    return data as T;
  }

  async login(email: string, password: string): Promise<MobileLoginResponse> {
    const result = await this.request<MobileLoginResponse>(
      "/api/mobile/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    this.bearerToken = result.bearerToken;
    return result;
  }

  async discover(queryParams: Record<string, string> = {}) {
    const qs = new URLSearchParams(queryParams).toString();
    return this.request(`/api/discovery${qs ? `?${qs}` : ""}`);
  }

  async listInterests() {
    return this.request("/api/interests");
  }

  async getConsentDashboard() {
    return this.request("/api/consent/contact-requests");
  }

  async getBillingSummary() {
    return this.request("/api/commerce/billing");
  }
}
