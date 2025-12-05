"use client";
import RegisterForm from '@/app/_components/register/RegisterForm';
import { useRouter, useSearchParams } from 'next/navigation';

const RolePage = () => {
  const router = useRouter();
  const currentStep = 2;
  const params = useSearchParams();
  const referralCode = params.get("ref");

  const handleNext = () => {
    if (referralCode) {
      router.push(`/register/kyc?ref=${referralCode}`);
    } else {
      router.push('/register/kyc');
    }
  };

  const handlePrevious = () => {
    if (referralCode) {
      router.push(`/register/profile?ref=${referralCode}`);
    } else {
      router.push('/register/profile');
    }
  };

  return (
    <div className="relative min-h-screen mx-auto container pt-6">
      <RegisterForm
        currentStep={currentStep}
        onNext={handleNext}
        onPrevious={handlePrevious}
      />
    </div>
  );
};

export default RolePage; 