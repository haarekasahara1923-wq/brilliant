import {
  GraduationCap,
  BookOpen,
  Library,
  Award,
  ShieldCheck,
  Building2,
  Users,
  Sparkles,
} from "lucide-react";

export function LegalIcon({
  name,
  className = "h-6 w-6 text-gold",
}: {
  name: string;
  className?: string;
}) {
  switch (name) {
    case "GraduationCap":
      return <GraduationCap className={className} />;
    case "BookOpen":
      return <BookOpen className={className} />;
    case "Library":
      return <Library className={className} />;
    case "Award":
      return <Award className={className} />;
    case "ShieldCheck":
      return <ShieldCheck className={className} />;
    case "Building2":
      return <Building2 className={className} />;
    case "Users":
      return <Users className={className} />;
    case "Sparkles":
      return <Sparkles className={className} />;
    default:
      return <GraduationCap className={className} />;
  }
}
