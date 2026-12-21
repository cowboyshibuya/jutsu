import { ContextMenu } from "@base-ui/react/context-menu";
import { Menu } from "@base-ui/react/menu";
import type { ReactNode } from "react";

// Import motion.css once at the app root. Supply surface and row styles from the host.
function Panel({ children, nested = false }: { children: ReactNode; nested?: boolean }) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        align="start"
        alignOffset={0}
        side={nested ? "right" : undefined}
        sideOffset={nested ? 6 : 4}
        collisionPadding={8}
        className="menu-positioner"
      >
        <Menu.Popup
          className="pop menu-surface"
          style={{
            maxHeight: "var(--available-height)",
            maxWidth: "var(--available-width)",
            overflowY: "auto",
          }}
        >
          {children}
        </Menu.Popup>
      </Menu.Positioner>
    </Menu.Portal>
  );
}

type Actions = { open: () => void; move: (list: string) => void; lists: string[] };

function ActionsPanel({ open, move, lists }: Actions) {
  return (
    <Panel>
      <Menu.Item onClick={open}>Open</Menu.Item>
      {lists.length > 0 && (
        <Menu.SubmenuRoot>
          <Menu.SubmenuTrigger>
            Move to <span aria-hidden>›</span>
          </Menu.SubmenuTrigger>
          <Panel nested>
            {lists.map((list) => (
              <Menu.Item key={list} onClick={() => move(list)}>
                {list}
              </Menu.Item>
            ))}
          </Panel>
        </Menu.SubmenuRoot>
      )}
    </Panel>
  );
}

export function ActionsMenu(props: Actions) {
  return (
    <Menu.Root>
      <Menu.Trigger>Actions</Menu.Trigger>
      <ActionsPanel {...props} />
    </Menu.Root>
  );
}

export function RowContextMenu({ children, ...props }: Actions & { children: ReactNode }) {
  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger>{children}</ContextMenu.Trigger>
      <ActionsPanel {...props} />
    </ContextMenu.Root>
  );
}
