"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/Button";
import { InputField } from "@/components/ui/Field";
import { useAuth } from "@/context/AuthContext";
import { DEMO_CREDENTIALS } from "@/lib/constants";
import { validateLoginForm, type LoginFormErrors } from "@/lib/validation";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<LoginFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const validationErrors = validateLoginForm({ email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    const result = await login(email, password);
    setIsSubmitting(false);

    if (!result.success) {
      setFormError(result.error ?? "Unable to sign in.");
      return;
    }

    router.push("/dashboard");
  };

  const fillDemoCredentials = () => {
    setEmail(DEMO_CREDENTIALS.email);
    setPassword(DEMO_CREDENTIALS.password);
    setErrors({});
    setFormError(null);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      data-testid="login-form"
      className="flex flex-col gap-4"
    >
      <InputField
        id="email"
        name="email"
        type="email"
        label="Email"
        autoComplete="username"
        placeholder="you@company.com"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        error={errors.email}
        data-testid="login-email-input"
      />
      <InputField
        id="password"
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        placeholder="••••••••"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        error={errors.password}
        data-testid="login-password-input"
      />

      {formError && (
        <p
          role="alert"
          data-testid="login-error"
          className="text-sm text-red-600 dark:text-red-400"
        >
          {formError}
        </p>
      )}

      <Button type="submit" disabled={isSubmitting} data-testid="login-submit" className="mt-2">
        {isSubmitting ? "Signing in…" : "Sign in"}
      </Button>

      <div className="rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
        Demo credentials: <strong>{DEMO_CREDENTIALS.email}</strong> /{" "}
        <strong>{DEMO_CREDENTIALS.password}</strong>
        {" · "}
        <button
          type="button"
          onClick={fillDemoCredentials}
          data-testid="fill-demo-credentials"
          className="font-medium text-indigo-600 underline-offset-2 hover:underline dark:text-indigo-400"
        >
          Autofill
        </button>
      </div>
    </form>
  );
}
