"use client";

import { VerificationForm } from "@/components/form/auth";
import { Header } from "@/layouts/auth";

const Verification: React.FC = () => {
  return (
    <div className="flex flex-col gap-4 w-11/12 max-w-lg">
      <Header
        title="OTP Verification"
        description="Enter the verification code sent to your mobile number."
      />

      <VerificationForm />
    </div>
  );
};

export default Verification;
