"use client";

import { useActionState, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { animate, motion, useReducedMotion } from "motion/react";
import { HiOutlineEye, HiOutlineEyeSlash } from "react-icons/hi2";
import { signIn } from "@/app/login/actions";
import { FadeUp, Pressable } from "./animations";

// The SampleForm input style, plus a focus ring that is always there but
// see-through, so only its colour has to fade in.
const inputStyle =
  "min-h-12 w-full rounded-xl border border-field bg-surface px-3.5 text-base font-normal desk:text-[15px] " +
  "ring-3 ring-primary/0 outline-hidden transition-[border-color,box-shadow] duration-200 focus:border-primary focus:ring-primary/15";

// Next.js keeps recent pages hidden in memory. Changing the key when this page
// is left throws the old form away, so a passcode or blue screen can't reappear.
export default function LoginForm() {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((number) => number + 1), []);

  return <Form key={visit} />;
}

function Form() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const form = useRef(null);
  const button = useRef(null);
  const sending = useRef(false);
  const [shown, setShown] = useState(false);

  // `result` is what the last attempt gave back; `pending` is true while waiting.
  const [result, submit, pending] = useActionState(async (previous, formData) => {
    const attempt = previous.attempt + 1;
    let answer;
    try {
      answer = await signIn(formData);
    } catch {
      answer = { error: "Can't connect. Check your internet." };
    }

    if (answer.success) return { attempt, circle: circleFrom(button.current) };

    sending.current = false;
    // React empties the form after each attempt; keyText puts the admin key back.
    return { attempt, error: answer.error, keyText: formData.get("keyText") };
  }, { attempt: 0 });

  const busy = pending || Boolean(result.circle);
  const error = busy ? null : result.error;

  // One small shake for each failed attempt.
  useEffect(() => {
    if (!result.error || reduced) return;
    const shake = animate(form.current, { x: [0, -6, 6, -4, 4, 0] }, { duration: 0.3 });
    return () => shake.complete();
  }, [result, reduced]);

  function handleSubmit(event) {
    // Ignore a second press while the first is still being sent.
    if (sending.current) event.preventDefault();
    sending.current = true;
  }

  return (
    <>
      <form
        ref={form}
        action={submit}
        onSubmit={handleSubmit}
        className="w-full max-w-[400px]"
      >
        <FadeUp delay={0.2}>
          <Image
            src="/blink-logo.png"
            alt="Blink"
            width={1204}
            height={310}
            sizes="124px"
            loading="eager"
            className="h-auto w-[124px]"
          />
        </FadeUp>
        <FadeUp delay={0.25}>
          <h1 className="mt-3 text-[26px] font-bold tracking-[-0.02em] desk:mt-6 desk:text-[32px]">
            Welcome back
          </h1>
        </FadeUp>
        <FadeUp delay={0.3} className="mt-4 desk:mt-6">
          <label className="flex flex-col gap-1.5 font-semibold">
            Admin key
            <input
              type="text"
              name="keyText"
              defaultValue={result.keyText}
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              className={inputStyle}
            />
          </label>
        </FadeUp>
        <FadeUp delay={0.35} className="mt-5">
          <label htmlFor="passcode" className="font-semibold">
            Passcode
          </label>
          <div className="relative mt-1.5">
            {/* ms-reveal is Edge's own eye button; ours replaces it. */}
            <input
              id="passcode"
              type={shown ? "text" : "password"}
              name="passcode"
              autoComplete="current-password"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              required
              className={`${inputStyle} pr-13 [&::-ms-reveal]:hidden`}
            />
            <button
              type="button"
              onClick={() => setShown(!shown)}
              aria-label={shown ? "Hide passcode" : "Show passcode"}
              className="absolute inset-y-0.5 right-0.5 flex w-11 items-center justify-center rounded-xl text-muted focus-visible:outline-2 focus-visible:outline-primary"
            >
              {shown ? (
                <HiOutlineEyeSlash aria-hidden="true" className="size-5" />
              ) : (
                <HiOutlineEye aria-hidden="true" className="size-5" />
              )}
            </button>
          </div>
        </FadeUp>
        <FadeUp delay={0.4}>
          {/* Always here at this height, so a message moves nothing.
              role="alert" makes screen readers read new messages out. */}
          <div role="alert" className="flex min-h-[26px] items-center text-[13px] leading-4 font-medium text-danger">
            {error && (
              <motion.p
                key={result.attempt}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                {error}
              </motion.p>
            )}
          </div>
          <Pressable>
            <button
              ref={button}
              type="submit"
              aria-disabled={busy}
              className="flex h-[50px] w-full items-center justify-center gap-2.5 rounded-full bg-primary text-[15px] font-semibold text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              {busy && (
                <span
                  aria-hidden="true"
                  className="size-4 animate-spin rounded-full border-2 border-surface/35 border-t-surface motion-reduce:animate-pulse"
                />
              )}
              {busy ? "Signing in..." : "Sign in"}
            </button>
          </Pressable>
        </FadeUp>
      </form>

      {/* Outside the form, because the shake would stop it covering the screen. */}
      {result.circle && (
        <motion.div
          aria-hidden="true"
          initial={reduced ? { opacity: 0 } : { clipPath: result.circle.closed }}
          animate={reduced ? { opacity: 1 } : { clipPath: result.circle.open }}
          transition={{ duration: reduced ? 0.2 : 0.45, ease: "easeOut" }}
          onAnimationComplete={() => router.replace("/")}
          className="fixed inset-0 z-50 bg-primary"
        />
      )}
    </>
  );
}

// A circle at the middle of the element, closed and open. Open reaches the
// farthest corner of the screen, like the one in MobileMenu.js.
function circleFrom(element) {
  const box = element.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );
  const at = `at ${x}px ${y}px`;

  return {
    closed: `circle(0px ${at})`,
    open: `circle(${Math.ceil(radius) + 100}px ${at})`, // spare for phone toolbars
  };
}
