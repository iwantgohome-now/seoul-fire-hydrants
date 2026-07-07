import { Badge } from '@/components/ui/badge';

interface FacilityTypeBadgeProps {
  type: number;
  label: string;
}

const BADGE_VARIANTS: Record<number, 'default' | 'secondary' | 'success' | 'warning' | 'danger'> = {
  1: 'default',      // 지하식 소화전 — blue
  2: 'success',      // 지상식 소화전 — green
  3: 'warning',      // 급수탑 — orange
  4: 'warning',      // 저수조 — orange
  5: 'secondary',    // 기타 — gray
};

export function FacilityTypeBadge({ type, label }: FacilityTypeBadgeProps) {
  const variant = BADGE_VARIANTS[type] ?? 'secondary';
  return <Badge variant={variant}>{label}</Badge>;
}
