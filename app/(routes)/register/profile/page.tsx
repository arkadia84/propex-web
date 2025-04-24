"use client";
import { useRouter } from 'next/navigation';
import RegisterForm from '@/app/_components/register/RegisterForm';

const ProfilePage = () => {
  const router = useRouter();
  const currentStep = 1;

  const handleNext = () => {
    router.push('/register/role');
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

export default ProfilePage; 