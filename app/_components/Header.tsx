"use client";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useGlobalContext } from "../_providers/GlobalContextProvider";
import { useEffect, useRef, useState } from "react";
import {
  HomeIcon,
  MarketplaceIcon,
  MenuIcon,
  MoreIcon,
  PortfolioIcon,
  PropexAIIcon,
  Wallet2Icon,
} from "../_components/Icons";
import { shortenAddress } from "../_libs/utils";
import { useAuthDialog } from "../_providers/AuthDialogProvider";
import { useAppSession } from "../_providers/SessionContext";
import { useUnifiedAuth } from "../_providers/UnifiedAuthProvider";
import { useUser } from "../_providers/UserProvider";

// Function to get initials from name
const getInitials = (name: string) => {
  if (!name) return "";
  return name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .toUpperCase();
};

const listMenu = [
  {
    title: "Find Properties",
    href: "/home",
    icon: <HomeIcon />,
    isDisabled: false,
  },
  {
    title: "My Portfolio",
    href: "/portfolio",
    icon: <PortfolioIcon />,
    isDisabled: false,
  },
  {
    title: "Propex AI",
    href: "/propex-ai",
    icon: <PropexAIIcon />,
    isDisabled: false,
  },
  {
    title: "Marketplace  (Coming Soon)",
    href: "/marketplace",
    icon: <MarketplaceIcon />,
    isDisabled: true,
  },
];

const Header = () => {
  const { logout } = useUnifiedAuth();
  const { status } = useAppSession();
  const { user, removeTmpPath } = useUser();
  const { openAuthDialog } = useAuthDialog();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const referralCode = params.get("ref");
  const { state: globalState, dispatch: dispatchGlobalState } = useGlobalContext();
  // Drawer state
  const drawerRef = useRef<HTMLDivElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Dropdown state for profile (desktop)
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auth state
  const { userInfo } = useUnifiedAuth();
  const isAuthenticated = status === "authenticated";

  const isSellerPage = pathname.includes("/property-owner") || pathname === "/wallet";

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close dropdown on click outside (desktop)
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Close drawer on click outside (mobile)
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (drawerRef.current && !drawerRef.current.contains(event.target as Node)) {
        setIsDrawerOpen(false);
      }
    };
    if (isDrawerOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isDrawerOpen]);

  if (!isMounted) return <></>;


  const handleBrowseAsBuyer = () => {
    const newValue = !globalState.isSellerAccessingBuyerPages;
    dispatchGlobalState({
      isSellerAccessingBuyerPages: newValue,
    });
    if (newValue) {
      router.push("/home");
    } else {
      router.push("/property-owner/listings");
    }
  };

  return (
    <header className="border-border-200 relative z-20 flex max-h-[72px] items-center justify-between border-b bg-white p-4 sm:p-2 md:p-4">
      {/* Three-column layout for desktop */}
      <div className="flex w-full items-center justify-between">
        {/* Left: Logo */}
        <div
          className="flex min-w-[120px] cursor-pointer items-center gap-1 sm:min-w-[180px] md:gap-3"
          onClick={() => {
            if (userInfo?.role === 2) {
              router.push("/property-owner/listings");
            } else if (userInfo?.role === 1) {
              router.push("/home");
            } else {
              if (referralCode) {
                router.push(`/register/profile?ref=${referralCode}`);
              } else {
                router.push("/register/profile");
              }
            }
          }}
        >
          <Image
            width={400}
            height={144}
            src="/images/LogoPropex.png"
            alt="Propex Logo"
            className="h-6 w-auto"
          />
          {userInfo?.role === 2 && (
            <>
              <div className="bg-border h-[20px] w-[1px] max-lg:hidden"></div>
              <div className="text-xs text-black max-lg:hidden sm:text-sm">Property Owner</div>
            </>
          )}
        </div>

        {/* Center: Desktop Navigation only show when user role is not property owner */}
        {userInfo?.role !== 2 && (
          <nav className="hidden flex-1 items-center justify-center sm:flex">
            {listMenu.map((menu) => (
              <button
                onClick={() => {
                  if (!menu.isDisabled) router.push(menu.href);
                }}
                  className={`flex cursor-pointer items-center rounded-lg px-4 py-[10px] text-sm text-gray-700 hover:bg-background-200 hover:text-gray-900 ${pathname === menu.href ? "font-openSans bg-background-200 font-semibold text-[#31251B]" : ""} ${menu.isDisabled ? "!hover:text-[#999999] !cursor-not-allowed !text-[#999999] opacity-50 hover:bg-transparent" : ""}`}
                key={menu.title}
              >
                <div className="mr-3 h-5 w-5">{menu.icon}</div>
                {menu.title}
              </button>
            ))}
          </nav>
        )}

        {/* Right: User Profile & Wallet (Desktop) */}
        <div className="flex min-w-[120px] items-center justify-end gap-2 sm:min-w-[180px]">
          {userInfo?.role === 2 && (
            <button
              className="border-border text-foreground hover:bg-background-200 hidden cursor-pointer items-center gap-2 rounded-lg border bg-white px-2 py-2 text-sm transition sm:flex"
              onClick={handleBrowseAsBuyer}
            >
              <span className="text-sm">{isSellerPage ? "Buyer View" : "Back to Seller View"}</span>
            </button>
          )}

          {/* Wallet Address or Connect Wallet Button */}
          {userInfo && (
            <button
              className="border-border text-foreground hover:bg-background-200 hidden cursor-pointer items-center gap-2 rounded-lg border bg-white px-2 py-2 text-sm transition sm:flex"
              onClick={() => router.push("/wallet")}
            >
              <Wallet2Icon className="text-primary size-4.5" />
              <span className="text-sm">{shortenAddress(userInfo?.baseAddress || "")}</span>
            </button>
          )}

          {/* User Profile or Login Button */}
          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                className="border-border text-foreground hover:bg-background-200 flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-2 py-2 text-sm transition"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={open}
              >
                <Image
                  src={user?.profilePicture || "/images/buyer1.png"}
                  alt="User Avatar"
                  width={20}
                  height={20}
                  className="h-[20px] w-[20px] rounded-full object-cover"
                />
                <span className="text-sm font-semibold max-md:hidden">{user?.name}</span>
                <span className="text-sm font-semibold md:hidden">
                  {getInitials(user?.name || "")}
                </span>
                <MoreIcon className="text-black max-md:hidden size-4" />
              </button>
              {/* Dropdown */}
              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: -5 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: -5 }}
                    transition={{ ease: "easeInOut", duration: 0.2 }}
                    className="animate-fadeIn border-border-200 absolute right-0 z-50 mt-2 w-48 rounded-xl border bg-white p-1 shadow-lg"
                    tabIndex={-1}
                  >
                    <div className="border-b border-border-200 md:hidden">
                      <button className="flex items-center gap-2 hover:bg-background-200 w-full cursor-pointer rounded-xl px-4 py-2 text-left transition" onClick={() => router.push("/wallet")}>
                        <Wallet2Icon className="text-primary size-4.5" />
                        <span className="text-secondary">{shortenAddress(userInfo?.baseAddress || "")}</span>
                      </button>
                    </div>
                    {userInfo?.role === 1 && (
                      <button
                        className="hover:bg-background-200 w-full cursor-pointer rounded-xl px-4 py-2 text-left transition"
                        onClick={() => {
                          setOpen(false);
                          router.push("/referral");
                        }}
                      >
                        Referral
                      </button>
                    )}
                    <button
                      className="hover:bg-background-200 w-full cursor-pointer rounded-xl px-4 py-2 text-left text-red-600 transition"
                      onClick={async () => {
                        setOpen(false);
                        await logout(); // Wait for logout to complete
                        removeTmpPath();
                        // UnifiedAuthProvider's logout already handles the redirect
                      }}
                    >
                      Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <button
              className="border-border text-foreground hover:bg-background-200 flex cursor-pointer items-center gap-2 rounded-xl border bg-white px-2 py-2 text-sm font-medium transition"
              onClick={openAuthDialog}
            >
              <span className="text-sm font-semibold">Login</span>
            </button>
          )}
        </div>
      </div>

      {/* Hamburger Menu for Mobile */}
      <div
        className={`flex items-center gap-1 md:justify-between ${!isAuthenticated ? "gap-1" : "md:gap-10"}`}
      >
        <button
          className="cursor-pointer p-2 sm:hidden"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open menu"
        >
          <MenuIcon className="text-primary size-6" />
        </button>
        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {isDrawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-black/50 sm:hidden"
                onClick={() => setIsDrawerOpen(false)}
              />
              {/* Drawer Content */}
              <motion.div
                ref={drawerRef}
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween" }}
                className="fixed top-0 left-0 z-50 flex h-full w-64 flex-col bg-white p-4 shadow-xl"
              >
                {/* Drawer Header */}
                <div className="mb-6 flex items-center justify-between">
                  <Image
                    width={126}
                    height={32}
                    src="/images/LogoPropex.png"
                    alt="Propex Logo"
                    className="h-9 w-auto"
                  />
                </div>
                <div className="flex h-full flex-col justify-between">
                  {/* Mobile Navigation */}
                  <nav className="flex flex-col gap-2">
                    {userInfo?.role !== 2 ? (
                      listMenu.map((menu) => (
                        <button
                          key={menu.title}
                          onClick={() => {
                            if (!menu.isDisabled) {
                              router.push(menu.href);
                              setIsDrawerOpen(false);
                            }
                          }}
                          className={`flex items-center rounded-lg p-3 ${pathname === menu.href
                              ? "bg-background-200 text-primary font-semibold"
                              : "text-gray-700 hover:bg-gray-100"
                            } ${menu.isDisabled ? "cursor-not-allowed opacity-50" : ""}`}
                        >
                          <div className="mr-3 !h-5 !w-5">{menu.icon}</div>
                          <div className="line-clamp-1">{menu.title}</div>
                        </button>
                      ))
                    ) : (
                      <button
                        onClick={() => {
                          router.push("/property-owner/listings");
                          setIsDrawerOpen(false);
                        }}
                        className="flex items-center rounded-lg p-3 text-gray-700 hover:bg-gray-100"
                      >
                        <div className="mr-3 !h-5 !w-5">
                          <HomeIcon />
                        </div>
                        <div className="line-clamp-1">Listings Property</div>
                      </button>
                    )}
                  </nav>

                  {/* Mobile Wallet/Login Buttons */}
                  {userInfo && (
                    <button
                      className="border-border text-foreground hover:bg-background-200 flex cursor-pointer items-center gap-2 rounded-lg border bg-white px-3 py-2 text-sm font-medium transition"
                      onClick={() => router.push("/wallet")}
                    >
                      <Wallet2Icon className="text-primary size-4.5" />
                      <span className="text-sm">{shortenAddress(userInfo?.baseAddress || "")}</span>
                    </button>
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Header;
