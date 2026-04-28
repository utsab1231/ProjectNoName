import { useAuthStore } from "@/store/authStore";
import { postApiAuthRefresh, tokenManager } from "@choremon/api";
import React, { useEffect } from "react";

export default function AuthBootstrap({
  children,
}: {
  children: React.ReactNode;
}) {
  const setUser = useAuthStore((s) => s.setUser);
  const setToken = useAuthStore((s) => s.setToken);
  const isBootstrapped = useAuthStore((s) => s.isBootstrapped);
  const setBootstrapped = useAuthStore((s) => s.setBootstrapped);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await postApiAuthRefresh();
        const newToken = (data as any)?.token ?? null;
        if (newToken) {
          tokenManager.set(newToken);
          setToken(newToken);
        }
        if (mounted) setUser((data as any) ?? null);
      } catch (err) {
        tokenManager.clear();
        if (mounted) {
          setUser(null);
          setToken(null);
        }
      } finally {
        if (mounted) setBootstrapped(true);
      }
    })();
    return () => {
      mounted = false;
    };
    // run once on startup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!isBootstrapped) {
    return (
      <div className="w-full h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return <>{children}</>;
}
