"use client";
import { LazyMotion, domAnimation, m } from "framer-motion";
import Image from "next/image";
import { useTranslations } from "next-intl";

/* ---------------- SHARED VARIANTS ---------------- */

const fade = {
  hidden: { opacity: 0 },
  show: { opacity: 1 },
};

const fadeUp = {
  hidden: { opacity: 0, y: -30 },
  show: { opacity: 1, y: 0 },
};

const fadeDown = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0 },
};

const fadeLeft = {
  hidden: { opacity: 0, x: -50 },
  show: { opacity: 1, x: 0 },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.9 },
  show: { opacity: 1, scale: 1 },
};

const base = { duration: 0.8 };

const BuyPropertySection = () => {
  const t = useTranslations("home");
  return (
    <LazyMotion features={domAnimation}>
      <section
        className="w-full py-16 px-4 sm:px-8 md:px-16 lg:px-20 bg-white rounded-2xl overflow-hidden"
        id="about"
      >
        {/* Main Content Container */}
        <div className="max-w-7xl mx-auto space-y-12 lg:space-y-24">
          <div className="text-center">
            <m.h1
              className="text-3xl md:text-4xl lg:text-4xl font-openSans-semibold text-black mb-6 mx-auto max-w-[610px]"
              variants={fade}
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, ...base }}
            >
              {t("buy_easier")}
            </m.h1>

            <m.p
              className="text-md md:text-lg text-black max-w-[686px] mx-auto"
              variants={fade}
              initial={false}
              animate={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.6, ...base }}
            >
              {t("buy_trade_finance")}
            </m.p>
          </div>

          {/* Property Display with Website UI */}
          <div className="relative flex items-center justify-center">
            {/* Website UI Image */}
            <m.div
              className="relative z-10 rounded-lg overflow-hidden"
              variants={scaleIn}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{
                delay: 0.8,
                ...base,
                type: "spring",
                stiffness: 100,
              }}
            >
              <Image
                src="/images/propex-website-image.png"
                alt="Propex Website Interface"
                width={1041}
                height={559}
                className="w-[1041px] h-auto pointer-events-none max-lg:hidden"
              />
              <Image
                src="/images/propex-website-image.png"
                alt="Propex Website Interface"
                width={1141}
                height={559}
                className="w-full h-auto pointer-events-none lg:hidden"
              />
            </m.div>

            {/* Browse Properties Button (Left Side) */}
            <m.div
              className="absolute left-0 top-[30%] -translate-x-[30%] sm:-translate-x-[20%] lg:-translate-x-[15%] z-10 max-lg:hidden"
              variants={fadeLeft}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: 1.5, ...base }}
              layout={false}
            >
              <div className="flex flex-col items-center">
                <div className="z-20">
                  <m.div
                    className="lg:ml-14"
                    // animate={{ x: [0, 10, 0] }}
                    whileInView={{ opacity: 1 }}
                    initial={{ opacity: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    // transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    <svg
                      width="84"
                      height="61"
                      viewBox="0 0 84 61"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M83.2071 6.79289C83.5976 7.18342 83.5976 7.81658 83.2071 8.20711L76.8431 14.5711C76.4526 14.9616 75.8195 14.9616 75.4289 14.5711C75.0384 14.1805 75.0384 13.5474 75.4289 13.1569L81.0858 7.5L75.4289 1.84315C75.0384 1.45262 75.0384 0.819458 75.4289 0.428932C75.8195 0.0384064 76.4526 0.0384064 76.8431 0.428932L83.2071 6.79289ZM0.00288993 59.924C0.689285 50.9151 5.68425 37.5471 18.3403 26.436C31.014 15.3094 51.305 6.5 82.5 6.5V8.5C51.695 8.5 31.9027 17.1906 19.6597 27.939C7.39908 38.7029 2.64405 51.5849 1.99711 60.076L0.00288993 59.924Z"
                        fill="#0A5F65"
                      />
                    </svg>
                  </m.div>
                  <m.button
                    className="bg-white text-[#0A5F65] border-2 border-[#0A5F65] px-4 py-2 rounded-full shadow-lg transition-all whitespace-nowrap text-sm md:text-sm font-openSans font-semibold"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {t("browse_properties")}
                  </m.button>
                </div>
              </div>
            </m.div>

            {/* Understand the market trends from live transactions */}
            <m.div
              className="absolute top-[9%] right-[5%] md:left-[22%] -translate-y-[40%] z-10"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: 1.7, ...base }}
              layout={false}
            >
              <div className="flex flex-row items-start max-lg:hidden">
                <m.button
                  className="bg-white text-[#0A5F65] border-2 border-[#0A5F65] px-3 py-2 rounded-full shadow-lg transition-all mb-2 whitespace-nowrap text-sm md:text-sm font-openSans font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {t("understand_market_trends")}
                </m.button>
                <m.div
                  className="flex items-center mt-4"
                  // animate={{ y: [0, -10, 0] }}
                  whileInView={{ opacity: 1 }}
                  initial={{ opacity: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  // transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <svg
                    width="129"
                    height="235"
                    viewBox="0 0 129 235"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M120.293 234.707C120.683 235.098 121.317 235.098 121.707 234.707L128.071 228.343C128.462 227.953 128.462 227.319 128.071 226.929C127.681 226.538 127.047 226.538 126.657 226.929L121 232.586L115.343 226.929C114.953 226.538 114.319 226.538 113.929 226.929C113.538 227.319 113.538 227.953 113.929 228.343L120.293 234.707ZM0 2C23.3667 2 53.3276 15.1649 77.4851 50.7492C101.648 86.3419 120 144.373 120 234H122C122 144.127 103.602 85.6581 79.1399 49.6258C54.6724 13.5851 24.1333 0 0 0V2Z"
                      fill="#0A5F65"
                    />
                  </svg>
                </m.div>
              </div>
            </m.div>

            {/* Get market sentiment through data */}
            <m.div
              className="absolute top-[20%] right-[5%] md:-right-[6%] -translate-y-[40%] z-10"
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: 1.7, ...base }}
              layout={false}
            >
              <div className="flex flex-row-reverse items-start max-lg:hidden">
                <m.button
                  className="bg-white text-[#0A5F65] border-2 border-[#0A5F65] px-3 py-2 rounded-full shadow-lg transition-all mb-2 whitespace-nowrap text-sm md:text-sm font-openSans font-semibold"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {t("get_market_sentiment")}
                </m.button>
                <m.div
                  className="flex items-center mt-6"
                  // animate={{ y: [0, -10, 0] }}
                  whileInView={{ opacity: 1 }}
                  initial={{ opacity: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  // transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <svg
                    width="111"
                    height="231"
                    viewBox="0 0 111 231"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M9.22684 230.652C8.86687 231.07 8.2355 231.118 7.81664 230.758L0.991005 224.892C0.572144 224.532 0.524414 223.901 0.884384 223.482C1.24435 223.063 1.87572 223.015 2.29457 223.375L8.36181 228.59L13.5761 222.522C13.9361 222.103 14.5674 222.056 14.9863 222.416C15.4051 222.776 15.4529 223.407 15.0929 223.826L9.22684 230.652ZM111 1.99974C64.2101 1.99974 37.4041 40.2037 22.9771 88.1499C8.56927 136.033 6.68522 193.151 9.46558 229.924L7.47128 230.075C4.67928 193.148 6.56094 135.766 21.0619 87.5737C35.5438 39.4452 62.7897 -0.000259974 111 -0.000259399L111 1.99974Z"
                      fill="#0A5F65"
                    />
                  </svg>
                </m.div>
              </div>
            </m.div>

            {/* Buy Token Button (Bottom Right) */}
            <m.div
              className="absolute bottom-[-5%] md:bottom-[5%] right-[8%] md:-right-[10%] lg:right-[1%] z-10 max-lg:hidden"
              variants={fadeDown}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              transition={{ delay: 1.9, ...base }}
              layout={false}
            >
              <div className="flex items-center flex-col">
                <div className="z-20">
                  <m.button
                    className="bg-white text-[#0A5F65] border-2 border-[#0A5F65] px-3 py-2 rounded-full shadow-lg transition-all text-sm md:text-sm font-openSans font-semibold"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    {t("buy_token")}
                  </m.button>
                </div>
                <div
                  className="mr-10"
                  // animate={{ y: [0, 10, 0] }}
                  // transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <svg
                    width="89"
                    height="55"
                    viewBox="0 0 89 55"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M0.358579 46.2328C-0.0651276 46.5871 -0.121436 47.2177 0.232811 47.6414L6.0056 54.5461C6.35984 54.9698 6.9905 55.0261 7.41421 54.6719C7.83791 54.3176 7.89422 53.687 7.53998 53.2633L2.40861 47.1258L8.54612 41.9944C8.96983 41.6402 9.02614 41.0095 8.67189 40.5858C8.31765 40.1621 7.68699 40.1058 7.26328 40.46L0.358579 46.2328ZM87.0148 0.828659C83.0915 23.3877 68.666 35.2703 51.6684 41.2441C34.6165 47.237 15.0334 47.249 1.08893 46.004L0.911068 47.996C14.9666 49.251 34.8835 49.263 52.3316 43.1309C69.834 36.9797 84.9085 24.6123 88.9852 1.17134L87.0148 0.828659Z"
                      fill="#0A5F65"
                    />
                  </svg>
                </div>
              </div>
            </m.div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
};
export default BuyPropertySection;
