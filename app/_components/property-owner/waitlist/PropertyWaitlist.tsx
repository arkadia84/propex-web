"use client";

import { Input } from "@/app/_components/ui/Input";
import { PaginationV2 } from "@/app/_components/ui/PaginationV2";
import {
  SelectV2,
  SelectContentV2,
  SelectItemV2,
  SelectTriggerV2,
  SelectValueV2,
} from "@/app/_components/ui/SelectV2";
import { useDebounce } from "@/app/_hooks/useDebounce";
import { getPropertyWaitlist } from "@/app/_services/property";
import { useQuery } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { CalendarIcon } from "@/app/_components/Icons";

interface PropertyWaitlistProps {
  propertyId: number;
}

export function PropertyWaitlist({ propertyId }: PropertyWaitlistProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [nameFilter, setNameFilter] = useState("");
  const [emailFilter, setEmailFilter] = useState("");
  const [sortBy, setSortBy] = useState<"mostRecent" | "oldest" | "atoz" | "ztoa">("mostRecent");
  const [kycStatus, setKycStatus] = useState<string>("all");
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [joinDateStart, setJoinDateStart] = useState<string>("");
  const [joinDateEnd, setJoinDateEnd] = useState<string>("");
  const datePickerRef = useRef<HTMLDivElement>(null);

  const debouncedNameFilter = useDebounce(nameFilter, 400);
  const debouncedEmailFilter = useDebounce(emailFilter, 400);

  // Convert Date objects to string format for API (using local time, not UTC)
  useEffect(() => {
    if (startDate) {
      const year = startDate.getFullYear();
      const month = String(startDate.getMonth() + 1).padStart(2, "0");
      const day = String(startDate.getDate()).padStart(2, "0");
      setJoinDateStart(`${year}-${month}-${day}`);
    } else {
      setJoinDateStart("");
    }
  }, [startDate]);

  useEffect(() => {
    if (endDate) {
      const year = endDate.getFullYear();
      const month = String(endDate.getMonth() + 1).padStart(2, "0");
      const day = String(endDate.getDate()).padStart(2, "0");
      setJoinDateEnd(`${year}-${month}-${day}`);
    } else {
      setJoinDateEnd("");
    }
  }, [endDate]);

  // Map sortBy to API format and determine sortOrder
  const sortByField = sortBy === "mostRecent" ? "createdAt" : sortBy === "oldest" ? "createdAt" : sortBy === "atoz" ? "name" : "name";
  const sortOrder = sortBy === "mostRecent" ? "desc" : sortBy === "oldest" ? "asc" : sortBy === "atoz" ? "asc" : "desc";

  const { data: waitlist, isLoading } = useQuery({
    queryKey: [
      "property-waitlist",
      propertyId,
      page,
      limit,
      debouncedNameFilter,
      debouncedEmailFilter,
      sortBy,
      sortOrder,
      kycStatus,
      joinDateStart,
      joinDateEnd,
    ],
    queryFn: async () => {
      const res = await getPropertyWaitlist(propertyId.toString(), {
        page,
        limit,
        sortBy: sortByField,
        sortOrder,
        nameSearch: debouncedNameFilter || undefined,
        emailSearch: debouncedEmailFilter || undefined,
        joinDateStart: joinDateStart || undefined,
        joinDateEnd: joinDateEnd || undefined,
        isVerified: kycStatus === "verified" ? true : kycStatus === "unverified" ? false : undefined,
      });
      return res.data;
    },
  });

  function handleNameFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setNameFilter(e.target.value);
    setPage(1);
  }

  function handleEmailFilter(e: React.ChangeEvent<HTMLInputElement>) {
    setEmailFilter(e.target.value);
    setPage(1);
  }

  function formatDate(dateString: string) {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  function clearDateFilter() {
    setStartDate(null);
    setEndDate(null);
    setPage(1);
  }

  function formatDateRangeDisplay() {
    if (startDate && endDate) {
      return `${startDate.getDate()}/${startDate.getMonth() + 1}/${startDate.getFullYear()} - ${endDate.getDate()}/${endDate.getMonth() + 1}/${endDate.getFullYear()}`;
    } else if (startDate) {
      return `${startDate.getDate()}/${startDate.getMonth() + 1}/${startDate.getFullYear()}`;
    }
    return "";
  }

  // Use API data directly - no frontend filtering
  const totalEntries = waitlist?.total || 0;
  const totalPages = waitlist?.totalPage || 1;
  const displayData = waitlist?.data || [];

  return (
    <div className="relative">
      <style dangerouslySetInnerHTML={{
        __html: `
          .react-datepicker-popper {
            z-index: 9999 !important;
          }
          .react-datepicker {
            border: 1px solid #e5e7eb !important;
            border-radius: 0.5rem !important;
            box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1) !important;
            font-family: inherit !important;
          }
          .react-datepicker__header {
            background-color: white !important;
            border-bottom: 1px solid #e5e7eb !important;
            border-top-left-radius: 0.5rem !important;
            border-top-right-radius: 0.5rem !important;
            padding-top: 0.5rem !important;
          }
          .react-datepicker__day-names {
            display: flex !important;
            justify-content: space-around !important;
            margin-bottom: 0.5rem !important;
          }
          .react-datepicker__day-name {
            color: #6b7280 !important;
            font-size: 0.75rem !important;
            font-weight: 500 !important;
            width: 2rem !important;
            line-height: 2rem !important;
          }
          .react-datepicker__day {
            width: 2rem !important;
            line-height: 2rem !important;
            margin: 0.125rem !important;
            border-radius: 0.25rem !important;
          }
          .react-datepicker__day--selected,
          .react-datepicker__day--in-range {
            background-color: #00272C !important;
            color: white !important;
          }
          .react-datepicker__day--in-selecting-range {
            background-color: #e5f3f3 !important;
            color: #00272C !important;
          }
          .react-datepicker__day--range-start,
          .react-datepicker__day--range-end {
            background-color: #00272C !important;
            color: white !important;
          }
          .react-datepicker__day--keyboard-selected {
            background-color: #00272C !important;
            color: white !important;
          }
          .react-datepicker__day:hover {
            background-color: #f3f4f6 !important;
          }
          .react-datepicker__day--in-range:hover {
            background-color: #00272C !important;
            color: white !important;
          }
          .react-datepicker__day--outside-month {
            color: #d1d5db !important;
          }
        `
      }} />
      <div className="mt-[43px] w-full px-4 max-md:mt-10 sm:px-6 lg:px-40">
        <div className="mb-8">
          <h1 className="mb-4 text-xl font-semibold sm:mb-0 sm:text-2xl">Waitlist</h1>
        </div>

      {/* Top Controls */}
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <span className="text-foreground text-sm">Show</span>
          <SelectV2
            value={limit.toString()}
            onValueChange={(value) => {
              setLimit(Number(value));
              setPage(1);
            }}
          >
            <SelectTriggerV2 className="h-10 w-auto min-w-[60px]">
              <SelectValueV2 />
            </SelectTriggerV2>
            <SelectContentV2>
              <SelectItemV2 value="10">10</SelectItemV2>
              <SelectItemV2 value="25">25</SelectItemV2>
              <SelectItemV2 value="50">50</SelectItemV2>
            </SelectContentV2>
          </SelectV2>
          <span className="text-foreground text-sm">of {totalEntries} entries</span>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-foreground text-sm">Sort by:</span>
            <SelectV2
              value={sortBy}
              onValueChange={(value) => {
                setSortBy(value as "mostRecent" | "oldest" | "atoz" | "ztoa");
                setPage(1);
              }}>
              <SelectTriggerV2 className="h-10 w-auto min-w-[140px]">
                <SelectValueV2 />
              </SelectTriggerV2>
              <SelectContentV2>
                <SelectItemV2 value="mostRecent">Most Recent</SelectItemV2>
                <SelectItemV2 value="oldest">Oldest</SelectItemV2>
                <SelectItemV2 value="atoz">A - Z</SelectItemV2>
                <SelectItemV2 value="ztoa">Z - A</SelectItemV2>
              </SelectContentV2>
            </SelectV2>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="relative w-full overflow-x-auto rounded-lg bg-white shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-foreground px-4 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap">
                No.
              </th>
              <th className="text-foreground px-4 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap">
                <div className="flex flex-col gap-2">
                  <span>Name</span>
                  <Input
                    placeholder="Filter name"
                    value={nameFilter}
                    onChange={handleNameFilter}
                    className="h-8 text-xs border-[#D9DFDF] focus:border-foreground bg-white"
                  />
                </div>
              </th>
              <th className="text-foreground px-4 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap">
                <div className="flex flex-col gap-2">
                  <span>Email</span>
                  <Input
                    placeholder="Filter email"
                    value={emailFilter}
                    onChange={handleEmailFilter}
                    className="h-8 text-xs border-[#D9DFDF] focus:border-foreground bg-white"
                  />
                </div>
              </th>
              <th className="text-foreground px-4 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap">
                <div className="flex flex-col gap-2">
                  <span>Join Date</span>
                  <div className="relative" ref={datePickerRef}>
                    <DatePicker
                      selected={startDate}
                      onChange={(dates) => {
                        const [start, end] = dates as [Date | null, Date | null];
                        setStartDate(start);
                        setEndDate(end);
                        if (start || end) {
                          setPage(1);
                        }
                      }}
                      startDate={startDate}
                      endDate={endDate}
                      selectsRange
                      isClearable
                      placeholderText="Select date"
                      dateFormat="d/M/yyyy"
                      wrapperClassName="w-full"
                      withPortal
                      customInput={
                        <div className="relative w-full">
                          <Input
                            value={formatDateRangeDisplay()}
                            placeholder="Select date"
                            readOnly
                            className="h-8 w-full cursor-pointer pr-8 text-xs border-[#D9DFDF] focus:border-foreground bg-white"
                          />
                          <CalendarIcon className="absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-gray-500 pointer-events-none" />
                        </div>
                      }
                      renderCustomHeader={({
                        date,
                        decreaseMonth,
                        increaseMonth,
                        prevMonthButtonDisabled,
                        nextMonthButtonDisabled,
                      }) => (
                        <div className="flex items-center justify-between px-4 py-2">
                          <button
                            type="button"
                            onClick={decreaseMonth}
                            disabled={prevMonthButtonDisabled}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                          </button>
                          <span className="text-sm font-medium">
                            {date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                          </span>
                          <button
                            type="button"
                            onClick={increaseMonth}
                            disabled={nextMonthButtonDisabled}
                            className="p-1 hover:bg-gray-100 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </button>
                        </div>
                      )}
                    />
                    {(startDate || endDate) && (
                      <div className="absolute right-0 top-full mt-1 z-50">
                        <button
                          type="button"
                          onClick={clearDateFilter}
                          className="text-xs text-blue-600 hover:text-blue-800 underline bg-white px-2 py-1 rounded border border-gray-200 shadow-sm"
                        >
                          Clear All
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </th>
              <th className="text-foreground px-4 py-3 text-left text-xs font-medium tracking-wider whitespace-nowrap">
                <div className="flex flex-col gap-2">
                  <span>KYC Status</span>
                  <SelectV2
                    value={kycStatus}
                    onValueChange={(value) => {
                      setKycStatus(value);
                      setPage(1);
                    }}
                  >
                    <SelectTriggerV2 size="sm" className="h-8">
                      <SelectValueV2 />
                    </SelectTriggerV2>
                    <SelectContentV2>
                      <SelectItemV2 value="all">All</SelectItemV2>
                      <SelectItemV2 value="verified">Verified</SelectItemV2>
                      <SelectItemV2 value="unverified">Unverified</SelectItemV2>
                    </SelectContentV2>
                  </SelectV2>
                </div>
              </th>
            </tr>
          </thead>
          {isLoading ? (
            <TableSkeleton limit={limit} />
          ) : (
            <tbody className="divide-y divide-gray-200">
              {displayData.length > 0 ? (
                displayData.map((entry, index) => (
                  <tr key={entry.user.id} className="transition-colors duration-150 hover:bg-gray-50">
                    <td className="text-foreground px-5 py-[18.5px] whitespace-nowrap">
                      {(page - 1) * limit + index + 1}
                    </td>
                    <td className="text-foreground px-5 py-[18.5px] whitespace-nowrap">{entry.user.name || "-"}</td>
                    <td className="text-foreground px-5 py-[18.5px] whitespace-nowrap">{entry.user.email || "-"}</td>
                    <td className="text-foreground px-5 py-[18.5px] whitespace-nowrap">{formatDate(entry.user.joinDate)}</td>
                    <td className="text-foreground px-5 py-[18.5px] whitespace-nowrap">
                      <span
                        className={
                          entry.user.verified
                            ? "text-[#006609] text-sm"
                            : "text-[#990000] text-sm"
                        }
                      >
                        {entry.user.verified ? "Verified" : "Unverified"}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="text-foreground px-5 py-[18.5px] text-center">
                    No waitlist entries found
                  </td>
                </tr>
              )}
            </tbody>
          )}
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-between gap-4 pb-12 max-lg:flex-col">
          <p className="text-foreground text-sm">
            Page {page} of {totalPages}
          </p>
          <PaginationV2 currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      )}
      </div>
    </div>
  );
}

// Skeleton loading component
const TableSkeleton = ({ limit }: { limit: number }) => (
  <tbody className="divide-y divide-gray-200">
    {[...Array(limit)].map((_, index) => (
      <tr key={index} className="animate-pulse">
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-8 rounded bg-gray-200"></div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-24 rounded bg-gray-200"></div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-32 rounded bg-gray-200"></div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-28 rounded bg-gray-200"></div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-20 rounded bg-gray-200"></div>
        </td>
        <td className="px-4 py-4 whitespace-nowrap">
          <div className="h-4 w-16 rounded bg-gray-200"></div>
        </td>
      </tr>
    ))}
  </tbody>
);