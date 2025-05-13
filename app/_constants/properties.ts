import IconSellingFast from '@/app/_assets/svg/IconSellingFast';
export const DUMMY_PROPERTIES = [
  {
    id: 23,
    title: "Villa Ombak Biru",
    location: "Canggu, Indonesia",
    ownership: "Leasehold (20 Years)",
    pricePerToken: 60,
    value: 132000,
    soldPercentage: 75,
    minToken: 10,
    status: { title: "Hot Deal", icon: "🔥" },
    image: ["/images/villa-ombak-biru.png"],
    avatars: ["/images/buyer1.png", "/images/buyer2.png"],
    extraBuyers: 5,
    coordinates: [115.145, -8.65],
    soldAmount: 750,
    totalTokens: 1000,
    type: "resort"
  },
  {
    id: 24,
    title: "Summer Breeze Resort",
    location: "Seminyak, Indonesia",
    ownership: "Freehold",
    pricePerToken: 80,
    value: 200000,
    soldPercentage: 60,
    minToken: 5,
    status: { title: "Selling Fast", icon: "⚡"  },
    image: ["/images/summer-breeze-resort.png"],
    avatars: ["/images/buyer3.png", "/images/buyer1.png"],
    extraBuyers: 3,
    coordinates: [115.162, -8.690],
    soldAmount: 600,
    totalTokens: 1000,
    type: "resort"
  }
]; 