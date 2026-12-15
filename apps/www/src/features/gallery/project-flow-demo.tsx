import { useState } from "react";

import { StepDialog } from "@/web/design-system/molecules/step-dialog";
import { Button } from "@/web/design-system/primitives/button";
import { Field } from "@/web/design-system/primitives/field";
import { Input } from "@/web/design-system/primitives/input";
import { TagInput } from "@/web/design-system/primitives/tag-input";
import { useToast } from "@/web/design-system/primitives/toast";

const PEOPLE = [
  { value: "ada", label: "Ada Lovelace" },
  { value: "grace", label: "Grace Hopper" },
  { value: "alan", label: "Alan Turing" },
  { value: "katherine", label: "Katherine Johnson" },
] as const;

type Person = { value: (typeof PEOPLE)[number]["value"]; label: string };

/** A three-step flow in one dialog; the name step stops Continue until it is filled. */
export function ProjectFlowDemo() {
  const toast = useToast();
  const [name, setName] = useState("");
  const [isNameInvalid, setIsNameInvalid] = useState(false);
  const [team, setTeam] = useState<Array<Person>>([]);
  return (
    <StepDialog
      trigger={<Button variant="primary">Create project</Button>}
      submitLabel="Create project"
      onSubmit={() => toast.show({ title: `${name} created`, type: "success" })}
      onOpenChange={(isOpen) => {
        if (isOpen) {
          setIsNameInvalid(false);
        }
      }}
      canLeaveStep={(stepId) => {
        const isValid = stepId !== "name" || name.trim() !== "";
        setIsNameInvalid(!isValid);
        return isValid;
      }}
      steps={[
        {
          id: "name",
          title: "Name your project",
          description: "You can change it later.",
          content: (
            <Field.Root invalid={isNameInvalid}>
              <Field.Label>Project name</Field.Label>
              <Input
                autoComplete="off"
                value={name}
                onValueChange={(value) => {
                  setName(value);
                  setIsNameInvalid(false);
                }}
              />
              <Field.Error>Give the project a name to continue.</Field.Error>
            </Field.Root>
          ),
        },
        {
          id: "team",
          title: "Invite your team",
          description: "They get an email with a link to the project.",
          content: (
            <TagInput
              label="People"
              placeholder="Type a name"
              options={PEOPLE}
              value={team}
              onValueChange={setTeam}
            />
          ),
        },
        {
          id: "review",
          title: "Check and create",
          content: (
            <p className="text-body text-secondary-foreground text-pretty">
              {name.trim() === "" ? "Your project" : name} with{" "}
              {team.length === 0 ? "only you" : team.map((person) => person.label).join(", ")}.
            </p>
          ),
        },
      ]}
    />
  );
}
