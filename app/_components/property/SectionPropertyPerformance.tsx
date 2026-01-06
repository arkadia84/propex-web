import { PropertyPerformance } from "@/app/_types/property-owner-listing";
import { FC } from "react";

import { IconInfo } from "@/app/_assets/svg/IconInfo";
import { formatNumber } from "@/app/_helpers";

interface ISectionPropertyPerformance {
  propertyPerformance: PropertyPerformance;
}
const SectionPropertyPerformance: FC<ISectionPropertyPerformance> = ({ propertyPerformance }) => {
  return (
    <section>
      <h2 className="mb-4 text-lg font-semibold">Property Performance</h2>
      <div className="gap-4 space-y-3 rounded-lg bg-background-200 p-3">
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Average Daily Rate (ADR)</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            ${formatNumber(propertyPerformance.averageDailyRate)}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Occupance Rate</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            {propertyPerformance.occupanceRate}%
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Past APY</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            {propertyPerformance.pastAPY}%
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Gross Rental Income</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            ${formatNumber(propertyPerformance.grossRentalIncome)}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Net Operating Income</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            ${formatNumber(propertyPerformance.netOperatingIncome)}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div className="font-openSans font-regular text-xs lg:text-sm">Expenses Annual</div>
          <div className="font-openSans text-xs lg:text-sm font-semibold">
            ${formatNumber(propertyPerformance.expensesAnnual)}
          </div>
        </div>
      </div>
      <div className="font-openSans font-regular mt-4 inline-flex items-start gap-1 text-[10px] text-[#898989]">
        <IconInfo />
        <span>
          All figures are historical, unaudited, and subject to seasonal fluctuations. Not financial
          advice
        </span>
      </div>
    </section>
  );
};

export default SectionPropertyPerformance;
