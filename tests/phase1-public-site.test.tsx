// @vitest-environment jsdom
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

// Mock next/image and next/navigation for jsdom unit tests
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    ...rest
  }: {
    src: string;
    alt: string;
    fill?: boolean;
    priority?: boolean;
  }) => {
    const cleanProps = { ...rest };
    delete cleanProps.fill;
    delete cleanProps.priority;
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...cleanProps} />;
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

import HomePage from "@/app/page";
import AboutPage from "@/app/about/page";
import MembershipPage from "@/app/membership/page";
import SuccessStoriesPage from "@/app/success-stories/page";
import SafetyPage from "@/app/safety/page";
import ContactPage from "@/app/contact/page";
import GrievancePage from "@/app/grievance/page";
import sitemap from "@/app/sitemap";
import { SITE_CONFIG } from "@/config/site";
import { COMMERCIAL_PLANS } from "@/config/plans";

describe("SAANJH Matrimony — Phase 1 Public Website", () => {
  it("renders required homepage headline, promise, and primary CTA", () => {
    render(<HomePage />);
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Your Story\. Your Person\. Your SAANJH\./i,
      })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Discover genuine connections with a matchmaking experience/i)
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: /Create Your Free Profile/i }).length
    ).toBeGreaterThanOrEqual(1);
    expect(
      screen.getAllByText(/Your profile\. Your privacy\. Your decision\./i).length
    ).toBeGreaterThanOrEqual(1);
  });

  it("renders configurable commercial plans with illustrative pricing disclosure", () => {
    render(<MembershipPage />);
    expect(COMMERCIAL_PLANS).toHaveLength(3);
    expect(screen.getAllByText("SAANJH Basic").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SAANJH Premium").length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText("SAANJH Elite").length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByText(/Illustrative Pre-Launch Pricing:/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Live production payment capture awaits final Razorpay/i)
    ).toBeInTheDocument();
  });

  it("keeps Success Stories honest with zero fabricated testimonials", () => {
    render(<SuccessStoriesPage />);
    expect(
      screen.getByText(/Zero Fabricated Testimonials/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Our Founding Stories Are Yet to Be Written/i)
    ).toBeInTheDocument();
  });

  it("supports interactive filtering and expanding in the Safety Centre FAQs", () => {
    render(<SafetyPage />);
    const familyTab = screen.getByRole("tab", { name: "Family Delegation" });
    fireEvent.click(familyTab);
    expect(familyTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText(/Can a family manager share my phone number/i)
    ).toBeInTheDocument();
  });

  it("shows approved business contact details and prepares direct message draft cleanly", () => {
    render(<ContactPage />);
    expect(screen.getByText(SITE_CONFIG.contact.email)).toBeInTheDocument();
    expect(screen.getByText(SITE_CONFIG.contact.city)).toBeInTheDocument();
    expect(screen.getByText(SITE_CONFIG.contact.hours)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Your Name/i), {
      target: { value: "Asha Kulkarni" },
    });
    fireEvent.change(screen.getByLabelText(/How can we help/i), {
      target: {
        value: "I would like to know when family-managed profiles launch.",
      },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /Prepare Direct Message/i })
    );

    expect(
      screen.getByRole("link", { name: /Open in Email App/i })
    ).toHaveAttribute("href", expect.stringContaining("mailto:saanjh_support@gmail.com"));
    expect(
      screen.getByRole("link", { name: /Send via WhatsApp/i })
    ).toHaveAttribute("href", expect.stringContaining("https://wa.me/917083304455"));
  });

  it("never leaks private founder personal name or residential address in public pages", () => {
    const pages = [
      <HomePage key="home" />,
      <AboutPage key="about" />,
      <ContactPage key="contact" />,
      <GrievancePage key="grievance" />,
    ];

    const forbiddenTerms = [
      "Sanjai",
      "Pingte",
      "A304",
      "Pride Greenfield",
      "Vishal Nagar",
      "Pimple Nilakh",
      "411027",
    ];

    for (const page of pages) {
      const { container, unmount } = render(page);
      const text = container.textContent ?? "";
      for (const term of forbiddenTerms) {
        expect(text).not.toContain(term);
      }
      unmount();
    }
  });

  it("publishes all 14 public routes in sitemap.xml", () => {
    const entries = sitemap();
    expect(entries).toHaveLength(14);
    expect(entries.some((e) => e.url.endsWith("/privacy-policy"))).toBe(true);
    expect(entries.some((e) => e.url.endsWith("/assisted-matchmaking"))).toBe(true);
  });
});
