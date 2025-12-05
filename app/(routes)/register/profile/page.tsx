"use client";
import { useRouter, useSearchParams } from 'next/navigation';
import RegisterForm from '@/app/_components/register/RegisterForm';

const ProfilePage = () => {
  const router = useRouter();
  const currentStep = 1;
  const params = useSearchParams();
  const referralCode = params.get("ref");

  const handleNext = () => {
    if (referralCode) {
      router.push(`/register/role?ref=${referralCode}`);
    } else {
      router.push('/register/role');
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

export default ProfilePage; 