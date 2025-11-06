export type RegisterStep = {
  id: number
  name: string
  status: "complete" | "current" | "upcoming"
  link: string
}

export const getStepStatus = (currentPath: string): RegisterStep[] => {
  const baseSteps = [
    { id: 1, name: "Create your Profile", link: "/register/profile" },
    { id: 2, name: "Select your Role", link: "/register/role" },
    // { id: 3, name: "KYC", link: "/register/kyc" },
  ];

  return baseSteps.map((step) => {
    // Find current step index
    const currentStepIndex = baseSteps.findIndex(s => s.link === currentPath);
    
    if (step.id < currentStepIndex + 1) {
      return { ...step, status: "complete" as const };
    } else if (step.id === currentStepIndex + 1) {
      return { ...step, status: "current" as const };
    } else {
      return { ...step, status: "upcoming" as const };
    }
  });
};