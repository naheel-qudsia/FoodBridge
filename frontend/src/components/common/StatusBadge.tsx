import { formatEnumLabel } from "../../lib/utils";

interface StatusBadgeProps {
  status: string;
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`pill pill--${status}`}>
      {label ?? formatEnumLabel(status)}
    </span>
  );
}
