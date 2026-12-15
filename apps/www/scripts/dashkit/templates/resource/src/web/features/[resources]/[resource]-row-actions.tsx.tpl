import { EditIcon, MoreIcon, TrashIcon } from "@/web/design-system/foundations/icons";
import { IconButton } from "@/web/design-system/primitives/icon-button";
import { Menu } from "@/web/design-system/primitives/menu";

import type { «Resource» } from "./«resource»-queries";

type «Resource»RowActionsProps = { «resource»: «Resource»; onEdit: () => void; onDelete: () => void };

/** The menu at the end of a «resource»'s row. */
export function «Resource»RowActions({ «resource», onEdit, onDelete }: «Resource»RowActionsProps) {
  return (
    <Menu.Root>
      <Menu.Trigger>
        <IconButton icon={MoreIcon} label={`Actions for ${«resource».name}`} />
      </Menu.Trigger>
      <Menu.Popup align="end">
        <Menu.Item icon={EditIcon} onClick={onEdit}>
          Edit «resource»
        </Menu.Item>
        <Menu.Item icon={TrashIcon} variant="danger" onClick={onDelete}>
          Delete «resource»
        </Menu.Item>
      </Menu.Popup>
    </Menu.Root>
  );
}
