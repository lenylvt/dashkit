import {
  CopyIcon,
  DocumentIcon,
  EditIcon,
  SettingsIcon,
} from "@/web/design-system/foundations/icons";
import { AlertDialog } from "@/web/design-system/primitives/alert-dialog";
import { Button } from "@/web/design-system/primitives/button";
import { CopyButton } from "@/web/design-system/primitives/copy-button";
import { Card } from "@/web/design-system/primitives/card";
import { Dialog } from "@/web/design-system/primitives/dialog";
import { Drawer } from "@/web/design-system/primitives/drawer";
import { IconButton } from "@/web/design-system/primitives/icon-button";
import { Input } from "@/web/design-system/primitives/input";
import { ContextMenu } from "@/web/design-system/primitives/context-menu";
import { Menu } from "@/web/design-system/primitives/menu";
import { Popover } from "@/web/design-system/primitives/popover";
import { PreviewCard } from "@/web/design-system/primitives/preview-card";
import { useToast } from "@/web/design-system/primitives/toast";
import { Tooltip } from "@/web/design-system/primitives/tooltip";

/** Tooltips, menus, dialogs, drawers, popovers and toasts. */
export function OverlaysSection() {
  const toast = useToast();
  return (
    <Card.Root>
      <Card.Panel className="flex flex-wrap items-center justify-center gap-3">
        <CopyButton label="Copy link" value="https://example.com/pages/design-system" />
        <Tooltip label="Edit">
          <IconButton icon={EditIcon} label="Edit" />
        </Tooltip>

        <Menu.Root>
          <Menu.Trigger>
            <Button icon={SettingsIcon}>Options</Button>
          </Menu.Trigger>
          <Menu.Popup>
            <Menu.Item icon={EditIcon} hotkey="Mod+E">
              Rename
            </Menu.Item>
            <Menu.Item icon={CopyIcon}>Duplicate</Menu.Item>
            <Menu.Separator />
            <Menu.Item variant="danger">Delete project</Menu.Item>
          </Menu.Popup>
        </Menu.Root>

        <Dialog.Root>
          <Dialog.Trigger>
            <Button>Rename</Button>
          </Dialog.Trigger>
          <Dialog.Popup>
            <Dialog.Title>Rename page</Dialog.Title>
            <Dialog.Description>The link keeps working after a rename.</Dialog.Description>
            <Input aria-label="Page name" defaultValue="Design system" />
            <Dialog.Footer>
              <Dialog.Close>
                <Button>Cancel</Button>
              </Dialog.Close>
              <Dialog.Close>
                <Button variant="primary">Rename page</Button>
              </Dialog.Close>
            </Dialog.Footer>
          </Dialog.Popup>
        </Dialog.Root>

        <Drawer.Root>
          <Drawer.Trigger>
            <Button icon={DocumentIcon}>Details</Button>
          </Drawer.Trigger>
          <Drawer.Popup>
            <Drawer.Title>Page details</Drawer.Title>
            <Drawer.Description>Created today, edited by you.</Drawer.Description>
            <Drawer.Close>
              <Button>Close details</Button>
            </Drawer.Close>
          </Drawer.Popup>
        </Drawer.Root>

        {/* Publishing can be undone, so it acts at once and offers Undo instead of asking first. */}
        <Button
          variant="primary"
          onClick={() =>
            toast.show({
              title: "Page published",
              description: "Anyone with the link can read it.",
              type: "success",
              action: { label: "Undo", onClick: () => toast.show({ title: "Page unpublished" }) },
            })
          }
        >
          Publish page
        </Button>
      </Card.Panel>
      <Card.Panel className="flex flex-wrap items-center justify-center gap-3">
        <Popover.Root>
          <Popover.Trigger>
            <Button>Share</Button>
          </Popover.Trigger>
          <Popover.Popup>
            <Popover.Title>Share this page</Popover.Title>
            <Popover.Description>Anyone with the link can view it.</Popover.Description>
            <CopyButton label="Copy link" value="https://example.com/pages/design-system" />
          </Popover.Popup>
        </Popover.Root>

        <AlertDialog.Root>
          <AlertDialog.Trigger>
            <Button variant="danger">Delete workspace</Button>
          </AlertDialog.Trigger>
          <AlertDialog.Popup>
            <AlertDialog.Title>Delete this workspace?</AlertDialog.Title>
            <AlertDialog.Description>
              Its 12 pages and their history are deleted for everyone. This cannot be undone.
            </AlertDialog.Description>
            <AlertDialog.Footer>
              <AlertDialog.Close>
                <Button>Keep workspace</Button>
              </AlertDialog.Close>
              <AlertDialog.Close>
                <Button variant="danger">Delete workspace</Button>
              </AlertDialog.Close>
            </AlertDialog.Footer>
          </AlertDialog.Popup>
        </AlertDialog.Root>

        <p className="text-body text-secondary-foreground text-pretty">
          Written by{" "}
          <PreviewCard.Root>
            <PreviewCard.Trigger href="#ada">Ada Lovelace</PreviewCard.Trigger>
            <PreviewCard.Popup>
              <span className="text-subtitle font-semibold">Ada Lovelace</span>
              <span className="text-body text-secondary-foreground text-pretty">
                Writes about analytical engines. 24 pages.
              </span>
            </PreviewCard.Popup>
          </PreviewCard.Root>
        </p>
      </Card.Panel>
      <Card.Panel>
        <ContextMenu.Root>
          <ContextMenu.Trigger variant="area" className="h-24">
            Right-click or long-press here
          </ContextMenu.Trigger>
          <ContextMenu.Popup>
            <ContextMenu.Item icon={EditIcon}>Rename</ContextMenu.Item>
            <ContextMenu.Item icon={CopyIcon}>Duplicate</ContextMenu.Item>
            <ContextMenu.Separator />
            <ContextMenu.Item variant="danger">Delete page</ContextMenu.Item>
          </ContextMenu.Popup>
        </ContextMenu.Root>
      </Card.Panel>
    </Card.Root>
  );
}
