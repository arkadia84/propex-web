"use client";

import { PrimaryButton } from "@/app/_components/landing/ui/Button";
import { Input } from "@/app/_components/ui/Input";
import { LINK_BLOG } from "@/app/_config/appConfig";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { toast } from "react-hot-toast";

import { MailIcon } from "../Icons";
import {
  FacebookIcon,
  InstagramIcon,
  LinkedInIcon,
  XTwitterIcon,
  YoutubeIcon,
} from "../Icons";

const MENU_TITLES: Record<string, string> = {
  about_us: "About Us",
  for_investors: "For Investors",
  for_owners: "For Owners",
  propex_ai: "Propex AI",
  blog: "Blog",
  background: "Background",
  for_business: "For Business",
  our_process: "Our Process",
  why_us: "Why Us?",
  contact_us: "Contact Us",
};

const LIST_MENU_PERSONAL = [
  { title: "about_us", href: "#about" },
  { title: "for_investors", href: "#investors" },
  { title: "for_owners", href: "#owners" },
  { title: "propex_ai", href: "#propex-ai" },
  { title: "blog", href: LINK_BLOG },
];

const LIST_MENU_BUSINESS = [
  { title: "background", href: "#background" },
  { title: "for_business", href: "#business" },
  { title: "our_process", href: "#our-process" },
  { title: "why_us", href: "#why-us" },
  { title: "contact_us", href: "#contact" },
];

function NavigationLinks({ list }: { list: typeof LIST_MENU_PERSONAL }) {
  return (
    <>
      {list.map((menu) => (
        <Link
          key={menu.title}
          href={menu.href ?? "/"}
          className="text-white underline hover:text-gray-300"
        >
          {MENU_TITLES[menu.title] || menu.title}
        </Link>
      ))}
    </>
  );
}

function SocialLinks() {
  const ICONS = [
    {
      icon: LinkedInIcon,
      href: "https://www.linkedin.com/company/propex-app/",
    },
    { icon: FacebookIcon, href: "https://www.facebook.com/realestate3dot0" },
    { icon: XTwitterIcon, href: "https://x.com/propex_app?s=11" },
    { icon: YoutubeIcon, href: "https://www.youtube.com/@RealEstate3.0" },
    { icon: InstagramIcon, href: "https://www.instagram.com/propex_app/" },
  ];

  return (
    <>
      {ICONS.map(({ icon: Icon, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white hover:text-gray-300"
        >
          <Icon />
        </a>
      ))}
    </>
  );
}

export default function Footer() {
  const pathname = usePathname();
  const navigationList =
    pathname === "/" ? LIST_MENU_BUSINESS : LIST_MENU_PERSONAL;

  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email: string): boolean => {
    return email.trim().length > 0 && email.includes("@");
  };

  const handleSubscribe = async () => {
    // Validate email input
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    if (!validateEmail(email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsLoading(true);

    try {
      // Get Beehiiv attribution data if available
      // @ts-expect-error - window.beehiiv is not typed
      const attribution = window?.beehiiv?.attribution ?? {};

      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          attribution,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Failed to subscribe");
      }

      toast.success("Thank you for subscribing! Check your email.");
      setEmail("");
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to subscribe";
      toast.error(errorMessage);
      console.error("Subscription error", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4">
      <div
        className="mb-4 rounded-2xl bg-[#003B3D] px-15 py-14 max-md:px-2"
        style={{
          background: "linear-gradient(90deg, #00272C 0%, #07393F 100%)",
        }}
      >
        <nav className="container mx-auto">
          <div className="flex items-center justify-between px-8 max-md:gap-4 max-sm:flex-col max-sm:items-start">
            <Image
              width={200}
              height={200}
              src="/images/balirealtx-logo-inverted.png"
              alt="Balirealtx Logo"
              className="h-auto w-full max-w-32"
            />

            {/* Desktop menu */}
            <div className="hidden space-x-8 md:flex">
              <NavigationLinks list={navigationList} />
            </div>

            {/* Social icons */}
            <div className="flex items-center space-x-4 max-sm:grid max-sm:grid-cols-2 max-sm:space-y-4">
              <SocialLinks />
            </div>
          </div>

          {/* Mobile menu */}
          <div className="my-8 flex flex-col gap-4 px-8 sm:hidden">
            <NavigationLinks list={navigationList} />
          </div>
        </nav>

        <div className="container mx-auto my-7" id="blog">
          <div className="flex flex-row justify-between px-8 max-sm:flex-col lg:items-center">
            {/* Contact */}
            <div className="flex flex-col gap-6">
              <h2 className="text-white">Contact us:</h2>

              <div className="flex flex-col gap-3">
                <div className="flex items-center space-x-3 text-white">
                  <MailIcon className="h-5 w-5" />
                  <a
                    href="mailto:hello@propex.app"
                    className="cursor-pointer hover:text-gray-300"
                  >
                    hello@propex.app
                  </a>
                </div>
              </div>
            </div>

            {/* Newsletter */}
            <div className="max-w-[480px] rounded-lg py-8 lg:px-8">
              <h2 className="mb-4 text-2xl font-bold text-white">
                Never Miss a Hot Deal Again — Join the List
              </h2>
              <p className="mb-6 text-gray-300">
                Subscribe for exclusive updates, market trends, and new property listings.
              </p>

              <div className="flex items-center gap-2 rounded-lg bg-white p-2">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="border-0 bg-white outline-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                />
                <PrimaryButton onClick={handleSubscribe} disabled={isLoading}>
                  {isLoading ? "Subscribing..." : "Subscribe"}
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto">
          <div className="border-t border-white pt-8">
            <div className="flex flex-col items-center gap-8 md:flex-row max-md:gap-2">
              <div className="mb-4 text-sm text-white md:mb-0">
                © 2025 Propex. All Right Reserved
              </div>

              <Link
                href="/privacy"
                className="text-sm text-white underline transition-colors hover:text-gray-400"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms-of-service"
                className="text-sm text-white underline transition-colors hover:text-gray-400"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
