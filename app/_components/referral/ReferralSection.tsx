"use client";

import { formatDateWithTime, formatNumber } from "@/app/_helpers";
import { Referral, ReferralResponse } from "@/app/_types/referral";
import Image from "next/image";
import { Button } from "../ui/NewButton";

export function ReferralSection({
  referralData,
  setPage,
  page,
  isLoading,
}: {
  referralData?: ReferralResponse;
  setPage: (page: number) => void;
  page: number;
  isLoading: boolean;
}) {
  return (
    <div className="space-y-6">
      <h1 className="font-openSans text-2xl font-semibold">My Referrer</h1>
      {referralData?.data.length && referralData?.data.length > 0 ? (
        <ReferrerTable data={referralData.data} />
      ) : (
        <EmptyState />
      )}
      <div className="mt-8 flex items-center justify-between gap-4 pb-12 max-lg:flex-col">
        <p className="text-foreground text-sm">
          Page {page} of {referralData?.totalPage}
        </p>

        <div className="flex items-center justify-end gap-2">
          <Button
            variant="outline"
            className="hover:bg-primary w-[120px] cursor-pointer hover:text-white"
            onClick={() => setPage(page - 1)}
            disabled={page === 1 || isLoading}
          >
            Previous
          </Button>
          <Button
            variant="outline"
            className="hover:bg-primary w-[120px] cursor-pointer hover:text-white"
            onClick={() => setPage(page + 1)}
            disabled={page === referralData?.totalPage || isLoading}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}

function ReferrerTable({ data }: { data: Referral[] }) {
  return (
    <div
      style={{ boxShadow: "0px 4px 20px 0px #0000000F" }}
      className="w-full overflow-x-auto rounded-[10px]"
    >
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
          {data.map((item, index) => (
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
        Share your referral link to get more commissions.
      </p>
      <button className="h-[48px] cursor-pointer rounded-xl bg-primary px-6 py-2 font-semibold text-white">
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
