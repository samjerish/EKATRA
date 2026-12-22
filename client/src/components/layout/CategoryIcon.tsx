import {
  IdCard,
  GraduationCap,
  Landmark,
  Briefcase,
  Car,
  Home,
  HeartHandshake,
  Building2,
  Users,
  FileText,
} from 'lucide-react';

const ICON_MAP: Record<string, typeof FileText> = {
  IdCard,
  GraduationCap,
  Landmark,
  Briefcase,
  Car,
  Home,
  HeartHandshake,
  Building2,
  Users,
  FileText,
};

export function CategoryIcon({
  name,
  className = 'h-4 w-4',
}: {
  name?: string;
  className?: string;
}) {
  const Icon = (name && ICON_MAP[name]) || FileText;
  return <Icon className={className} />;
}
