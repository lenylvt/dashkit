import { useState } from "react";

import {
  ArchiveIcon,
  BoldIcon,
  ItalicIcon,
  PinIcon,
  ShareIcon,
  TrashIcon,
  UnderlineIcon,
} from "@/web/design-system/foundations/icons";
import { Card } from "@/web/design-system/primitives/card";
import { Link } from "@/web/design-system/primitives/link";
import { Menu } from "@/web/design-system/primitives/menu";
import { Menubar } from "@/web/design-system/primitives/menubar";
import { NavigationMenu } from "@/web/design-system/primitives/navigation-menu";
import { Separator } from "@/web/design-system/primitives/separator";
import { Toggle } from "@/web/design-system/primitives/toggle";
import { ToggleGroup } from "@/web/design-system/primitives/toggle-group";
import { Toolbar } from "@/web/design-system/primitives/toolbar";

const STYLES = [
  { value: "bold", label: "Bold", icon: BoldIcon },
  { value: "italic", label: "Italic", icon: ItalicIcon },
  { value: "underline", label: "Underline", icon: UnderlineIcon },
] as const;

type Style = (typeof STYLES)[number]["value"];

/** Links, bars of actions and site navigation. */
export function NavigationSection() {
  const [styles, setStyles] = useState<Array<Style>>(["bold"]);
  const [isPinned, setIsPinned] = useState(false);
  const [isWrapping, setIsWrapping] = useState(true);

  return (
    <Card.Root className="grid grid-cols-1 sm:grid-cols-2">
      <Card.Panel className="flex flex-col gap-2">
        <p className="text-body text-secondary-foreground text-pretty">
          Pages live in your workspace. Read the{" "}
          <Link to="/docs/components">design system guide</Link> before you start.
        </p>
        <Link variant="more" to="/docs/components">
          Learn more about pages
        </Link>
      </Card.Panel>
      <Card.Panel className="flex flex-wrap items-center justify-center gap-3">
        <ToggleGroup label="Text style" options={STYLES} value={styles} onValueChange={setStyles} />
        <Toggle icon={PinIcon} label="Pin page" pressed={isPinned} onPressedChange={setIsPinned} />
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center">
        <Toolbar.Root label="Page actions">
          <Toolbar.Button icon={ShareIcon} label="Share page" />
          <Toolbar.Button icon={ArchiveIcon} label="Archive page" />
          <Toolbar.Separator />
          <Toolbar.Button icon={TrashIcon} label="Delete page" />
        </Toolbar.Root>
      </Card.Panel>
      <Card.Panel className="flex items-center justify-center">
        <Menubar.Root>
          <Menu.Root>
            <Menubar.Trigger>File</Menubar.Trigger>
            <Menu.Popup>
              <Menu.Item hotkey="Alt+N">New page</Menu.Item>
              <Menu.SubmenuRoot>
                <Menu.SubmenuTrigger>Export as</Menu.SubmenuTrigger>
                <Menu.Popup side="right">
                  <Menu.Item>PDF</Menu.Item>
                  <Menu.Item>Markdown</Menu.Item>
                </Menu.Popup>
              </Menu.SubmenuRoot>
            </Menu.Popup>
          </Menu.Root>
          <Menu.Root>
            <Menubar.Trigger>View</Menubar.Trigger>
            <Menu.Popup>
              <Menu.Group>
                <Menu.GroupLabel>Layout</Menu.GroupLabel>
                <Menu.CheckboxItem checked={isWrapping} onCheckedChange={setIsWrapping}>
                  Wrap long lines
                </Menu.CheckboxItem>
              </Menu.Group>
            </Menu.Popup>
          </Menu.Root>
        </Menubar.Root>
      </Card.Panel>
      <Card.Panel className="flex flex-col gap-4 sm:col-span-2">
        <NavigationMenu.Root>
          <NavigationMenu.List>
            <NavigationMenu.Item>
              <NavigationMenu.Trigger>Product</NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <NavigationMenu.Link href="#pages" title="Pages" description="Write and publish." />
                <NavigationMenu.Link href="#forms" title="Forms" description="Collect answers." />
              </NavigationMenu.Content>
            </NavigationMenu.Item>
            <NavigationMenu.Item>
              <NavigationMenu.Trigger>Resources</NavigationMenu.Trigger>
              <NavigationMenu.Content>
                <NavigationMenu.Link href="#guides" title="Guides" description="Step by step." />
                <NavigationMenu.Link
                  href="#changelog"
                  title="Changelog"
                  description="What is new."
                />
              </NavigationMenu.Content>
            </NavigationMenu.Item>
          </NavigationMenu.List>
        </NavigationMenu.Root>
        <Separator />
        <p className="text-caption text-secondary-foreground text-pretty">
          Separators split groups when space alone does not read.
        </p>
      </Card.Panel>
    </Card.Root>
  );
}
