import { UserRound } from "lucide-react";
import { cn } from "@/lib/shared/utils";

type MemberAvatarProps = {
  name: string;
  src?: string | null;
  className?: string;
};

export function MemberAvatar({ name, src, className }: MemberAvatarProps) {
  const initial = name.trim().slice(0, 1) || "?";

  return (
    <div
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-secondary text-base font-semibold text-secondary-foreground",
        className
      )}
      aria-label={`${name} 的头像`}
    >
      {src ? <img src={src} alt="" className="h-full w-full rounded-md object-cover" /> : initial ? initial : <UserRound className="h-5 w-5" />}
    </div>
  );
}
