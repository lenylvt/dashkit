import { useState } from "react";

import { Autocomplete } from "@/web/design-system/primitives/autocomplete";
import { Button } from "@/web/design-system/primitives/button";
import { Card } from "@/web/design-system/primitives/card";
import { CheckboxGroup } from "@/web/design-system/primitives/checkbox-group";
import { Combobox } from "@/web/design-system/primitives/combobox";
import type { ComboboxOption } from "@/web/design-system/primitives/combobox";
import { Field } from "@/web/design-system/primitives/field";
import { Fieldset } from "@/web/design-system/primitives/fieldset";
import { Form } from "@/web/design-system/primitives/form";
import { Input } from "@/web/design-system/primitives/input";
import { Meter } from "@/web/design-system/primitives/meter";
import { NumberField } from "@/web/design-system/primitives/number-field";
import { Progress } from "@/web/design-system/primitives/progress";
import { RadioGroup } from "@/web/design-system/primitives/radio-group";

import { TurnstileDemo } from "./turnstile-demo";

const SPEEDS = [
  { value: "standard", label: "Standard", description: "Arrives in 4 to 6 days." },
  { value: "express", label: "Express", description: "Arrives tomorrow before noon." },
] as const;

const TOPICS = [
  { value: "product", label: "Product updates" },
  { value: "tips", label: "Tips and guides" },
  { value: "billing", label: "Billing" },
] as const;

const COUNTRIES: ReadonlyArray<ComboboxOption<string>> = [
  "Belgium",
  "Canada",
  "France",
  "Germany",
  "Italy",
  "Japan",
  "Spain",
  "Switzerland",
  "United Kingdom",
  "United States",
].map((country) => ({ value: country.toLowerCase(), label: country }));

const TAGS = ["Design", "Engineering", "Marketing", "Research", "Sales"];

type Speed = (typeof SPEEDS)[number]["value"];
type Topic = (typeof TOPICS)[number]["value"];

/** Choices, numbers, searchable fields and measures, inside one form. */
export function FormsSection() {
  const [speed, setSpeed] = useState<Speed | null>("standard");
  const [topics, setTopics] = useState<Array<Topic>>(["product"]);
  const [seats, setSeats] = useState<number | null>(3);
  const [country, setCountry] = useState<ComboboxOption<string> | null>(null);
  const [tag, setTag] = useState("");

  return (
    <Card.Root className="grid grid-cols-1 sm:grid-cols-2">
      <Card.Panel className="sm:col-span-2">
        <Form onSubmit={(event) => event.preventDefault()}>
          <Fieldset.Root>
            <Fieldset.Legend>Order</Fieldset.Legend>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <Field.Root name="company" invalid>
                <Field.Label>Company</Field.Label>
                <Input autoComplete="organization" defaultValue="" />
                <Field.Description>Shown on the invoice.</Field.Description>
                <Field.Error>Enter the company to bill.</Field.Error>
              </Field.Root>
              <RadioGroup
                label="Delivery speed"
                options={SPEEDS}
                value={speed}
                onValueChange={setSpeed}
              />
              <CheckboxGroup
                label="Email me about"
                options={TOPICS}
                value={topics}
                onValueChange={setTopics}
              />
              <NumberField label="Seats" value={seats} onValueChange={setSeats} min={1} max={50} />
              <Combobox
                label="Country"
                placeholder="Search countries"
                options={COUNTRIES}
                value={country}
                onValueChange={setCountry}
                emptyLabel="No country matches. Check the spelling."
              />
              <Autocomplete
                label="Team"
                placeholder="Type or pick a team"
                suggestions={TAGS}
                value={tag}
                onValueChange={setTag}
              />
            </div>
          </Fieldset.Root>
          <Button variant="primary" type="submit" className="self-end">
            Place order
          </Button>
        </Form>
      </Card.Panel>
      <Card.Panel>
        <Progress label="Uploading invoice.pdf" value={64} />
      </Card.Panel>
      <Card.Panel>
        <Meter label="Storage used" value={0.72} max={1} format={{ style: "percent" }} />
      </Card.Panel>
      <Card.Panel className="sm:col-span-2">
        <TurnstileDemo />
      </Card.Panel>
    </Card.Root>
  );
}
