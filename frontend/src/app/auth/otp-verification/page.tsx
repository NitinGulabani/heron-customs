"use client";

import { Suspense } from "react";

import { OtpVerificationForm } from "@/components/form/auth";

const OtpVerification: React.FC = () => {
  return (
    <Suspense fallback={null}>
      <OtpVerificationForm />
    </Suspense>
  );
};

export default OtpVerification;
