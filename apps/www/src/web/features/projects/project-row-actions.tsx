import { EditIcon, MoreIcon, TrashIcon } from "@/web/design-system/foundations/icons";
import { IconButton } from "@/web/design-system/primitives/icon-button";
import { Menu } from "@/web/design-system/primitives/menu";

import type { Project } from "./project-queries";

type ProjectRowActionsProps = { project: Project; onEdit: () => void; onDelete: () => void };

/** The menu at the end of a project's row. */
export function ProjectRowActions({ project, onEdit, onDelete }: ProjectRowActionsProps) {
  return (
    <Menu.Root>
      <Menu.Trigger>
        <IconButton icon={MoreIcon} label={`Actions for ${project.name}`} />
      </Menu.Trigger>
      <Menu.Popup align="end">
        <Menu.Item icon={EditIcon} onClick={onEdit}>
          Edit project
        </Menu.Item>
        <Menu.Item icon={TrashIcon} variant="danger" onClick={onDelete}>
          Delete project
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}
