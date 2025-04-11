"use client"
import React, { useState } from 'react';
import Image from 'next/image';
import { FaArrowLeft } from 'react-icons/fa';
import { FiUsers } from 'react-icons/fi';
import IconAbstain from '@/app/_assets/svg/IconAbstain';
import IconChecked from '@/app/_assets/svg/IconChecked';
import IconCross from '@/app/_assets/svg/IconCross';
import { useRouter } from 'next/navigation';

const PropertyProposal = () => {
  const router = useRouter()
  const [voteOption, setVoteOption] = useState<string | null>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Ongoing':
        return 'text-[#222222]'; // Warna kuning untuk Ongoing
      case 'Approved':
        return 'text-[#22C55E]'; // Warna hijau untuk Approved
      case 'Rejected':
        return 'text-[#EF4444]'; // Warna merah untuk Rejected
      default:
        return 'text-gray-500';
    }
  };
  return (
    <div className="min-h-screen bg-[#FFFFFF33]">
      <div className="max-w-[1120px] mx-auto p-6">
        {/* Header dengan Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-black mb-6 border border-[#D9DFDF] text-sm rounded-xl px-[15px] py-[6.5px] cursor-pointer"
        >
          <FaArrowLeft />
          <span className="ml-2.25">Back</span>
        </button>

        <div className='grid grid-cols-1 md:grid-cols-[406px_1fr] lg:grid-cols-[1fr_320px] gap-4 mx-auto'>
          <div>
            {/* Property Card */}
            <div className="rounded-xl border border-[#D9DFDF] p-2 mb-8">
              <div className="flex items-center gap-3">
                <div className="w-[164px] h-[82px] relative">
                  <Image
                    src="/images/villa-ombak-biru.png"
                    alt="Villa Ombak Biru"
                    layout="fill"
                    objectFit="cover"
                    className="rounded-lg"
                  />
                </div>
                <div className="flex-1">
                  <h2 className="font-openSans font-semibold">Villa Ombak Biru</h2>
                  <p className="text-xs text-[#6D6D6D]">House in Canggu, Indonesia | Freehold</p>
                  <div className="flex items-center mt-4">
                    <div className="flex -space-x-2">
                      <Image src="/images/buyer1.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                      <Image src="/images/buyer2.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                      <Image src="/images/buyer3.png" width={24} height={24} alt="Buyer" className="rounded-full border-2 border-white" />
                    </div>
                    <span className="text-xs bg-[#F6FFDC] py-1 px-2 flex gap-1 border border-white rounded-full text-[#222222] font-openSans font-semibold">
                      <FiUsers className="mr-1" /> 250
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Proposal Details */}
            <div className="rounded-xl mb-8">
              <div className="flex items-center mb-4 gap-[10px]">
                <p className="text-sm text-[#6D6D6D]">Proposal by JohnDoe</p>
                <div className='w-2 h-2 bg-[#D9DFDF] rounded-full'></div>
                <span className={`text-sm font-bold ${getStatusColor("Ongoing")}`}>Ongoing</span>
              </div>
              
              <h1 className="text-2xl font-openSans font-semibold mb-6">Increase Rent Price by $12/night</h1>
              
              {/* Proposal Timeline */}
              <div className="grid grid-cols-3 gap-4 mb-8">
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Threshold</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">32 Token</p>
                </div>
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Starts</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">April 10 2025, 23:04 WIB</p>
                </div>
                <div className='bg-[#F7F9FB] rounded-lg py-2 px-3'>
                  <p className="text-xs text-[#6D6D6D] mb-1">Ended</p>
                  <p className="text-[#222222] font-openSans font-semibold text-sm">April 25 2025, 23:04 WIB</p>
                </div>
              </div>
              
              {/* Proposal Content */}
              <div className="space-y-4">
                <p className="text-[#222222] text-sm">
                  Sagittis sodales quis lacinia congue. Volutpat enim massa enim at. Cursus dolor id ac nunc ut eget habitant. Etiam egestas nisi arcu a donec magna et. Fames cursus egestas nunc proin dictumst. Facilisis et risus proin eget sem adipiscing tincidunt pellentesque. Ut pellentesque egestas urna et leo vulputate auctor proin. Duis tincidunt mi scelerisque amet et ultrices amet risus. Dui felis odio faucibus tellus neque fames neque. Dictum varius faucibus nibh malesuada ut netus. Pretium phasellus molestie enim non.
                </p>
                
                <h3 className="font-openSans font-semibold">Initiations</h3>
                <p className="text-[#222222] text-sm">
                  Pretium in massa tempus dignissim. Pretium suscipit amet congue arcu eu id neque. Sed sit sagittis curabitur sodales. Maecenas pulvinar eros nullam vitae eu tincidunt netus urna. Montes pharetra purus neque nuis cursus urna pretium. Cras magna vitae nunc quis malesuada sed. Donec non nec odio at ac. Etiam ut nibh nibh tempus pellentesque semper at sit. Id lectus pharetra mauris nisi ultrices cursus sodales urna mattis. Nec egestas viverra varius lacus. Dictum nullam ante mi massa egestas sed donec tempus.
                </p>
                
                <p className="text-[#222222] text-sm">
                  Egestas eu ultrices libero vitae. Ut nisi mauris eros non purus porta neque dictumst. Sollicitudin in arcu id volutpat ultrices. Et viverra vulputate vitae egestas tristique velit. Tellus et felis faucibus nuis cursus vel consectetur volutpat orci. Ut mauris nam fringilla donec tellus varius hendrerit. Libero mus nunc id quisque. Mauris venenatis nunc ac risus pulvinar dictum pellentesque condimentum interdum. Sed iaculis viverra arcu eleifend pellentesque laculis.
                </p>
                
                <h3 className="font-openSans font-semibold">Motivation</h3>
                <p className="text-[#222222] text-sm">
                  Nisl tortor ornare turpis magna magna sit platea. Neque sagittis id vulputate volutpat eu placerat lectus. Proin et vulputate consectetur vitae diam sapien. In aenean aliauam non suscipit. Tortor nisi malesuada risus amet nullam. Duis nisl sit ullamcorper fringilla id. Nisi eget magna est ullamcorper fermentum mauris velit. Penatibus ultrices netus turpis est auctor tellus aliquet pellentesque scelerisque. Aliquet mauris non ut orci varius libero sagittis tempor neque.
                </p>
              </div>
            </div>
          </div>

          <div className='shadow-xl rounded-xl py-4 px-3 h-[373px]'>
            <div className="flex justify-between items-center py-2 px-3 bg-[#F5F5F4] rounded-lg mb-4">
              <p className="text-sm text-[#6D6D6D]">You Own</p>
              <p className="font-openSans font-semibold text-sm">48 Token <span className="text-[#6D6D6D]">(23.42%)</span></p>
            </div>

            {/* Cast Vote Section */}
            <div className="mb-4">
              <h3 className="font-openSans mb-4">Cast your Vote</h3>
              
              <div className="space-y-3">
                <button 
                  onClick={() => setVoteOption('yes')}
                  className={`w-full py-2 px-3 rounded-xl border gap-2 flex items-center cursor-pointer ${
                    voteOption === 'yes' 
                      ? 'border-[#222222] border-2' 
                      : 'border-[#D9DFDF]'
                  }`}
                >
                  <div className='w-4 h-4'>
                    <IconChecked />
                  </div>
                  <span className="text-sm">Yes, I support this</span>
                </button>
                
                <button 
                  onClick={() => setVoteOption('no')}
                  className={`w-full py-2 px-3 rounded-xl border gap-2 flex items-center cursor-pointer ${
                    voteOption === 'no' 
                      ? 'border-[#222222] border-2' 
                      : 'border-[#D9DFDF]'
                  }`}
                >
                  <div className='w-4 h-4'>
                    <IconCross />
                  </div>
                  <span className="text-sm">No, I don{"'"}t support this</span>
                </button>
                
                <button 
                  onClick={() => setVoteOption('abstain')}
                  className={`w-full py-2 px-3 rounded-xl border gap-2 flex items-center cursor-pointer ${
                    voteOption === 'abstain' 
                      ? 'border-[#222222] border-2' 
                      : 'border-[#D9DFDF]'
                  }`}
                >
                  <div className='w-4 h-4'>
                    <IconAbstain />
                  </div>
                  <span className="text-sm">Abstain</span>
                </button>
              </div>
            </div>
            
            {/* Vote Progress */}
            <div className="flex justify-between items-center mb-1">
              <span className="text-sm text-[#222222]">623 For</span>
              <span className="text-sm text-[#222222]">377 Against</span>
            </div>

            <div className="w-full bg-gray-200 h-[6px] rounded-full flex overflow-hidden mb-4">
              <div className="bg-[#22C55E]" style={{ width: '62.3%' }}></div>
              <div className="bg-[#EF4444]" style={{ width: '37.7%' }}></div>
            </div>

            <button className="w-full bg-[#00272C] text-white font-openSans font-semibold py-3 rounded-lg">
              Vote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyProposal;
