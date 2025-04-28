"use client";
import Image from 'next/image';
import React, { useEffect, useRef, useState } from 'react';
import IconHome from '../_assets/svg/IconHome';
import IconPortfolio from '../_assets/svg/IconPortfolio';
import IconPropexAI from '../_assets/svg/IconPropexAI';
import { usePathname, useRouter } from 'next/navigation';
import IconMarketplace from '../_assets/svg/IconMarketplace';
import { PiWalletLight } from 'react-icons/pi';
import { FiMoreVertical, FiMenu, FiX } from 'react-icons/fi';
import { motion, AnimatePresence } from 'framer-motion';
import { useGlobalContext } from '../_providers/stores';

const listMenu = [
  {
    title: 'Find Properties',
    href: '/',
    icon: <IconHome />,
    isDisabled: false
  },
  {
    title: 'My Portfolio',
    href: '/portfolio',
    icon: <IconPortfolio />,
    isDisabled: false
  },
  {
    title: 'Propex AI',
    href: '/propex-ai',
    icon: <IconPropexAI />,
    isDisabled: false
  },
  {
    title: 'Marketplace  (Coming Soon)',
    href: '/marketplace',
    icon: <IconMarketplace />,
    isDisabled: true
  },
];

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { state, dispatch } = useGlobalContext();

  // Drawer state
  const drawerRef = useRef<HTMLDivElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  // Dropdown state for profile (desktop)
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auth state (temporary - should be replaced with actual auth state)
  const [isWalletConnected, setIsWalletConnected] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Close dropdown on click outside (desktop)
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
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
    if (isDrawerOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isDrawerOpen]);

  if (!isMounted) return <></>;

  return (
    <header className="flex items-center justify-between p-4 bg-white border-b border-[#E7E7E7]">
      {/* Logo */}
      <div className="flex items-center">
        <Image
          width={126}
          height={32}
          src="/images/LogoPropex.png"
          alt="Propex Logo"
          className="h-8 w-auto"
        />
      </div>

      {/* Hamburger Menu for Mobile */}
      <div className={`gap-1 flex items-center md:justify-between ${!state.token ? "gap-1" : "md:gap-10 "}`}>
        <button
          className="sm:hidden p-2"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open menu"
        >
          <FiMenu size={24} className="text-[#00272C]" />
        </button>

        {/* Desktop Navigation */}
        <nav className="hidden sm:flex items-center">
          {listMenu.map((menu) => (
            <button
              onClick={() => {
                if (!menu.isDisabled) router.push(menu.href)
              }}
              className={`py-[10px] px-4 text-sm rounded-lg flex items-center text-gray-700 hover:text-gray-900 cursor-pointer ${pathname === menu.href ? "bg-[#F7F9FB] text-[#00272C] font-openSans font-semibold" : ""} ${menu.isDisabled ? "opacity-50 !cursor-not-allowed text-[#999999]" : ""}`}
              key={menu.title}
            >
              <div className='w-5 h-5 mr-3'>
                {menu.icon}
              </div>
              {menu.title}
            </button>
          ))}
        </nav>

        {/* User Profile & Wallet (Desktop) */}
        <div className="flex items-center gap-2">
          {/* Wallet Address or Connect Wallet Button */}
          {isWalletConnected ? (
            <button
              className="flex items-center border border-[#D9DFDF] rounded-lg px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2 max-md:hidden"
              onClick={() => router.push("/wallet")}
            >
              <PiWalletLight size={18} className="text-[#00272C] max-md:hidden" />
              <span className="text-sm">0x123...213</span>
            </button>
          ) : (
            <button
              className="flex items-center border border-[#D9DFDF] rounded-lg px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2 max-md:hidden"
              onClick={() => {
                // Connect wallet logic here
                setIsWalletConnected(true);
              }}
            >
              <PiWalletLight size={18} className="text-[#00272C] max-md:hidden" />
              <span className="text-sm">Connect Wallet</span>
            </button>
          )}

          {/* User Profile or Login Button */}
          {state?.token ? (
            <div className="relative" ref={dropdownRef}>
              <button
                className="flex items-center border border-[#D9DFDF] rounded-xl px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2"
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={open}
              >
                <Image
                  src={state.user?.profilePicture || "/images/buyer1.png"}
                  alt="User Avatar"
                  width={20}
                  height={20}
                  className="h-[20px] w-[20px] rounded-full object-cover"
                />
                <span className="text-sm font-semibold">{state.user?.name}</span>
                <FiMoreVertical size={18} className="text-black max-md:hidden" />
              </button>
              {/* Dropdown */}
              {open && (
                <div
                  className="absolute right-0 mt-2 w-48 rounded-xl bg-white shadow-lg border border-[#E7E7E7] z-50 animate-fadeIn"
                  tabIndex={-1}
                >
                  <button
                    className="w-full text-left px-4 py-3 text-[#222] hover:bg-[#F7F9FB] rounded-t-xl transition"
                    onClick={() => {
                      setOpen(false);
                      // View Profile logic here
                    }}
                  >
                    View Profile
                  </button>
                  <button
                    className="w-full text-left px-4 py-3 text-[#222] hover:bg-[#F7F9FB] transition"
                    onClick={() => {
                      setOpen(false);
                      // Change Password logic here
                    }}
                  >
                    Change Password
                  </button>
                  <button
                    className="w-full text-left px-4 py-3 text-red-600 hover:bg-[#F7F9FB] rounded-b-xl transition"
                    onClick={() => {
                      setOpen(false);
                      dispatch({ token: null, user: null })
                      router.push("/login")
                    }}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              className="flex items-center border border-[#D9DFDF] rounded-xl px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2"
              onClick={() => {
                router.push('/login');
              }}
            >
              <span className="text-sm font-semibold">Login</span>
            </button>
          )}
        </div>

        {/* Mobile Drawer Menu */}
        <AnimatePresence>
          {isDrawerOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50 sm:hidden"
                onClick={() => setIsDrawerOpen(false)}
              />
              {/* Drawer Content */}
              <motion.div
                ref={drawerRef}
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'tween' }}
                className="fixed left-0 top-0 h-full w-64 bg-white z-50 shadow-xl p-4 flex flex-col"
              >
                {/* Drawer Header */}
                <div className="flex justify-between items-center mb-6">
                  <Image
                    width={126}
                    height={32}
                    src="/images/LogoPropex.png"
                    alt="Propex Logo"
                    className="h-8 w-auto"
                  />
                  <button
                    onClick={() => setIsDrawerOpen(false)}
                    className="p-2"
                  >
                    <FiX size={24} />
                  </button>
                </div>
                <div className='flex flex-col justify-between h-full'>
                  {/* Mobile Navigation */}
                  <nav className="flex flex-col gap-2">
                    {listMenu.map((menu) => (
                      <button
                        key={menu.title}
                        onClick={() => {
                          if (!menu.isDisabled) {
                            router.push(menu.href);
                            setIsDrawerOpen(false);
                          }
                        }}
                        className={`flex items-center p-3 rounded-lg ${pathname === menu.href
                            ? 'bg-[#F7F9FB] text-[#00272C] font-semibold'
                            : 'text-gray-700 hover:bg-gray-100'
                          } ${menu.isDisabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                      >
                        <div className="!w-5 !h-5 mr-3">
                          {menu.icon}
                        </div>
                        <div className='line-clamp-1'>
                          {menu.title}
                        </div>
                      </button>
                    ))}
                  </nav>

                  {/* Mobile Wallet/Login Buttons */}
                  {isWalletConnected ? (
                    <button className="flex items-center border border-[#D9DFDF] rounded-lg px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2">
                      <PiWalletLight size={18} className="text-[#00272C]" />
                      <span className="text-sm">0x123...213</span>
                    </button>
                  ) : (
                    <button
                      className="flex items-center border border-[#D9DFDF] rounded-lg px-3 py-2 bg-white hover:bg-[#F7F9FB] transition text-sm font-medium text-[#222] gap-2"
                      onClick={() => {
                        // Connect wallet logic here
                        setIsWalletConnected(true);
                      }}
                    >
                      <PiWalletLight size={18} className="text-[#00272C]" />
                      <span className="text-sm">Connect Wallet</span>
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
