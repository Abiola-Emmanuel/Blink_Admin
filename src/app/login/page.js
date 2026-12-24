import LoginForm from "@/components/LoginForm";
import LoginPanel from "@/components/LoginPanel";

export const metadata = { title: "Sign in" };

// Seconds the hosting may let sign-in run: a little over the 60 in actions.js.
export const maxDuration = 65;

export default function LoginPage() {
  return (
    <div className="flex flex-1 flex-col desk:flex-row">
      <LoginPanel />
      <main className="flex flex-1 justify-center px-6 pt-9 pb-6 desk:items-center desk:py-5">
        <LoginForm />
      </main>
    </div>
  );
}
