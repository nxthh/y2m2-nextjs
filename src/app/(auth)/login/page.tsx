import LoginForm from "@/components/form/auth/LoginForm";
import LoginFormController from "@/components/form/auth/LoginFormController";
import React from "react";

export default function LoginPage() {
  return (
    // <LoginForm/>
    <div className="flex justify-center">
      <LoginFormController />
    </div>
  );
}
