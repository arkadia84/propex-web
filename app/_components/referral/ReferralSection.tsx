"use client";

import { formatDateWithTime, formatNumber } from "@/app/_helpers";
import Image from "next/image";

export function ReferralSection() {
  return (
    <div className="space-y-6">
      <h1 className="font-openSans text-2xl font-semibold">My Referrer</h1>
      {DATA.length > 0 ? <ReferrerTable /> : <EmptyState />}
    </div>
  );
}

function ReferrerTable() {
  return (
    <div style={{ boxShadow: "0px 4px 20px 0px #0000000F" }} className="w-full overflow-x-auto rounded-[10px]">
      <table className="w-full overflow-hidden rounded-[10px]">
        <thead>
          <tr className="bg-background-200 rounded-t-[10px]">
            <th className="px-5 py-4 text-left text-[13px] font-normal">Name</th>
            <th className="px-5 py-4 text-left text-[13px] font-normal">Email</th>
            <th className="px-5 py-4 text-left text-[13px] font-normal">Created At</th>
            <th className="px-5 py-4 text-left text-[13px] font-normal">Earnings</th>
          </tr>
        </thead>
        <tbody className="bg-white">
          {DATA.map((item, index) => (
            <tr
              key={index}
              className={`${index === DATA.length - 1 ? "rounded-b-[10px]" : "border-border border-b"}`}
            >
              <td className="px-5 py-6 text-left text-[13px]">{item.name}</td>
              <td className="px-5 py-6 text-left text-[13px]">{item.email}</td>
              <td className="px-5 py-6 text-left text-[13px]">
                {formatDateWithTime(item.createdAt)}
              </td>
              <td className="px-5 py-6 text-left text-[13px] font-semibold">
                ${formatNumber(item.earnings)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="bg-background-200 flex min-h-[70vh] flex-col items-center justify-center rounded-3xl py-16">
      <div className="mb-6">
        <Image
          src="/images/icon-empty.png"
          alt="No listings"
          width={189}
          height={221}
          className="pointer-events-none h-[221px] w-[189px]"
        />
      </div>
      <h3 className="mb-2 text-2xl font-semibold max-md:text-xl">
        There are currently no referrer
      </h3>
      <p className="mb-6 text-base text-gray-500">
        Share your referral link to get more commisions
      </p>
      <button className="h-[48px] cursor-pointer rounded-xl bg-[#00272C] px-6 py-2 font-semibold text-white">
        Share My Referral
      </button>
    </div>
  );
}

const DATA = [
  {
    name: "John Doe",
    email: "john.doe@example.com",
    createdAt: "2021-01-01",
    earnings: 20000,
  },
  {
    name: "John Doe",
    email: "john.doe@example.com",
    createdAt: "2021-01-01",
    earnings: 20000,
  },
  {
    name: "John Doe",
    email: "john.doe@example.com",
    createdAt: "2021-01-01",
    earnings: 20000,
  },
  {
    name: "John Doe",
    email: "john.doe@example.com",
    createdAt: "2021-01-01",
    earnings: 20000,
  },
];
