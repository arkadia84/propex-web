import { Button } from "../Button";
import { CopyIcon, LinkIcon, ShareIcon } from "../Icons";

export function ReferralHeader() {
  return (
    <div
      style={{
        boxShadow: "14px 27px 45px 4px #7090B033",
      }}
      className="w-full space-y-6 rounded-[14px] bg-white px-5 py-6"
    >
      <div className="space-y-2">
        <h1 className="text-2xl leading-[135%] font-semibold">Referral</h1>
        <p className="text-secondary leading-[135%]">
          Share your referral link and earn 5% commission from every transaction made by your
          referrals.
        </p>
      </div>

      <div className="border-border-300 flex justify-between rounded-2xl border p-4 max-lg:flex-col gap-4 lg:items-end">
        <div className="space-y-3">
          <h2 className="text-foreground-100 text-sm">Referral Code</h2>
          <div className="flex items-center gap-3">
            <p className="text-foreground-100 text-2xl font-semibold">123456</p>
            <Button
              variant="outline"
              className="flex max-w-[94px] items-center justify-center gap-2 rounded-xl hover:text-white"
            >
              <CopyIcon className="h-4 w-4" /> Copy
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="border-border-400 flex h-10 lg:w-[486px] max-w-[486px] items-center gap-4 overflow-hidden rounded-xl border lg:pr-4">
            <div className="bg-background-600 flex h-full w-fit items-center justify-center gap-2 rounded-r-xl px-4 lg:px-3 text-black">
              <LinkIcon />
              <span className="mb-1 text-sm leading-0 font-semibold max-lg:hidden">propex.app/</span>
            </div>
            <span className="text-sm max-lg:hidden">signup?c=1234567890</span>
          </div>
          <Button
            variant="outline"
            className="flex max-w-[94px] items-center justify-center gap-2 rounded-xl hover:text-white"
          >
            <CopyIcon className="h-4.5 w-4.5" />
          </Button>
          <Button
            variant="outline"
            className="flex max-w-[94px] items-center justify-center gap-2 rounded-xl hover:text-white"
          >
            <ShareIcon className="h-4.5 w-4.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
