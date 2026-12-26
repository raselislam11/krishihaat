import Image from "next/image";
import { getInitials } from "@/lib/format";

// ইউজারের ছবি (থাকলে) অথবা নামের আদ্যক্ষর দেখানো avatar
export function UserAvatar({
  image,
  name,
  className = "size-9",
}: {
  image?: string | null;
  name?: string;
  className?: string;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name ?? "User"}
        width={64}
        height={64}
        unoptimized
        className={`${className} rounded-full border object-cover`}
      />
    );
  }
  return (
    <span
      className={`${className} inline-flex items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground`}
    >
      {getInitials(name)}
    </span>
  );
}
