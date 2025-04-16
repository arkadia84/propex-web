import React from "react";

const perks = [
  {
    range: "60-100 Token",
    desc: "Free 1 night rental at anytime. Book max 1 month before visit",
  },
  {
    range: "101-400 Token",
    desc: "Free 10 night rental at anytime. Book max 1 month before visit",
  },
  {
    range: "401-1000 Token",
    desc: "Free 50 night rental at anytime. Book max 1 month before visit",
  },
];

export default function SectionPerks() {
  return (
    <section>
      <h2 className="font-semibold text-lg mb-4">Perks</h2>
      <div className="flex flex-wrap gap-4">
        {perks.map((perk, i) => (
          <div
            key={i}
            className="bg-[#F2F2F280] rounded-xl p-4 max-w-[194px] text-center flex-1"
          >
            <div className="font-semibold mb-1">{perk.range}</div>
            <div className="text-[#6D6D6D] text-sm">{perk.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}
