import { useMemo } from "react";

import { funEmoji, personas } from "@dicebear/collection";
import { createAvatar } from "@dicebear/core";

type AvatarRole = "parent" | "child";

interface AppAvatarProps {
  seed?: string;
  role: AvatarRole;
  size?: number;
  className?: string;
  alt?: string;
}

export default function AppAvatar({
  seed,
  role,
  size = 128,
  className,
  alt,
}: AppAvatarProps) {
  const computedSeed =
    seed?.trim() || `${role}-${Math.random().toString(36).slice(2)}`;

  const avatarUri = useMemo(() => {
    // Keep parent and child avatar styles fully separate.
    if (role === "parent") {
      return createAvatar(personas, {
        seed: computedSeed,
        size,
      }).toDataUri();
    }

    return createAvatar(funEmoji, {
      seed: computedSeed,
      size,
    }).toDataUri();
  }, [computedSeed, role, size]);

  return (
    <img
      src={avatarUri}
      alt={alt ?? `${role} avatar`}
      className={className}
      loading="lazy"
      decoding="async"
    />
  );
}
