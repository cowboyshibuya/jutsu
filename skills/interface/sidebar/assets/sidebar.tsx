import { ChevronLeft, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { AppShell, type ShellProps } from "@example/design-system/layouts/app-shell";
import { NavRow, NavSection } from "@example/design-system/layouts/nav-row";

type Link = {
  href: string;
  label: string;
  icon: ReactNode;
  trailing?: ReactNode;
  menu?: ReactNode;
};

type Section = {
  id: string;
  label: string;
  action?: ReactNode;
  links: Link[];
};

type Props = Omit<ShellProps, "workspace" | "navigation" | "settings"> & {
  workspaceId: string;
  workspaceName: string;
  mark: ReactNode;
  home: Link;
  sections: Section[];
  settingsHref: string;
  /** Supply only on settings routes. Remember the last non-settings URL in the host router. */
  preferences?: { backHref: string; sections: Section[] };
};

// Use real links. For nested routes, replace the exact match with your router's active match.
export function WorkspaceShell({
  workspaceId,
  workspaceName,
  mark,
  home,
  sections,
  settingsHref,
  preferences,
  ...shell
}: Props) {
  function groups(items: Section[], foldable: boolean) {
    return items.map(({ id, label, action, links }) => (
      <NavSection key={id} id={foldable ? workspaceId + "." + id : undefined} label={label} action={action}>
        {links.map((link) => (
          <NavRow key={link.href} {...link} active={shell.path === link.href} />
        ))}
      </NavSection>
    ));
  }
  return (
    <AppShell
      {...shell}
      workspace={
        <div className="flex min-w-0 items-center gap-1.5 px-1.5 text-label font-medium text-ink">
          <span className="flex size-5 shrink-0 items-center justify-center">{mark}</span>
          <span className="truncate">{workspaceName}</span>
        </div>
      }
      navigation={
        <>
          <NavRow {...home} active={shell.path === home.href} />
          {groups(sections, true)}
          <NavRow href={settingsHref} label="Settings" icon={<Settings />} className="mt-auto" />
        </>
      }
      settings={
        preferences && (
          <>
            <NavRow href={preferences.backHref} icon={<ChevronLeft />} label="Back" />
            {groups(preferences.sections, false)}
          </>
        )
      }
    />
  );
}
