"use client";
import RegisterForm from '@/app/_components/register/RegisterForm';
import { useRouter } from 'next/navigation';

const RolePage = () => {
  const router = useRouter();
  const currentStep = 2;

  const handleNext = () => {
    router.push('/register/kyc');
  };

  const handlePrevious = () => {
    router.push('/register/profile');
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