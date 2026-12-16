"use client";

import * as React from "react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import { Slot } from "@radix-ui/react-slot";
import * as LabelPrimitive from "@radix-ui/react-label";
import { cva, type VariantProps } from "class-variance-authority";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Info,
  Loader2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/neon/auth-client";
import { checkAccountExists } from "@/lib/neon/account-actions";

/* =========================================================================
   Typewriter
   ========================================================================= */
export interface TypewriterProps {
  text: string | string[];
  speed?: number;
  cursor?: string;
  loop?: boolean;
  deleteSpeed?: number;
  delay?: number;
  className?: string;
}

export function Typewriter({
  text,
  speed = 100,
  cursor = "|",
  loop = false,
  deleteSpeed = 50,
  delay = 1500,
  className,
}: TypewriterProps) {
  const [displayText, setDisplayText] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [textArrayIndex, setTextArrayIndex] = useState(0);

  const textArray = Array.isArray(text) ? text : [text];
  const currentText = textArray[textArrayIndex] || "";
  const textCount = textArray.length;

  useEffect(() => {
    if (!currentText) return;

    const isTypingDone = !isDeleting && currentIndex >= currentText.length;
    if (isTypingDone && !loop) return;

    const timeout = setTimeout(
      () => {
        if (!isDeleting) {
          if (currentIndex < currentText.length) {
            setDisplayText((prev) => prev + currentText[currentIndex]);
            setCurrentIndex((prev) => prev + 1);
          } else {
            setIsDeleting(true);
          }
        } else if (displayText.length > 0) {
          setDisplayText((prev) => prev.slice(0, -1));
        } else {
          setIsDeleting(false);
          setCurrentIndex(0);
          setTextArrayIndex((prev) => (prev + 1) % textCount);
        }
      },
      isTypingDone ? delay : isDeleting ? deleteSpeed : speed
    );

    return () => clearTimeout(timeout);
  }, [
    currentIndex,
    isDeleting,
    currentText,
    loop,
    speed,
    deleteSpeed,
    delay,
    displayText,
    textCount,
  ]);

  return (
    <span className={className}>
      {displayText}
      <span className="animate-pulse" aria-hidden="true">
        {cursor}
      </span>
    </span>
  );
}

/* =========================================================================
   Primitives (shadcn-style, harmonised with the Midnight Cobalt & Cyan auth visuals)
   Ice Porcelain #F4F8FF · Midnight Ink #07142B · Royal Cobalt #062E8F · Electric Cyan #0284C7
   ========================================================================= */
const labelVariants = cva(
  "text-[13.5px] font-bold leading-none text-[#07142B] peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
);

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
));
Label.displayName = LabelPrimitive.Root.displayName;

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B46B5] focus-visible:ring-offset-2 focus-visible:ring-offset-white active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-gradient-to-r from-[#062E8F] via-[#0B46B5] to-[#0284C7] text-white shadow-md shadow-[#062E8F]/30 hover:from-[#042370] hover:via-[#083896] hover:to-[#0369A1] hover:shadow-lg hover:shadow-[#062E8F]/35 hover:-translate-y-px",
        outline:
          "border-[1.5px] border-[#0B2358]/30 bg-white text-[#07142B] font-semibold shadow-xs hover:border-[#0B46B5]/65 hover:bg-[#EFF6FF] hover:-translate-y-px",
        ghost:
          "text-[#07142B]/90 font-semibold hover:bg-white/90 hover:text-[#062E8F]",
        link: "h-auto px-0 text-[#0734A6] font-bold underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        default: "h-11 px-4",
        sm: "h-9 px-3",
        lg: "h-12 px-6",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border-[1.5px] border-[#0B2358]/32 bg-white px-3.5 text-sm font-medium text-[#07142B] shadow-xs transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-[#0B1E42]/55 hover:border-[#0B3B99]/55 focus-visible:border-[#0B46B5] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0284C7]/20 aria-[invalid=true]:border-rose-600 aria-[invalid=true]:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60",
        className
      )}
      ref={ref}
      {...props}
    />
  )
);
Input.displayName = "Input";

export interface PasswordInputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  ({ className, label, hint, id: idProp, ...props }, ref) => {
    const generatedId = useId();
    const id = idProp ?? generatedId;
    const hintId = `${id}-hint`;
    const [showPassword, setShowPassword] = useState(false);

    return (
      <div className="grid w-full items-center gap-2">
        {label && <Label htmlFor={id}>{label}</Label>}
        <div className="relative">
          <Input
            id={id}
            type={showPassword ? "text" : "password"}
            className={cn("pe-11", className)}
            aria-describedby={hint ? hintId : undefined}
            ref={ref}
            {...props}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute inset-y-0 end-0 flex h-full w-11 items-center justify-center rounded-e-xl text-[#0B1E42]/75 transition-colors hover:text-[#0734A6] focus-visible:text-[#0734A6] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
        {hint && (
          <p id={hintId} className="text-xs font-medium text-[#0B1E42]/75">
            {hint}
          </p>
        )}
      </div>
    );
  }
);
PasswordInput.displayName = "PasswordInput";

/* =========================================================================
   Auth helpers
   ========================================================================= */
export type AuthMode = "sign-in" | "sign-up";

type NoticeTone = "info" | "success" | "error";
interface Notice {
  tone: NoticeTone;
  text: string;
}

const MIN_PASSWORD_LENGTH = 8;

const ERROR_COPY: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "That password doesn't match this email. Try again.",
  INVALID_PASSWORD: "That password doesn't match this email. Try again.",
  INVALID_EMAIL: "Enter a valid email address.",
  USER_ALREADY_EXISTS: "An account with this email already exists. Sign in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL:
    "An account with this email already exists. Sign in instead.",
  PASSWORD_TOO_SHORT: `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
  PASSWORD_TOO_LONG: "That password is too long. Use 128 characters or fewer.",
  EMAIL_NOT_VERIFIED: "Verify your email first. Check your inbox for the link.",
  TOO_MANY_REQUESTS: "Too many attempts. Wait a minute, then try again.",
};

interface AuthErrorShape {
  code?: string;
  message?: string;
  status?: number;
  error?: { code?: string; message?: string };
}

function getAuthErrorCode(err: unknown): string | undefined {
  const e = err as AuthErrorShape | undefined;
  return e?.error?.code ?? e?.code;
}

function getAuthErrorMessage(err: unknown, fallback: string): string {
  const e = err as AuthErrorShape | undefined;
  const code = getAuthErrorCode(err);
  if (code && ERROR_COPY[code]) return ERROR_COPY[code];
  if (e?.status === 429) return ERROR_COPY.TOO_MANY_REQUESTS;
  return e?.error?.message || e?.message || fallback;
}

/** Better Auth clients either throw or resolve `{ data, error }`; normalise to throw. */
async function runAuthCall<T>(call: Promise<T>): Promise<T> {
  const result = await call;
  const maybeError = (result as { error?: unknown } | null)?.error;
  if (maybeError) throw maybeError;
  return result;
}

const DEFAULT_AUTH_REDIRECT = "/onboarding";

function getSafeRedirect(target: string | undefined): string {
  if (
    !target ||
    !target.startsWith("/") ||
    target.startsWith("//") ||
    target.startsWith("/sign-in") ||
    target.startsWith("/sign-up")
  ) {
    return DEFAULT_AUTH_REDIRECT;
  }
  return target;
}

function NoticeBanner({ notice }: { notice: Notice }) {
  const Icon =
    notice.tone === "success"
      ? CheckCircle2
      : notice.tone === "error"
        ? AlertCircle
        : Info;

  return (
    <div
      role={notice.tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] font-medium leading-snug",
        notice.tone === "success" &&
          "border-[#0284C7]/30 bg-[#E0F2FE] text-[#073466]",
        notice.tone === "info" &&
          "border-[#0B46B5]/25 bg-[#DBEAFE]/80 text-[#0B2A6B]",
        notice.tone === "error" && "border-rose-300 bg-rose-50 text-rose-900"
      )}
    >
      <Icon className="mt-px size-4 shrink-0" aria-hidden="true" />
      <p>{notice.text}</p>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.56c2.08-1.92 3.28-4.74 3.28-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.77c-.98.66-2.23 1.06-3.72 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.13-1.44.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.45 1.18 4.94l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15A10.56 10.56 0 0 0 12 1 11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38Z"
      />
    </svg>
  );
}

/* =========================================================================
   Forms
   ========================================================================= */
interface FormSharedProps {
  email: string;
  onEmailChange: (value: string) => void;
  notice: Notice | null;
  setNotice: (notice: Notice | null) => void;
  switchMode: (mode: AuthMode, options?: { email?: string; notice?: Notice }) => void;
  redirectTo: string;
}

function SignInForm({
  email,
  onEmailChange,
  notice,
  setNotice,
  switchMode,
  redirectTo,
}: FormSharedProps) {
  const [isPending, startTransition] = useTransition();
  const [password, setPassword] = useState("");

  const handleSignIn = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    const normalizedEmail = email.trim().toLowerCase();

    startTransition(async () => {
      // 1. New visitors are sent to registration before they can sign in.
      const { exists } = await checkAccountExists(normalizedEmail);
      if (exists === false) {
        switchMode("sign-up", {
          email: normalizedEmail,
          notice: {
            tone: "info",
            text: "No Jovix account uses this email yet. Create your account first, then sign in.",
          },
        });
        return;
      }

      // 2. Existing account: authenticate against Neon Auth.
      try {
        await runAuthCall(
          authClient.signIn.email({ email: normalizedEmail, password })
        );
        // Sync signed-in user into Neon `public.user_profiles` under RLS.
        await fetch("/api/auth/sync", { method: "POST" }).catch(() => undefined);
        // Full document navigation guarantees the newly minted HttpOnly auth cookies
        // are sent cleanly to `proxy.ts` and `/onboarding` without stale RSC Router Cache.
        window.location.assign(redirectTo);
      } catch (err) {
        setNotice({
          tone: "error",
          text: getAuthErrorMessage(err, "Sign-in failed. Try again in a moment."),
        });
      }
    });
  };

  return (
    <form onSubmit={handleSignIn} autoComplete="on" className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#07142B]">
          Sign in to Jovix
        </h1>
        <p className="text-sm font-medium text-[#0B1E42]/80">
          Pick up your dashboards, alerts and copilot threads where you left them.
        </p>
      </div>

      {notice && <NoticeBanner notice={notice} />}

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="signin-email">Work email</Label>
          <Input
            id="signin-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
            aria-invalid={notice?.tone === "error" ? true : undefined}
          />
        </div>
        <PasswordInput
          id="signin-password"
          name="password"
          label="Password"
          required
          autoComplete="current-password"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          aria-invalid={notice?.tone === "error" ? true : undefined}
        />
        <Button type="submit" className="mt-1 w-full" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {isPending ? "Signing in" : "Sign in"}
        </Button>
      </div>
    </form>
  );
}

function SignUpForm({
  email,
  onEmailChange,
  notice,
  setNotice,
  switchMode,
}: FormSharedProps) {
  const [isPending, startTransition] = useTransition();
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const handleSignUp = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    setPasswordError(null);

    if (password.length < MIN_PASSWORD_LENGTH) {
      setPasswordError(ERROR_COPY.PASSWORD_TOO_SHORT);
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    startTransition(async () => {
      // 1. Email already registered: send them to sign in instead.
      const { exists } = await checkAccountExists(normalizedEmail);
      if (exists === true) {
        switchMode("sign-in", {
          email: normalizedEmail,
          notice: {
            tone: "info",
            text: "This email already has a Jovix account. Sign in with your password.",
          },
        });
        return;
      }

      // 2. Create the user in Neon Auth (stored in neon_auth.user).
      try {
        await runAuthCall(
          authClient.signUp.email({
            name: name.trim(),
            email: normalizedEmail,
            password,
          })
        );

        // 2b. Immediately persist the new account into Neon `public.user_profiles` under RLS
        //     before closing the temporary registration session.
        await fetch("/api/auth/sync", { method: "POST" }).catch(() => undefined);

        // 3. Registration comes first, sign-in second: close the auto-created session
        //    and hand the user to the sign-in form with their email filled in.
        try {
          await authClient.signOut();
        } catch {
          // No session was created (e.g. email verification on): nothing to close.
        }

        switchMode("sign-in", {
          email: normalizedEmail,
          notice: {
            tone: "success",
            text: "Account created. Sign in with your new password to open Jovix.",
          },
        });
      } catch (err) {
        const code = getAuthErrorCode(err);
        if (code === "USER_ALREADY_EXISTS" || code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
          switchMode("sign-in", {
            email: normalizedEmail,
            notice: { tone: "info", text: ERROR_COPY.USER_ALREADY_EXISTS },
          });
          return;
        }
        setNotice({
          tone: "error",
          text: getAuthErrorMessage(err, "We couldn't create your account. Try again."),
        });
      }
    });
  };

  return (
    <form onSubmit={handleSignUp} autoComplete="on" className="flex flex-col gap-7">
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#07142B]">
          Create your Jovix account
        </h1>
        <p className="text-sm font-medium text-[#0B1E42]/80">
          One account for your dashboards and the AI copilot. Sign in right after.
        </p>
      </div>

      {notice && <NoticeBanner notice={notice} />}

      <div className="grid gap-4">
        <div className="grid gap-2">
          <Label htmlFor="signup-name">Full name</Label>
          <Input
            id="signup-name"
            name="name"
            type="text"
            placeholder="Alex Morgan"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signup-email">Work email</Label>
          <Input
            id="signup-email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => onEmailChange(e.target.value)}
          />
        </div>
        <div className="grid gap-1.5">
          <PasswordInput
            id="signup-password"
            name="password"
            label="Password"
            required
            minLength={MIN_PASSWORD_LENGTH}
            autoComplete="new-password"
            placeholder="Create a password"
            hint={passwordError ? undefined : `At least ${MIN_PASSWORD_LENGTH} characters.`}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (passwordError) setPasswordError(null);
            }}
            aria-invalid={passwordError ? true : undefined}
          />
          {passwordError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {passwordError}
            </p>
          )}
        </div>
        <Button type="submit" className="mt-1 w-full" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden="true" />}
          {isPending ? "Creating account" : "Create account"}
        </Button>
      </div>
    </form>
  );
}

/* =========================================================================
   Container
   ========================================================================= */
function AuthFormContainer({
  mode,
  email,
  onEmailChange,
  notice,
  setNotice,
  switchMode,
  redirectTo,
}: FormSharedProps & { mode: AuthMode }) {
  const [isGooglePending, setIsGooglePending] = useState(false);
  const isSignIn = mode === "sign-in";

  const handleGoogle = async () => {
    setNotice(null);
    setIsGooglePending(true);
    try {
      await runAuthCall(
        authClient.signIn.social({
          provider: "google",
          callbackURL: `${window.location.origin}${redirectTo}`,
        })
      );
    } catch (err) {
      setIsGooglePending(false);
      setNotice({
        tone: "error",
        text: getAuthErrorMessage(
          err,
          "Google sign-in isn't available right now. Use your email instead."
        ),
      });
    }
  };

  const sharedProps = { email, onEmailChange, notice, setNotice, switchMode, redirectTo };

  return (
    <div className="mx-auto grid w-full max-w-[380px] gap-6">
      {isSignIn ? <SignInForm {...sharedProps} /> : <SignUpForm {...sharedProps} />}

      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#0B1E42]/70">
        <span className="h-px flex-1 bg-[#0B2358]/20" aria-hidden="true" />
        <span>Or continue with</span>
        <span className="h-px flex-1 bg-[#0B2358]/20" aria-hidden="true" />
      </div>

      <Button
        variant="outline"
        type="button"
        onClick={handleGoogle}
        disabled={isGooglePending}
        className="w-full"
      >
        {isGooglePending ? (
          <Loader2 className="animate-spin" aria-hidden="true" />
        ) : (
          <GoogleIcon />
        )}
        Continue with Google
      </Button>

      <p className="text-center text-sm font-medium text-[#0B1E42]/82">
        {isSignIn ? "New to Jovix?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => switchMode(isSignIn ? "sign-up" : "sign-in", { email })}
          className="inline-flex min-h-11 items-center font-bold text-[#0734A6] underline-offset-4 transition-colors hover:text-[#04216B] hover:underline focus-visible:outline-none focus-visible:underline"
        >
          {isSignIn ? "Create an account" : "Sign in"}
        </button>
      </p>
    </div>
  );
}

/* =========================================================================
   AuthUI
   ========================================================================= */
interface AuthContentProps {
  image?: { src: string; alt: string };
  quote?: { text: string; author: string };
}

export interface AuthUIProps {
  initialMode?: AuthMode;
  initialEmail?: string;
  redirectTo?: string;
  signInContent?: AuthContentProps;
  signUpContent?: AuthContentProps;
}

const defaultSignInContent = {
  image: {
    src: "/images/auth-sign-in.avif",
    alt: "Jovix workspace visual for sign in",
  },
  quote: {
    text: "Your numbers kept moving while you were away. Jovix kept count.",
    author: "Jovix AI",
  },
};

const defaultSignUpContent = {
  image: {
    src: "/images/auth-sign-up.avif",
    alt: "Jovix workspace visual for account registration",
  },
  quote: {
    text: "Upload a CSV, get a live dashboard and an analyst that never sleeps.",
    author: "Jovix AI",
  },
};

/**
 * Right-side living visual stage for Sign In & Sign Up.
 * Always-on GPU-composited Ken Burns camera breathing, film-develop transitions on mode swap,
 * subtle pointer depth parallax + studio spotlight, drifting teal/amber light caustics,
 * and an architectural optical light sweep.
 */
function AuthVisualStage({
  mode,
  image,
  quoteText,
}: {
  mode: AuthMode;
  image: { src: string; alt: string };
  quoteText: string;
}) {
  const isSignIn = mode === "sign-in";
  const grainFilterId = useId();
  const [isHovering, setIsHovering] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const kenBurnsRef = useRef<HTMLDivElement>(null);
  const skyOrbRef = useRef<HTMLDivElement>(null);
  const cyanOrbRef = useRef<HTMLDivElement>(null);
  const lightSweepRef = useRef<HTMLDivElement>(null);

  // Interactive pointer spotlight & gentle optical depth parallax
  const pointerX = useMotionValue(360);
  const pointerY = useMotionValue(260);
  const parallaxX = useMotionValue(0);
  const parallaxY = useMotionValue(0);

  const smoothPointerX = useSpring(pointerX, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothPointerY = useSpring(pointerY, { stiffness: 120, damping: 24, mass: 0.6 });
  const smoothParallaxX = useSpring(parallaxX, { stiffness: 65, damping: 24, mass: 0.9 });
  const smoothParallaxY = useSpring(parallaxY, { stiffness: 65, damping: 24, mass: 0.9 });

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothPointerX}px ${smoothPointerY}px, rgba(56, 189, 248, 0.24), rgba(14, 165, 233, 0.14) 42%, transparent 72%)`;

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;

    const relX = event.clientX - rect.left;
    const relY = event.clientY - rect.top;
    pointerX.set(relX);
    pointerY.set(relY);

    const normX = relX / rect.width - 0.5;
    const normY = relY / rect.height - 0.5;
    parallaxX.set(-normX * 18);
    parallaxY.set(-normY * 14);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
    parallaxX.set(0);
    parallaxY.set(0);
  };

  // Mount always-on GPU-composited continuous Web Animations
  useEffect(() => {
    const created: Animation[] = [];

    if (kenBurnsRef.current && typeof kenBurnsRef.current.animate === "function") {
      created.push(
        kenBurnsRef.current.animate(
          [
            { transform: "scale(1.03) translate3d(0%, 0%, 0)" },
            { transform: "scale(1.11) translate3d(-1.8%, -1.4%, 0)" },
            { transform: "scale(1.07) translate3d(1.5%, -0.8%, 0)" },
            { transform: "scale(1.1) translate3d(0.7%, 1.2%, 0)" },
            { transform: "scale(1.03) translate3d(0%, 0%, 0)" },
          ],
          {
            duration: 22000,
            iterations: Infinity,
            easing: "ease-in-out",
          }
        )
      );
    }

    if (skyOrbRef.current && typeof skyOrbRef.current.animate === "function") {
      created.push(
        skyOrbRef.current.animate(
          [
            { transform: "translate3d(0%, 0%, 0) scale(1)", opacity: 0.72 },
            { transform: "translate3d(-9%, 8%, 0) scale(1.14)", opacity: 1 },
            { transform: "translate3d(-3%, 14%, 0) scale(0.96)", opacity: 0.8 },
            { transform: "translate3d(0%, 0%, 0) scale(1)", opacity: 0.72 },
          ],
          {
            duration: 14000,
            iterations: Infinity,
            easing: "ease-in-out",
          }
        )
      );
    }

    if (cyanOrbRef.current && typeof cyanOrbRef.current.animate === "function") {
      created.push(
        cyanOrbRef.current.animate(
          [
            { transform: "translate3d(0%, 0%, 0) scale(1)", opacity: 0.65 },
            { transform: "translate3d(10%, -9%, 0) scale(1.16)", opacity: 0.95 },
            { transform: "translate3d(4%, -4%, 0) scale(0.95)", opacity: 0.75 },
            { transform: "translate3d(0%, 0%, 0) scale(1)", opacity: 0.65 },
          ],
          {
            duration: 18000,
            iterations: Infinity,
            easing: "ease-in-out",
          }
        )
      );
    }

    if (lightSweepRef.current && typeof lightSweepRef.current.animate === "function") {
      created.push(
        lightSweepRef.current.animate(
          [
            { transform: "translate3d(-130%, 0, 0) skewX(-20deg)", opacity: 0 },
            {
              transform: "translate3d(-35%, 0, 0) skewX(-20deg)",
              opacity: 0.75,
              offset: 0.18,
            },
            {
              transform: "translate3d(135%, 0, 0) skewX(-20deg)",
              opacity: 0,
              offset: 0.42,
            },
            { transform: "translate3d(135%, 0, 0) skewX(-20deg)", opacity: 0 },
          ],
          {
            duration: 9500,
            iterations: Infinity,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          }
        )
      );
    }

    return () => {
      created.forEach((anim) => anim.cancel());
    };
  }, []);

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setIsHovering(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group/visual relative hidden overflow-hidden bg-[#020B24] md:block"
    >
      {/* Deep midnight-cobalt base ground matching both blue auth visuals */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(160deg, #04194A 0%, #020E30 52%, #01081B 100%)",
        }}
      />

      {/* Living photograph layer: optical depth parallax + slow Ken Burns breathing + film-develop swap */}
      <motion.div
        style={{ x: smoothParallaxX, y: smoothParallaxY }}
        className="absolute -inset-5 will-change-transform"
      >
        <div ref={kenBurnsRef} className="relative h-full w-full will-change-transform">
          <AnimatePresence initial={false}>
            <motion.div
              key={image.src}
              role="img"
              aria-label={image.alt}
              initial={{ opacity: 0, scale: 1.07, filter: "blur(8px) brightness(0.9)" }}
              animate={{ opacity: 0.96, scale: 1, filter: "blur(0px) brightness(1.02)" }}
              exit={{ opacity: 0, scale: 0.98, filter: "blur(4px)" }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${image.src})` }}
            />
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Soft bottom midnight-blue vignette so the typewriter copy reads cleanly without boxing the photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(2, 11, 36, 0.84) 0%, rgba(3, 18, 56, 0.36) 26%, transparent 56%)",
        }}
      />

      {/* Drifting ambient light caustics (Electric Sky & Luminous Cyan) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
      >
        <div
          ref={skyOrbRef}
          className={cn(
            "absolute -top-24 -right-20 h-[440px] w-[440px] rounded-full will-change-transform transition-[filter] duration-700",
            isSignIn ? "brightness-115" : "brightness-85"
          )}
          style={{
            background:
              "radial-gradient(circle, rgba(56, 189, 248, 0.34) 0%, rgba(14, 165, 233, 0.2) 38%, transparent 72%)",
            filter: "blur(36px)",
          }}
        />
        <div
          ref={cyanOrbRef}
          className={cn(
            "absolute -bottom-24 -left-20 h-[420px] w-[420px] rounded-full will-change-transform transition-[filter] duration-700",
            isSignIn ? "brightness-90" : "brightness-120"
          )}
          style={{
            background:
              "radial-gradient(circle, rgba(34, 211, 238, 0.32) 0%, rgba(2, 132, 199, 0.2) 40%, transparent 72%)",
            filter: "blur(40px)",
          }}
        />
      </div>

      {/* Interactive pointer-tracked studio spotlight */}
      <motion.div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-500",
          isHovering ? "opacity-100" : "opacity-0"
        )}
        style={{ background: spotlightBg }}
      />

      {/* Periodic translucent diagonal optical light sweep */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-soft-light"
      >
        <div
          ref={lightSweepRef}
          className="absolute inset-y-0 left-0 w-[52%] will-change-transform"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(224, 242, 254, 0.2) 44%, rgba(56, 189, 248, 0.18) 56%, transparent 100%)",
          }}
        />
      </div>

      {/* Fine technical coordinate grid in upper-right margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(186,230,253,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(186,230,253,0.08)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_78%_16%,black_12%,transparent_80%)]"
      />

      {/* Static fine grain texture to eliminate gradient banding */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.04]"
      >
        <filter id={grainFilterId}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${grainFilterId})`} />
      </svg>

      {/* Delicate architectural inner glass frame (fades cleanly into the midnight seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 z-10 rounded-2xl border border-sky-200/[0.15] transition-colors duration-500 [mask-image:linear-gradient(to_right,transparent_0%,black_24%,black_100%)] group-hover/visual:border-sky-200/[0.24]"
      >
        <span className="absolute -top-px -right-px h-3.5 w-3.5 rounded-tr-2xl border-t-2 border-r-2 border-sky-300/75" />
        <span className="absolute -bottom-px -right-px h-3.5 w-3.5 rounded-br-2xl border-b-2 border-r-2 border-cyan-300/75" />
      </div>

      {/* Deep midnight-cobalt multi-stop left feather so the image melts seamlessly into the dark blue page */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 lg:w-36"
        style={{
          background:
            "linear-gradient(to right, rgba(2, 11, 36, 0.98) 0%, rgba(2, 11, 36, 0.78) 22%, rgba(2, 11, 36, 0.4) 48%, rgba(2, 11, 36, 0.12) 76%, transparent 100%)",
        }}
      />

      {/* Typewriter copy directly on the image (no bubble/card container) */}
      <div className="relative z-20 flex h-full flex-col justify-end p-10 pl-12 lg:p-14 lg:pl-16">
        <blockquote className="max-w-lg text-white">
          <p className="min-h-[3em] text-xl font-bold leading-snug tracking-[-0.02em] drop-shadow-[0_2px_18px_rgba(2,11,36,0.75)] lg:text-[26px]">
            <Typewriter
              key={quoteText}
              text={quoteText}
              speed={45}
              cursor="▍"
              className="[&>span]:text-[#38BDF8]"
            />
          </p>
        </blockquote>
      </div>
    </div>
  );
}

export function AuthUI({
  initialMode = "sign-in",
  initialEmail = "",
  redirectTo: redirectToProp,
  signInContent = {},
  signUpContent = {},
}: AuthUIProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [email, setEmail] = useState(initialEmail);
  const [notice, setNotice] = useState<Notice | null>(null);
  const redirectTo = getSafeRedirect(redirectToProp);

  const switchMode: FormSharedProps["switchMode"] = (nextMode, options) => {
    setMode(nextMode);
    if (options?.email !== undefined) setEmail(options.email);
    setNotice(options?.notice ?? null);

    // Keep the address bar in sync (/sign-in <-> /sign-up) without remounting the page.
    const params = new URLSearchParams();
    if (redirectTo !== DEFAULT_AUTH_REDIRECT) params.set("redirectTo", redirectTo);
    const query = params.toString();
    window.history.replaceState(null, "", `/${nextMode}${query ? `?${query}` : ""}`);
  };

  const finalSignInContent = {
    image: { ...defaultSignInContent.image, ...signInContent.image },
    quote: { ...defaultSignInContent.quote, ...signInContent.quote },
  };
  const finalSignUpContent = {
    image: { ...defaultSignUpContent.image, ...signUpContent.image },
    quote: { ...defaultSignUpContent.quote, ...signUpContent.quote },
  };
  const currentContent = mode === "sign-in" ? finalSignInContent : finalSignUpContent;

  const isSignIn = mode === "sign-in";

  return (
    <div className="min-h-dvh w-full bg-[#020B24] text-white md:grid md:grid-cols-2">
      <style>{`
        input[type="password"]::-ms-reveal,
        input[type="password"]::-ms-clear {
          display: none;
        }
      `}</style>

      {/* Left: deep midnight-cobalt studio gradient seamlessly fused with the right blue visuals */}
      <div className="relative flex min-h-dvh flex-col overflow-hidden px-4 py-6 sm:px-10 md:min-h-0">
        {/* Deep midnight-navy base gradient matching the dark blue edge of both auth visuals */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "linear-gradient(148deg, #04163D 0%, #03102E 48%, #020B24 100%)",
          }}
        />
        {/* Upper-left Royal Cobalt studio pool (stronger in Sign In to echo auth-sign-in.avif) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 transition-opacity duration-700",
            isSignIn ? "opacity-100" : "opacity-75"
          )}
          style={{
            background:
              "radial-gradient(ellipse 76% 64% at 8% 8%, rgba(12, 74, 196, 0.44) 0%, rgba(7, 52, 152, 0.24) 30%, rgba(4, 30, 96, 0.1) 56%, transparent 78%)",
          }}
        />
        {/* Lower-right Electric Cyan & Sapphire glow (stronger in Sign Up to echo auth-sign-up.avif) */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 transition-opacity duration-700",
            isSignIn ? "opacity-75" : "opacity-100"
          )}
          style={{
            background:
              "radial-gradient(ellipse 72% 60% at 94% 92%, rgba(6, 182, 212, 0.26) 0%, rgba(2, 132, 199, 0.15) 32%, rgba(7, 52, 152, 0.06) 58%, transparent 80%)",
          }}
        />
        {/* Upper-right sky bridge + lower-left deep cobalt bounce */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 56% 46% at 92% 14%, rgba(56, 189, 248, 0.18) 0%, rgba(14, 165, 233, 0.07) 44%, transparent 76%), radial-gradient(ellipse 52% 48% at 10% 88%, rgba(14, 79, 194, 0.24) 0%, rgba(4, 30, 96, 0.09) 46%, transparent 76%)",
          }}
        />
        {/* Luminous sky dot grid framing the outer dark navy margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(rgba(125,211,252,0.18)_1px,transparent_1px)] [background-size:24px_24px] [mask-image:radial-gradient(ellipse_82%_76%_at_50%_50%,transparent_24%,black_100%)]"
        />
        {/* Soft sapphire studio halo behind the crisp form card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 58% 48% at 50% 50%, rgba(14, 165, 233, 0.16) 0%, rgba(7, 52, 152, 0.08) 48%, transparent 76%)",
          }}
        />
        {/* Subtle top luminous sky-to-cobalt accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-[#38BDF8]/80 via-[#0284C7]/65 to-transparent"
        />
        {/* Seamless right-edge midnight bridge matching the visual stage's left feather */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-20 md:block lg:w-28"
          style={{
            background:
              "linear-gradient(to left, rgba(2, 11, 36, 0.98) 0%, rgba(2, 11, 36, 0.54) 46%, transparent 100%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            aria-label="Jovix home"
            className="rounded-sm text-[26px] font-extrabold tracking-[-0.045em] text-white transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#020B24]"
          >
            Jovix
          </Link>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="min-h-11 rounded-xl border border-sky-200/20 bg-white/[0.08] text-sky-50 backdrop-blur-sm hover:border-sky-300/40 hover:bg-white/[0.15] hover:text-white focus-visible:ring-[#38BDF8] focus-visible:ring-offset-[#020B24]"
          >
            <Link href="/">
              <ArrowLeft aria-hidden="true" />
              Back to site
            </Link>
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 flex flex-1 items-center justify-center py-8 sm:py-10"
        >
          <div className="relative w-full max-w-[436px] overflow-hidden rounded-3xl border-[1.5px] border-sky-300/35 bg-white p-6 text-[#07142B] shadow-[0_28px_80px_-20px_rgba(0,4,18,0.85),0_0_0_1px_rgba(56,189,248,0.14)] sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#062E8F] via-[#0284C7] to-[#38BDF8]"
            />
            <AuthFormContainer
              mode={mode}
              email={email}
              onEmailChange={setEmail}
              notice={notice}
              setNotice={setNotice}
              switchMode={switchMode}
              redirectTo={redirectTo}
            />
          </div>
        </motion.div>

        <p className="relative z-10 text-center text-xs font-semibold text-sky-100/65 md:text-left">
          Jovix AI
        </p>
      </div>

      {/* Right: living visual stage */}
      <AuthVisualStage
        mode={mode}
        image={currentContent.image}
        quoteText={currentContent.quote.text}
      />
    </div>
  );
}
