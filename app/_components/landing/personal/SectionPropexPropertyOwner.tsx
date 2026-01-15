"use client";
import { motion } from "framer-motion";
import Image from "next/image";

import IconRegisterList from "@/app/_assets/svg/IconRegisterList";
import IconFundraising from "@/app/_assets/svg/IconFundraising";
import { LINK_LIST_PROPERTY } from "@/app/_config/appConfig";
import IconUseEntities from "@/app/_assets/svg/IconUseEntities";

const SectionPropexPropertyOwners = () => {
  return (
    <section
      className="w-full bg-white py-16 px-4 sm:px-8 md:px-16 lg:px-20 overflow-hidden rounded-2xl"
      id="owners"
    >
      {/* Container */}
      <div className="max-w-[1440px] mx-auto">
        {/* Header */}
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <p className="text-base uppercase tracking-wide text-[#6d6d6d] mb-4">
            PROPEX FOR PROPERTY OWNERS
          </p>
          <h1 className="text-[28px] font-openSans-semibold text-[#00272C] mb-2">
            Sell Your Property Faster and Smarter
          </h1>
          <p className="text-md md:text-base text-[#6d6d6d] max-w-[516px] mx-auto">
            Discover innovative solutions to reach global investors, and get financing in days -- not months.
          </p>
          <motion.button
            className="mt-6 bg-[#00272C] text-white px-[35px] py-[10.5px] rounded-xl shadow-lg hover:bg-[#003740] transition-all font-openSans-semibold cursor-pointer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => window.open(LINK_LIST_PROPERTY, "_blank")}
          >
            List Your Property & Unlock Global Capital
          </motion.button>
        </motion.div>

        {/* Property Image */}
        <div className="relative mt-10 mb-16 flex items-center justify-center">
          <motion.div
            className="relative z-10 overflow-hidden w-[750px] max-md:!w-full h-auto"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{
              delay: 0.8,
              duration: 0.8,
              type: "spring",
              stiffness: 100,
            }}
            viewport={{ once: true }}
          >
            <Image
              src="/images/PropexPropertyOwners.png" // Ganti dengan path gambar interior yang sesuai
              alt="Modern Property Interior"
              width={850}
              height={500}
              className="w-full h-auto object-cover rounded-2xl"
            />
          </motion.div>

          {/* Fundraising Process Tooltip */}
          <motion.div
            className="absolute right-[10%] top-[20%] bg-[#FFFFFF80] shadow-lg rounded-xl p-4 w-[300px] z-20 card-propex-property-owners max-md:hidden"
            initial={{ opacity: 0, y: -30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{
              delay: 1.2,
              duration: 0.8,
              ease: "easeOut",
            }}
            viewport={{ once: true }}
          >
            <div className="flex items-start gap-3 relative">
              <div className="flex-shrink-0 mt-1 absolute right-0 -top-[60%]">
                <div className="w-14 h-14 flex items-center justify-center rounded-md">
                  <IconFundraising />
                </div>
              </div>
              <div>
                <h3
                  className={`text-lg font-plusJakartaSans font-bold text-[#00272C] mb-1`}
                >
                  Innovative Financing
                </h3>
                <p className="text-sm text-[#555555]">
                  Increase your global outreach for liquidity and get more exit options.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Register & List Properties Tooltip */}
          <motion.div
            className="absolute left-[10%] top-[20%] bg-[#FFFFFF80] shadow-lg rounded-xl p-4 w-[350px] z-20 card-propex-property-owners max-md:hidden"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{
              delay: 1.4,
              duration: 0.8,
              ease: "easeOut",
            }}
            viewport={{ once: true }}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className="w-14 h-14 rounded-md flex items-center justify-center">
                  <IconRegisterList />
                </div>
              </div>
              <div>
                <h3
                  className={`text-lg font-plusJakartaSans font-bold text-[#00272C] mb-1`}
                >
                  Register & List Properties
                </h3>
                <p className="text-sm text-[#555555]">
                  Easily onboard and tokenize your lease to reach global crypto holders.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Register & List Properties Tooltip */}
          <motion.div
            className="absolute left-1/2 transform -translate-x-1/2 bottom-0 bg-[#FFFFFF80] shadow-lg rounded-xl p-4 w-[350px] z-20 card-propex-property-owners max-md:hidden"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{
              delay: 1.4,
              duration: 0.8,
              ease: "easeOut",
            }}
            viewport={{ once: true }}
          >
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0 mt-1">
                <div className="w-14 h-14 rounded-md flex items-center justify-center">
                  <IconUseEntities />
                </div>
              </div>
              <div>
                <h3
                  className={`text-lg font-plusJakartaSans font-bold text-[#00272C] mb-1`}
                >
                  Use Entities to Sell Easily
                </h3>
                <p className="text-sm text-[#555555]">
                  Optimize your taxation, ease the management and inheritance transfer while getting liabilities protection.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default SectionPropexPropertyOwners;
