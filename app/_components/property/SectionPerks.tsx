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
      <h2 className="mb-4 text-lg font-semibold">Perks</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {perks.map((perk, i) => {
          if (Number(perk?.maxToken) === 0) return null;
          return (
            <div key={i} className="rounded-xl bg-background-200 p-4 text-center">
              <div className="mb-1 font-semibold">
                {formatNumber(Number(perk?.minToken))}% - {formatNumber(Number(perk?.maxToken))}%
              </div>
              <div className="text-sm text-secondary">{perk.description}</div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SectionPerks;
