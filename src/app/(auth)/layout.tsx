import { ThemeSurface } from "@/components/theme-surface";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return <ThemeSurface>{children}</ThemeSurface>;
}
