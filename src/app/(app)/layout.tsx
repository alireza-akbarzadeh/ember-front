import { BottomTabs } from "@/components/app/bottom-tabs";
import { ThemeSurface } from "@/components/theme-surface";

/**
 * The signed-in app shell.
 *
 * `pb-24` clears the fixed tab bar: without it the last card in a list ends up
 * permanently underneath the tabs, unreachable by scrolling. It is dropped at
 * `lg`, where the tab bar is hidden.
 */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <ThemeSurface className="min-h-[100dvh]">
      <div className="mx-auto w-full max-w-md pb-24 lg:max-w-3xl lg:pb-10">{children}</div>
      <BottomTabs />
    </ThemeSurface>
  );
}
