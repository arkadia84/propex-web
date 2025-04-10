"use client"
import Image from 'next/image';
import React from 'react';
import IconHome from '../_assets/svg/IconHome';
import IconPortfolio from '../_assets/svg/IconPortfolio';
import IconPropexAI from '../_assets/svg/IconPropexAI';
import { usePathname, useRouter } from 'next/navigation';
import IconMarketplace from '../_assets/svg/IconMarketplace';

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
]

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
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

      {/* Navigation */}
      <nav className="flex items-center max-sm:hidden">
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
          ))
        }
        {/* <button className="flex items-center text-gray-700 hover:text-gray-900 cursor-pointer">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          My Portfolio
        </button>
        <button className="flex items-center text-gray-700 hover:text-gray-900 cursor-pointer">
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Propex AI
        </button> */}
      </nav>

      {/* User Profile */}
      <div className="flex items-center">
        <Image
          src="/images/buyer1.png"
          alt="User Avatar"
          width={32}
          height={32}
          className="h-8 w-8 rounded-full"
        />
        <svg className="w-4 h-4 ml-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </header>
  );
};

export default Header;
