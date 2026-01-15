"use client";
import Image from "next/image";
import React, { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiMenu, FiX } from "react-icons/fi";
import { HiOutlineExternalLink } from "react-icons/hi";

import { LINK_PROPEX_APP, LINK_BLOG } from "@/app/_config/appConfig";
import { OutlineButton, OutlineButtonSecondary } from "./ui/Button";
import { cn } from "@/app/_libs/utils";
import { useMediaQuery } from "@/app/_hooks/useMediaQuery";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";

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
  contact: "Contact",
  personal: "Personal",
  business: "Business",
  launch_app: "Launch App",
};

const listMenu = [
  { title: "about_us", href: "#about" },
  { title: "for_investors", href: "#investors" },
  { title: "for_owners", href: "#owners" },
  { title: "propex_ai", href: "#propex-ai" },
  { title: "blog", href: LINK_BLOG },
];

const listMenuBusiness = [
  { title: "background", href: "#background" },
  { title: "for_business", href: "#business" },
  { title: "our_process", href: "#our-process" },
  { title: "why_us", href: "#why-us" },
  { title: "contact", href: "#contact" },
  // { title: "Blog", href: LINK_BLOG },
];

const Header = () => {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const navigationList =
    pathname === "/business"
      ? listMenuBusiness
      : pathname === "/learn-more" || pathname === "/privacy"
        ? []
        : listMenu;

  // Handle menu click

  const handleMenuClick = (menu: (typeof listMenu)[number]) => {
    if (menu.href?.startsWith("#")) {
      router.push(menu.href);
      setTimeout(() => setDrawerOpen(false), 100);
    } else {
      window.open(menu.href, "_blank");
      setDrawerOpen(false);
    }
  };
  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: "-4rem" }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.4, delay: 0.2 },
        }}
        className="py-6 px-4 max-w-[1440px] mx-auto  z-50 fixed top-0 left-1/2 -translate-x-1/2 w-full"
      >
        <header
          style={{
            background: pathname === "/business" ? "#00272C" : "#FFFFFF",
            boxShadow: "0px 4px 8px rgba(0, 0, 0, 0.16)",
          }}
          className="flex items-center justify-between h-20 px-4 md:px-12 shadow-none w-full rounded-2xl"
        >
          {/* Logo */}

          <div className="flex items-center lg:gap-8 gap-4">
            {(pathname === "/learn-more" || pathname === "/privacy") && (
              <OutlineButton
                onClick={() => router.back()}
                className="p-0 h-9 w-9 flex items-center rounded-lg justify-center"
              >
                <ArrowLeft size={16} />
              </OutlineButton>
            )}
            <div
              className="flex items-center cursor-pointer"
              onClick={() => router.push("/")}
            >
              <Image
                width={200}
                height={200}
                src={
                  pathname === "/business"
                    ? "/images/LogoPropexWhite.png"
                    : "/images/LogoPropex.png"
                }
                alt="Propex Logo"
                className="h-10 w-auto max-w-32 object-contain"
              />
            </div>

            {pathname !== "/learn-more" && pathname !== "/privacy" && (
              <Tab className="w-fit max-lg:hidden" />
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-10">
            {navigationList.map((menu) => (
              <button
                onClick={() => handleMenuClick(menu)}
                className={`text-base flex font-openSans-regular items-center gap-1 cursor-pointer transition-all duration-300 ${pathname === "/business" ? "text-white hover:text-white/70" : "text-black hover:text-gray-700"}`}
                key={menu.title}
              >
                {MENU_TITLES[menu.title] || menu.title}
                {menu.title === "blog" ? (
                  <HiOutlineExternalLink className="size-4" />
                ) : null}
              </button>
            ))}

            {pathname === "/business" ? (
              <OutlineButtonSecondary
                onClick={() => window.open(LINK_PROPEX_APP)}
                className="max-lg:hidden w-fit"
              >
                Launch App
              </OutlineButtonSecondary>
            ) : (
              <OutlineButton
                onClick={() => window.open(LINK_PROPEX_APP)}
                className="max-lg:hidden w-fit"
              >
                Launch App
              </OutlineButton>
            )}
          </nav>

          {/* Hamburger Icon for Mobile */}
          <button
            className={`sm:hidden flex items-center cursor-pointer justify-center p-2 rounded-lg ${pathname === "/business" ? "text-white" : "text-foreground-landing"}`}
            onClick={() => setDrawerOpen(true)}
            aria-label="Open menu"
          >
            <FiMenu size={28} />
          </button>
        </header>
      </motion.div>

      {/* Drawer Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />

      {/* Drawer */}
      {pathname === "/learn-more" || pathname === "/privacy" ? null : (
        <aside
          className={`fixed top-0 left-0 z-50 h-full w-72 bg-white shadow-2xl transform transition-transform duration-300
          ${drawerOpen ? "translate-x-0" : "-translate-x-full"}`}
          aria-label="Mobile menu"
        >
          <div
            onClick={() => router.push("/")}
            className="flex items-center cursor-pointer justify-between px-6 py-4 border-b border-[#F2F2F2]"
          >
            <Image
              width={120}
              height={40}
              src="/images/LogoPropex.png"
              alt="Propex Logo"
              className="h-auto w-28"
            />
            <button
              className="p-2 rounded-lg hover:bg-gray-100 cursor-pointer transition"
              onClick={(e) => {
                e.stopPropagation();
                setDrawerOpen(false);
              }}
              aria-label="Close menu"
            >
              <FiX size={24} />
            </button>
          </div>
          <nav className="flex flex-col gap-6 mt-6 px-6">
            {pathname !== "/learn-more" && pathname !== "/privacy" && (
              <Tab className="w-fit" />
            )}
            {navigationList.map((menu) => (
              <button
                onClick={() => {
                  handleMenuClick(menu);
                }}
                className={`text-base flex font-openSans-regular items-center gap-1 text-black hover:text-gray-700 cursor-pointer`}
                key={menu.title}
              >
                {MENU_TITLES[menu.title] || menu.title}
                {menu.title === "blog" ? (
                  <HiOutlineExternalLink className="size-4" />
                ) : null}
              </button>
            ))}
            <OutlineButton
              onClick={() => window.open(LINK_PROPEX_APP)}
              className="w-fit"
            >
              Launch App
            </OutlineButton>
          </nav>
        </aside>
      )}
    </>
  );
};

function Tab({ className }: { className?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useMediaQuery("(max-width: 768px)");
  return (
    <div
      style={{
        background:
          pathname === "/business"
            ? isMobile
              ? "#f4f4f4"
              : "#1C3739"
            : "#f4f4f4",
      }}
      className={cn("p-1 rounded-full flex items-center", className)}
    >
      {TABS.map((tab, index) => (
        <button
          key={index}
          onClick={() => {
            router.push(tab.href);
          }}
          className={`px-2.5 cursor-pointer h-[27px] flex items-center justify-center text-sm font-openSans-semibold rounded-full transition-all duration-300 ${pathname === tab.href ? "bg-accent-landing text-primary-landing" : pathname === "/business" ? "text-muted-landing-100 hover:text-primary-landing" : "text-muted-landing-100 hover:text-primary-landing"}`}
        >
          {MENU_TITLES[tab.label] || tab.label}
        </button>
      ))}
    </div>
  );
}

export default Header;

const TABS = [
  {
    label: "personal",
    href: "/",
  },
  {
    label: "business",
    href: "/business",
  },
];
