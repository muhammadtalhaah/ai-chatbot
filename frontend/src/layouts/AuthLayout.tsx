import type { ReactNode } from "react";

const AuthLayout = ({ children }: { children: ReactNode }) => {
  return (
    <main className="grid min-h-screen place-items-center bg-[#f6f8fb] px-4">
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
};

export default AuthLayout;

