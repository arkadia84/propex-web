import { Metadata } from "next"
import RegisterForm from "@/app/_components/register/RegisterForm"

export const metadata: Metadata = {
  title: "Register - Propex",
  description: "Create your account on Propex",
}

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen mx-auto container pt-6">
      <RegisterForm />
    </div>
  )
} 