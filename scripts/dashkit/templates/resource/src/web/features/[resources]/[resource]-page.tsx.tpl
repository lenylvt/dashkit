import { useSuspenseQuery } from "@tanstack/react-query";
import { useNavigate, useParams, useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { formatFullDate } from "@/web/design-system/foundations/format-date";
import { EditIcon, TrashIcon } from "@/web/design-system/foundations/icons";
import { Properties } from "@/web/design-system/molecules/properties";
import { Badge } from "@/web/design-system/primitives/badge";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { DashboardPage } from "@/web/dashkit/navigation/dashboard-page";

import { formatBudget, formatChangedAt, formatDueDate } from "./format-«resource»";
import { «Resource»FormDialog } from "./«resource»-form-dialog";
import { «resource»Query } from "./«resource»-queries";
import { «resource»StatusLabel } from "./«resource»-statuses";
import { useDelete«Resource» } from "./use-delete-«resource»";

/** One «resource»: its fields, and the actions that change or delete it. */
export function «Resource»Page() {
  const { «resource»Id } = useParams({ from: "/_app/«resources»/$«resource»Id" });
  const { data: «resource» } = useSuspenseQuery(«resource»Query(«resource»Id));
  const router = useRouter();
  const navigate = useNavigate();
  const delete«Resource» = useDelete«Resource»();
  const [isEditOpen, setIsEditOpen] = useState(false);

  return (
    <DashboardPage
      width="narrow"
      actions={
        <>
          <Button
            variant="secondary"
            icon={TrashIcon}
            onClick={() =>
              // Leave the page first: it would otherwise ask for a «resource» that no longer exists.
              void navigate({ to: "/«resources»" }).then(() => delete«Resource».mutate(«resource»))
            }
          >
            Delete «resource»
          </Button>
          <Button variant="primary" icon={EditIcon} onClick={() => setIsEditOpen(true)}>
            Edit «resource»
          </Button>
        </>
      }
    >
      <Card.Root>
        <Card.Panel>
          <Properties.Root>
            <Properties.Item
              label="Status"
              value={
                <Badge variant={«resource».status === "active" ? "accent" : "neutral"}>
                  {«resource»StatusLabel(«resource».status)}
                </Badge>
              }
            />
            <Properties.Item
              label="Budget"
              value={
                «resource».budget === null ? null : (
                  <span className="tabular-nums">{formatBudget(«resource».budget)}</span>
                )
              }
            />
            <Properties.Item
              label="Due date"
              value={«resource».dueDate === null ? null : formatDueDate(«resource».dueDate)}
            />
            <Properties.Item
              label="Description"
              value={
                «resource».description === "" ? null : (
                  <span className="whitespace-pre-line">{«resource».description}</span>
                )
              }
            />
            <Properties.Item
              label="Updated"
              value={
                <time
                  dateTime={«resource».updatedAt}
                  title={formatFullDate(new Date(«resource».updatedAt))}
                >
                  {formatChangedAt(«resource».updatedAt)}
                </time>
              }
            />
          </Properties.Root>
        </Card.Panel>
      </Card.Root>
      <«Resource»FormDialog
        «resource»={«resource»}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        // The title and breadcrumb come from the route's loader: run it again on the new name.
        onSaved={() => void router.invalidate()}
      />
    </DashboardPage>
  );
}
