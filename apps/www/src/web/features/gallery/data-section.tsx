import { DocumentIcon, MoreIcon } from "@/web/design-system/foundations/icons";
import { List } from "@/web/design-system/molecules/list";
import { Banner } from "@/web/design-system/primitives/banner";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { Icon } from "@/web/design-system/primitives/icon";
import { IconButton } from "@/web/design-system/primitives/icon-button";
import { useToast } from "@/web/design-system/primitives/toast";

import { examplePages } from "./example-pages";
import { PagesTableDemo } from "./pages-table-demo";

const relativeFormat = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
const RECENT_PAGES = examplePages(4);

/** Banners in their four tones, a list of rows, and the data table. */
export function DataSection() {
  const toast = useToast();
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3">
        <Banner
          tone="info"
          title="Your trial ends in 3 days"
          description="Pick a plan to keep your pages published."
          action={<Button variant="primary">Choose a plan</Button>}
        />
        <Banner
          tone="success"
          title="Your domain is connected"
          onDismiss={() => toast.show({ title: "Banner dismissed" })}
        />
        <Banner
          tone="warning"
          title="2 pages link to a deleted page"
          description="Readers will see a missing page until you fix the links."
        />
        <Banner
          tone="danger"
          title="Publishing is paused"
          description="The last payment failed. Update your card to publish again."
          action={<Button>Update card</Button>}
        />
      </div>
      <Card.Root>
        <Card.Panel padding="compact">
          <List.Root label="Recent pages">
            {RECENT_PAGES.map((page, index) => (
              <List.Row
                key={page.id}
                leading={
                  <span className="flex size-8 items-center justify-center rounded-md bg-fill text-secondary-foreground">
                    <Icon icon={DocumentIcon} />
                  </span>
                }
                title={
                  <List.RowLink to="/docs/components" hash="data">
                    {page.name}
                  </List.RowLink>
                }
                description={`Edited by ${page.owner}`}
                meta={relativeFormat.format(-(index + 1) * 2, "hour")}
                action={<IconButton icon={MoreIcon} label={`Actions for ${page.name}`} />}
              />
            ))}
          </List.Root>
        </Card.Panel>
        <Card.Panel padding="none" resize="animate">
          <div className="py-3">
            <PagesTableDemo />
          </div>
        </Card.Panel>
      </Card.Root>
    </div>
  );
}
