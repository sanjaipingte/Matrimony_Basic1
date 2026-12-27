// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

import AppErrorBoundary from "@/app/error";
import { AdminConsole } from "@/components/admin/AdminConsole";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { VerifyChannelsPanel } from "@/components/auth/VerifyChannelsPanel";
import { BillingWorkspace } from "@/components/commerce/BillingWorkspace";
import { ConsentWorkspace } from "@/components/consent/ConsentWorkspace";

afterEach(() => {
  cleanup();
  mockPush.mockReset();
  mockRefresh.mockReset();
  vi.restoreAllMocks();
});

describe("SAANJH Matrimony — UI Pending-Integration Messaging & Zero-Runtime-Error E2E", () => {
  it("BillingWorkspace displays clear pending Razorpay notice on Pay Online click and survives 502 HTML responses", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("<html><body>502 Bad Gateway</body></html>", {
        status: 502,
        headers: { "Content-Type": "text/html" },
      })
    );

    render(
      <BillingWorkspace
        isSandboxEnabled={true}
        initialSummary={{
          entitlements: {
            planCode: "BASIC",
            planName: "SAANJH Basic",
            activeSubscription: null,
            features: {
              activeInterestLimit: 5,
              contactRequestLimit: 3,
              advancedSearch: false,
              prioritySupport: false,
              dedicatedMatchmaker: false,
            },
          },
          plans: [
            {
              id: "plan-premium",
              planCode: "PREMIUM_3M",
              planName: "SAANJH Premium",
              description: "Enhanced discovery and priority support.",
              pricePaise: 199900,
              currency: "INR",
              durationDays: 90,
              isActive: true,
              displayOrder: 2,
              features: {
                activeInterestLimit: 30,
                contactRequestLimit: 15,
                advancedSearch: true,
                prioritySupport: true,
                dedicatedMatchmaker: false,
              },
              updatedAt: "2026-12-21T00:00:00.000Z",
            },
          ],
          orders: [
            {
              id: "ord-1",
              userId: "user-1",
              planId: "plan-premium",
              planCode: "PREMIUM_3M",
              orderType: "subscription",
              amountPaise: 199900,
              taxPaise: 35982,
              totalPaise: 235882,
              currency: "INR",
              status: "created",
              gatewayOrderId: "order_saanjh_test123",
              receiptNumber: "SNJ-RCPT-123456-789",
              createdAt: "2026-12-21T00:00:00.000Z",
              updatedAt: "2026-12-21T00:00:00.000Z",
            },
          ],
          subscriptions: [],
        }}
      />
    );

    expect(
      screen.getByText(/Live Payment Gateway Pending Integration:/i)
    ).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /Pay Online \(Razorpay\)/i }));
    expect(
      screen.getByRole("status").textContent
    ).toMatch(/Online payment gateway \(Razorpay\) integration is currently pending/i);

    // Triggering a non-JSON 502 response must NOT crash with SyntaxError
    fireEvent.click(screen.getByRole("button", { name: /Create Checkout Order/i }));
    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toMatch(
        /Could not create checkout order/i
      );
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("ConsentWorkspace labels external notification channels as pending integration and confirms on save", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          preferences: {
            userId: "user-1",
            inAppEnabled: true,
            emailEnabled: true,
            smsEnabled: false,
            whatsappOptIn: true,
            whatsappOptInAt: "2026-12-21T00:00:00.000Z",
            updatedAt: "2026-12-21T00:00:00.000Z",
          },
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(
      <ConsentWorkspace
        initialDashboard={{
          sentRequests: [],
          receivedRequests: [],
          photoGrants: [],
          consentLedger: [],
        }}
        initialNotifPrefs={{
          userId: "user-1",
          inAppEnabled: true,
          emailEnabled: true,
          smsEnabled: false,
          whatsappOptIn: false,
          whatsappOptInAt: null,
          updatedAt: "2026-12-21T00:00:00.000Z",
        }}
      />
    );

    expect(screen.getAllByText(/Gateway pending integration/i)).toHaveLength(3);

    fireEvent.click(
      screen.getByRole("button", { name: /Save Notification Preferences/i })
    );
    await waitFor(() => {
      expect(screen.getByRole("status").textContent).toMatch(
        /live external Email, SMS, and WhatsApp gateway delivery is currently pending integration/i
      );
    });
  });

  it("VerifyChannelsPanel handles missing phone gracefully and displays pending live gateway notice on OTP send", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          challengeId: "chl-1",
          channel: "email",
          maskedTarget: "m***@example.com",
          expiresAt: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
          resendAvailableAt: new Date(Date.now() + 60 * 1000).toISOString(),
          adapterMode: "development",
          providerNotice:
            "Live Email OTP gateway integration is currently pending. Using local verification preview code below (development mode only).",
          devPreviewCode: "654321",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    render(
      <VerifyChannelsPanel
        initialAccount={{
          userId: "user-1",
          email: "member@example.com",
          phoneMasked: null,
          fullName: "Meera",
          accountStatus: "pending_verification",
          emailVerified: false,
          phoneVerified: false,
          roles: ["member"],
          termsVersion: "1.0",
          privacyVersion: "1.0",
          adapterMode: "development",
        }}
      />
    );

    // Clicking Send Phone OTP without a phone number displays clean error without network crash
    fireEvent.click(screen.getByRole("button", { name: /Send Phone OTP/i }));
    expect(screen.getByRole("alert").textContent).toMatch(
      /No mobile number is registered/i
    );

    // Clicking Send Email OTP shows pending live gateway preview
    fireEvent.click(screen.getByRole("button", { name: /Send Email OTP/i }));
    await waitFor(() => {
      expect(screen.getByText(/Pending Live Gateway \(Dev Preview\)/i)).toBeTruthy();
      expect(screen.getByText("654321")).toBeTruthy();
    });
  });

  it("AdminConsole displays clean status notices for pending admin tools and AppErrorBoundary invokes retry()", () => {
    render(
      <AdminConsole
        initialOverview={{
          roles: ["super_admin"],
          metrics: {
            totalAccounts: 2,
            publishedProfiles: 1,
            openReports: 0,
            openSupportTickets: 0,
            activeSubscriptions: 0,
            matchmakerCasesCount: 0,
          },
          reports: [],
          tickets: [],
          matchmakerCases: [],
          cmsPages: [],
          auditLogs: [],
        }}
        initialPlans={[]}
        initialMfaVerified={true}
      />
    );

    fireEvent.click(
      screen.getByRole("button", { name: /Razorpay Live Gateway \(Pending\)/i })
    );
    expect(screen.getByRole("status").textContent).toMatch(
      /Live Razorpay Gateway Configuration is currently pending/i
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: /CMS & Testimonial Publisher \(Pending\)/i,
      })
    );
    expect(screen.getByRole("status").textContent).toMatch(
      /CMS & Consented Testimonial Publisher UI is currently pending/i
    );

    const consoleErrorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const retryFn = vi.fn();
    render(<AppErrorBoundary error={new Error("Simulated failure")} retry={retryFn} />);
    fireEvent.click(screen.getByRole("button", { name: /Try Again/i }));
    expect(retryFn).toHaveBeenCalledTimes(1);
    consoleErrorSpy.mockRestore();
  });

  it("RegisterForm and LoginForm display disabled-verification notices and route directly to /onboarding on success", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            account: { accountStatus: "active" },
          }),
          { status: 201, headers: { "Content-Type": "application/json" } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            account: { accountStatus: "active" },
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

    const { unmount } = render(<RegisterForm verificationDisabled={true} />);
    expect(
      screen.getByText(/Verification Temporarily Disabled:/i)
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Your Full Name/i), {
      target: { value: "Ananya Kulkarni" },
    });
    fireEvent.change(screen.getByLabelText(/Date of Birth/i), {
      target: { value: "1994-05-14" },
    });
    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "ananya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Indian Mobile Number/i), {
      target: { value: "9823012345" },
    });
    fireEvent.change(screen.getByLabelText(/Create Password/i), {
      target: { value: "StrongPassword123" },
    });
    const checkboxes = screen.getAllByRole("checkbox");
    checkboxes.forEach((cb) => fireEvent.click(cb));

    fireEvent.click(
      screen.getByRole("button", { name: /Create Your Free Profile/i })
    );
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/onboarding");
    });

    unmount();
    mockPush.mockReset();

    render(<LoginForm verificationDisabled={true} />);
    expect(
      screen.getByText(/Sign In Verification Temporarily Disabled:/i)
    ).toBeTruthy();

    fireEvent.change(screen.getByLabelText(/Email Address/i), {
      target: { value: "ananya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^Password$/i), {
      target: { value: "AnyPassword123" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Sign In/i }));

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/onboarding");
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
