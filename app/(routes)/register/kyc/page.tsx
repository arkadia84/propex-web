"use client";
import RegisterForm from "@/app/_components/register/RegisterForm";
import { getInfo } from "@/app/_services/auth";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useGlobalContext } from "@/app/_providers/GlobalContextProvider";

const KYCPage = () => {
  const { state, dispatch } = useGlobalContext();
  const router = useRouter();
  const currentStep = 3;
  const params = useSearchParams();
  const referralCode = params.get("ref");
  
  const handleNext = () => {
    // Check user role and redirect accordingly
    const userRole = localStorage.getItem("userRole"); // This should come from your auth state
    if (userRole === "business_owner") {
      router.push("/property-owner/listings");
    } else {
      router.push("/home");
    }
  };

  const handlePrevious = () => {
    if (referralCode) {
      router.push(`/register/role?ref=${referralCode}`);
    } else {
      router.push("/register/role");
    }
  };

  useEffect(() => {
    getInfo()
      .then((res) => {
        dispatch({
          user: res.data,
        });
      })
      .catch((err) => {
        console.log(err);
      });
  }, [state.token]);

  return (
    <div className="relative container mx-auto min-h-screen pt-6">
      <RegisterForm currentStep={currentStep} onNext={handleNext} onPrevious={handlePrevious} />
    </div>
  );
};

export default KYCPage;
