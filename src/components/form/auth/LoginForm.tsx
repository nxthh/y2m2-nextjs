"use client";

import { useForm } from "react-hook-form";

interface LoginRequestType {
  email: string;
  password: string;
}

export default function LoginForm() {
  const { register, handleSubmit } = useForm<LoginRequestType>({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onHandleLoginForm = async (loginData: LoginRequestType) => {
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      if (response.ok) {
        const responseData = await response.json();
        console.log("Login response:", responseData);
        return responseData;
      }

      const errorData = await response.json();
      console.error("Login failed:", errorData);
    } catch (error) {
      console.error("Login request failed:", error);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6 space-y-1.5">
        <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Login
        </h3>
        <p className="text-sm text-zinc-500">
          Enter your email and password to log in to your account.
        </p>
      </div>

      <form
        action=""
        className="space-y-4"
        onSubmit={handleSubmit(onHandleLoginForm)}
      >
        <div className="space-y-2">
          <label
            htmlFor="email"
            className="text-sm font-medium leading-none text-zinc-950 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="example@mail.com"
            className="flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("email", { required: true })}
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="password"
            className="text-sm font-medium leading-none text-zinc-950 peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            className="flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
            {...register("password", { required: true })}
          />
        </div>

        <button
          type="submit"
          className="inline-flex h-9 w-full items-center justify-center rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-zinc-50 shadow transition-colors hover:bg-zinc-900/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:pointer-events-none disabled:opacity-50"
        >
          Login
        </button>
      </form>
    </div>
  );
}
