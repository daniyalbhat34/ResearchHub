"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { FlaskConical, LoaderCircle } from "lucide-react";

import { Button } from "../../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGoogleLogin() {
    setIsLoading(true);
    setError("");

    try {
      await signIn("google", {
        callbackUrl: "/dashboard",
      });
    } catch {
      setError("Could not start Google sign-in. Please try again.");
      setIsLoading(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      {/* Branding panel, visible on larger screens */}
      <section className="hidden flex-col justify-between bg-violet-700 p-12 text-white lg:flex">
        <div className="flex items-center gap-3 text-2xl font-bold">
          <FlaskConical className="size-9" />
          <span>ResearchHub</span>
        </div>

        <div className="max-w-lg space-y-6">
          <h1 className="text-4xl font-bold leading-tight">
            Your research.
            <br />
            Connected in one workspace.
          </h1>

          <p className="text-lg leading-relaxed text-violet-100">
            Organize projects, collaborate with your lab, track experiments, and
            reserve equipment.
          </p>
        </div>

        <p className="text-sm text-violet-200">
          Built for university research teams.
        </p>
      </section>

      {/* Login panel */}
      <section className="flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-center gap-2 text-xl font-bold lg:hidden">
            <FlaskConical className="size-7 text-violet-600" />
            <span>ResearchHub</span>
          </div>

          <Card>
            <CardHeader className="space-y-2 text-center">
              <CardTitle className="text-2xl">Welcome to ResearchHub</CardTitle>

              <CardDescription>
                Sign in with your invited Google account to access your research
                workspace.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-5">
              <Button
                type="button"
                variant="outline"
                className="h-11 w-full gap-3"
                onClick={handleGoogleLogin}
                disabled={isLoading}
              >
                {isLoading ? (
                  <LoaderCircle
                    className="size-5 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <svg
                    viewBox="0 0 48 48"
                    className="size-5"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C44.4 38.03 46.98 31.86 46.98 24.55Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.87 23.87 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                )}

                {isLoading ? "Connecting to Google..." : "Continue with Google"}
              </Button>

              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}

              <p className="text-center text-sm text-muted-foreground">
                Access is by invitation only. Contact your lab administrator if
                you need an invitation.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    </main>
  );
}
