import { formatNumber } from "@/app/_helpers";
import { Perk } from "@/app/_types/property";
import { PerkProperty } from "@/app/_types/property-owner-listing";
import React, { FC } from "react";

interface ISectionPerks {
  perks: Perk[] | PerkProperty[];
}

const SectionPerks: FC<ISectionPerks> = ({ perks }) => {
  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Perks</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {perks.map((perk, i) => (
          <div
            key={i}
            className="bg-[#F2F2F280] rounded-xl p-4 text-center"
          >
            <div className="font-semibold mb-1">
              {formatNumber(Number(perk?.minToken))}% - {formatNumber(Number(perk?.maxToken))}%
            </div>
            <div className="text-[#6D6D6D] text-sm">
              {perk.description}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default SectionPerks;
