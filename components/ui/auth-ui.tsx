"use client";

import * as React from "react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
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
   Primitives (shadcn-style, recoloured to the Jovix palette)
   Alabaster #F7F5F0 · Charcoal #18221E · Forest Teal #134E4A · Amber #D97706
   ========================================================================= */
const labelVariants = cva(
  "text-[13.5px] font-bold leading-none text-[#0F1714] peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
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
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-60 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[#134E4A] text-white shadow-md shadow-[#134E4A]/25 hover:bg-[#0D3A37] hover:-translate-y-px",
        outline:
          "border-[1.5px] border-[#18221E]/32 bg-white text-[#0F1714] font-semibold shadow-xs hover:border-[#134E4A]/65 hover:bg-[#F7F5F0] hover:-translate-y-px",
        ghost: "text-[#0F1714]/90 font-semibold hover:bg-white/85 hover:text-[#0F1714]",
        link: "h-auto px-0 text-[#0F3F3C] font-bold underline-offset-4 hover:underline active:scale-100",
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
        "flex h-11 w-full rounded-xl border-[1.5px] border-[#18221E]/32 bg-white px-3.5 text-sm font-medium text-[#0F1714] shadow-xs transition-[border-color,box-shadow] placeholder:font-normal placeholder:text-[#18221E]/55 hover:border-[#18221E]/50 focus-visible:border-[#134E4A] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#134E4A]/18 aria-[invalid=true]:border-rose-600 aria-[invalid=true]:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60",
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
            className="absolute inset-y-0 end-0 flex h-full w-11 items-center justify-center rounded-e-xl text-[#18221E]/75 transition-colors hover:text-[#0F3F3C] focus-visible:text-[#0F3F3C] focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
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
          <p id={hintId} className="text-xs font-medium text-[#18221E]/75">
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

function getSafeRedirect(target: string | undefined): string {
  if (!target || !target.startsWith("/") || target.startsWith("//")) return "/";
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
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-[13px] leading-snug",
        notice.tone === "success" &&
          "border-[#134E4A]/20 bg-[#E6F0EE] text-[#0F3F3C]",
        notice.tone === "info" &&
          "border-[#D97706]/25 bg-[#FEF3C7]/70 text-[#7C4A03]",
        notice.tone === "error" && "border-rose-200 bg-rose-50 text-rose-800"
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
  const router = useRouter();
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
        router.replace(redirectTo);
        router.refresh();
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
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#0F1714]">
          Sign in to Jovix
        </h1>
        <p className="text-sm font-medium text-[#18221E]/85">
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
        <h1 className="text-[28px] font-extrabold leading-tight tracking-[-0.03em] text-[#0F1714]">
          Create your Jovix account
        </h1>
        <p className="text-sm font-medium text-[#18221E]/85">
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

      <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#18221E]/72">
        <span className="h-px flex-1 bg-[#18221E]/22" aria-hidden="true" />
        <span>Or continue with</span>
        <span className="h-px flex-1 bg-[#18221E]/22" aria-hidden="true" />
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

      <p className="text-center text-sm font-medium text-[#18221E]/85">
        {isSignIn ? "New to Jovix?" : "Already have an account?"}{" "}
        <button
          type="button"
          onClick={() => switchMode(isSignIn ? "sign-up" : "sign-in", { email })}
          className="inline-flex min-h-11 items-center font-bold text-[#0F3F3C] underline-offset-4 transition-colors hover:text-[#092927] hover:underline focus-visible:outline-none focus-visible:underline"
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
  const tealOrbRef = useRef<HTMLDivElement>(null);
  const amberOrbRef = useRef<HTMLDivElement>(null);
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

  const spotlightBg = useMotionTemplate`radial-gradient(520px circle at ${smoothPointerX}px ${smoothPointerY}px, rgba(245, 158, 11, 0.22), rgba(20, 184, 166, 0.12) 42%, transparent 72%)`;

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

    if (tealOrbRef.current && typeof tealOrbRef.current.animate === "function") {
      created.push(
        tealOrbRef.current.animate(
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

    if (amberOrbRef.current && typeof amberOrbRef.current.animate === "function") {
      created.push(
        amberOrbRef.current.animate(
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
      className="group/visual relative hidden overflow-hidden bg-[#061816] md:block"
    >
      {/* Deep emerald-teal base ground */}
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(160deg, #0B2A26 0%, #071D1B 52%, #04110F 100%)",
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

      {/* Soft bottom vignette so the typewriter copy reads cleanly without boxing the photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(to top, rgba(4, 17, 15, 0.8) 0%, rgba(6, 24, 22, 0.34) 26%, transparent 56%)",
        }}
      />

      {/* Drifting ambient light caustics (Emerald-Teal & Warm Amber) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
      >
        <div
          ref={tealOrbRef}
          className={cn(
            "absolute -top-24 -right-20 h-[440px] w-[440px] rounded-full will-change-transform transition-[filter] duration-700",
            isSignIn ? "brightness-110" : "brightness-75"
          )}
          style={{
            background:
              "radial-gradient(circle, rgba(20, 184, 166, 0.34) 0%, rgba(19, 78, 74, 0.2) 38%, transparent 72%)",
            filter: "blur(36px)",
          }}
        />
        <div
          ref={amberOrbRef}
          className={cn(
            "absolute -bottom-24 -left-20 h-[420px] w-[420px] rounded-full will-change-transform transition-[filter] duration-700",
            isSignIn ? "brightness-85" : "brightness-125"
          )}
          style={{
            background:
              "radial-gradient(circle, rgba(245, 158, 11, 0.34) 0%, rgba(217, 119, 6, 0.18) 40%, transparent 72%)",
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
              "linear-gradient(90deg, transparent 0%, rgba(255, 250, 235, 0.18) 44%, rgba(245, 158, 11, 0.16) 56%, transparent 100%)",
          }}
        />
      </div>

      {/* Fine technical coordinate grid in upper-right margin */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:48px_48px] [mask-image:radial-gradient(ellipse_75%_60%_at_78%_16%,black_12%,transparent_80%)]"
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

      {/* Delicate architectural inner glass frame (fades cleanly into the left seam) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-5 z-10 rounded-2xl border border-white/[0.12] transition-colors duration-500 [mask-image:linear-gradient(to_right,transparent_0%,black_20%,black_100%)] group-hover/visual:border-white/[0.2]"
      >
        <span className="absolute -top-px -right-px h-3.5 w-3.5 rounded-tr-2xl border-t-2 border-r-2 border-emerald-400/60" />
        <span className="absolute -bottom-px -right-px h-3.5 w-3.5 rounded-br-2xl border-b-2 border-r-2 border-[#F59E0B]/70" />
      </div>

      {/* Subtle multi-stop left feather so the image melts seamlessly into the form side */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 lg:w-28"
        style={{
          background:
            "linear-gradient(to right, rgba(242, 238, 229, 0.98) 0%, rgba(242, 238, 229, 0.68) 18%, rgba(242, 238, 229, 0.28) 44%, rgba(242, 238, 229, 0.08) 72%, transparent 100%)",
        }}
      />

      {/* Typewriter copy directly on the image (no bubble/card container) */}
      <div className="relative z-20 flex h-full flex-col justify-end p-10 pl-12 lg:p-14 lg:pl-16">
        <blockquote className="max-w-lg text-white">
          <p className="min-h-[3em] text-xl font-bold leading-snug tracking-[-0.02em] drop-shadow-[0_2px_16px_rgba(0,0,0,0.65)] lg:text-[26px]">
            <Typewriter
              key={quoteText}
              text={quoteText}
              speed={45}
              cursor="▍"
              className="[&>span]:text-[#F59E0B]"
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
    if (redirectTo !== "/") params.set("redirectTo", redirectTo);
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
    <div className="min-h-dvh w-full bg-[#F7F5F0] text-[#18221E] md:grid md:grid-cols-2">
      <style>{`
        input[type="password"]::-ms-reveal,
        input[type="password"]::-ms-clear {
          display: none;
        }
      `}</style>

      {/* Left: layered warm studio gradient + elevated form surface */}
      <div className="relative flex min-h-dvh flex-col overflow-hidden px-4 py-6 sm:px-10 md:min-h-0">
        {/* Atmospheric studio gradient background (Alabaster · Forest Teal · Warm Amber) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "linear-gradient(152deg, #FBF9F4 0%, #F4F0E6 48%, #EAE5D9 100%)",
          }}
        />
        {/* Upper-left Forest Teal studio wash */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 transition-opacity duration-700",
            isSignIn ? "opacity-100" : "opacity-75"
          )}
          style={{
            background:
              "radial-gradient(ellipse 72% 60% at 6% 4%, rgba(19, 78, 74, 0.2) 0%, rgba(19, 78, 74, 0.11) 28%, rgba(19, 78, 74, 0.04) 54%, transparent 78%)",
          }}
        />
        {/* Lower-right Warm Amber studio glow */}
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 z-0 transition-opacity duration-700",
            isSignIn ? "opacity-85" : "opacity-100"
          )}
          style={{
            background:
              "radial-gradient(ellipse 68% 58% at 96% 94%, rgba(217, 119, 6, 0.2) 0%, rgba(217, 119, 6, 0.1) 30%, rgba(245, 158, 11, 0.035) 56%, transparent 80%)",
          }}
        />
        {/* Upper-right soft sage-amber bridge + lower-left teal bounce */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 52% 44% at 92% 10%, rgba(217, 119, 6, 0.1) 0%, rgba(217, 119, 6, 0.03) 45%, transparent 75%), radial-gradient(ellipse 50% 48% at 8% 88%, rgba(16, 185, 129, 0.09) 0%, rgba(19, 78, 74, 0.035) 45%, transparent 75%)",
          }}
        />
        {/* Architectural dot grid framing the outer margins */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(rgba(19,78,74,0.14)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_78%_72%_at_50%_50%,transparent_28%,black_100%)]"
        />
        {/* Lit studio sweep behind the form card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 62% 50% at 50% 48%, rgba(255, 255, 255, 0.72) 0%, rgba(255, 255, 255, 0.24) 52%, transparent 78%)",
          }}
        />
        {/* Subtle top brand gradient accent line */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[2px] bg-gradient-to-r from-[#134E4A]/70 via-[#D97706]/55 to-transparent"
        />
        {/* Soft right-edge seam bridge matching the photo panel's left feather */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 hidden w-16 md:block lg:w-24"
          style={{
            background:
              "linear-gradient(to left, rgba(242, 238, 229, 0.98) 0%, rgba(242, 238, 229, 0.45) 45%, transparent 100%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link
            href="/"
            aria-label="Jovix home"
            className="rounded-sm text-[26px] font-extrabold tracking-[-0.045em] text-[#0F1714] transition-colors hover:text-[#134E4A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#134E4A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F7F5F0]"
          >
            Jovix
          </Link>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className="min-h-11 rounded-xl border border-[#18221E]/15 bg-white/70 hover:border-[#18221E]/30 hover:bg-white"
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
          <div className="relative w-full max-w-[436px] overflow-hidden rounded-3xl border-[1.5px] border-[#18221E]/22 bg-white p-6 shadow-[0_24px_60px_-20px_rgba(15,40,36,0.22),0_4px_14px_-2px_rgba(24,34,30,0.1)] sm:p-9">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#134E4A] via-[#D97706] to-[#134E4A]/45"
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

        <p className="relative z-10 text-center text-xs font-semibold text-[#18221E]/70 md:text-left">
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
