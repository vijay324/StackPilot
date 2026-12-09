import { iconForComponent } from "@/lib/catalog/icons";
import { cn } from "@/lib/utils";

export function TechLogo({
  componentId,
  size = "md",
}: {
  componentId: string;
  name?: string;
  size?: "sm" | "md";
}) {
  const icon = iconForComponent(componentId);
  if (!icon) {
    return null;
  }

  const pixels = size === "sm" ? 16 : 20;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={pixels}
      height={pixels}
      className={cn(
        "shrink-0 text-foreground",
        size === "sm" ? "size-4" : "size-5",
      )}
    >
      <path d={icon.path} fill="currentColor" />
    </svg>
  );
}
