import { Perk } from "@/app/_types/property";
import { PerkProperty } from "@/app/_types/property-owner-listing";
import React, { FC } from "react";

interface ISectionPerks { perks: Perk[] | PerkProperty[] }

const SectionPerks:FC<ISectionPerks> = ({ perks }) => {
  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Perks</h2>
      <div className="flex flex-wrap gap-4">
        {perks.map((perk, i) => (
          <div
            key={i}
            className="bg-[#F2F2F280] rounded-xl p-4 max-w-[194px] text-center flex-1"
          >
            <div className="font-semibold mb-1">{perk.minToken} - {perk.maxToken}</div>
            <div className="text-[#6D6D6D] text-sm">{perk.description}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default SectionPerks;
