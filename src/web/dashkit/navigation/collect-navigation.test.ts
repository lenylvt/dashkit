import { describe, expect, test } from "vite-plus/test";

import { HomeIcon, SettingsIcon, UsersIcon } from "@/web/design-system/foundations/icons";

import { collectNavigation, findHotkeyClashes } from "./collect-navigation";

const route = (fullPath: string, staticData?: object) => ({ fullPath, options: { staticData } });

describe("collectNavigation", () => {
  test("orders groups as the config does and items by order, then label", () => {
    const sections = collectNavigation(
      [
        route("/settings", { title: "Settings", nav: { group: "Account", icon: SettingsIcon } }),
        route("/team", { title: "Team", nav: { group: "Workspace", icon: UsersIcon } }),
        route("/billing", { title: "Billing", nav: { group: "Workspace", icon: UsersIcon } }),
        route("/", { title: "Overview", nav: { group: "Workspace", icon: HomeIcon, order: -1 } }),
      ],
      ["Workspace", "Account"],
    );

    expect(sections.map((section) => section.label)).toEqual(["Workspace", "Account"]);
    expect(sections[0]?.items.map((item) => item.path)).toEqual(["/", "/billing", "/team"]);
  });

  test("leaves out routes without nav, records, and groups the config does not list", () => {
    const sections = collectNavigation(
      [
        route("/invoices/$invoiceId", {
          title: "Invoice",
          nav: { group: "Workspace", icon: HomeIcon },
        }),
        route("/sign-in", { title: "Sign in" }),
        route("/beta", { title: "Beta", nav: { group: "Labs", icon: HomeIcon } }),
      ],
      ["Workspace"],
    );

    expect(sections).toEqual([]);
  });

  test("merges an index route with its layout and prefers nav.label over the title", () => {
    const sections = collectNavigation(
      [
        route("/invoices/", {
          title: "All invoices",
          nav: { group: "Workspace", icon: HomeIcon, label: "Invoices" },
        }),
        route("/invoices", { title: "Invoices", nav: { group: "Workspace", icon: HomeIcon } }),
      ],
      ["Workspace"],
    );

    expect(sections[0]?.items).toHaveLength(1);
    expect(sections[0]?.items[0]).toMatchObject({ path: "/invoices", label: "Invoices" });
  });
});

describe("findHotkeyClashes", () => {
  test("names every page that shares a letter", () => {
    const sections = collectNavigation(
      [
        route("/team", {
          title: "Team",
          nav: { group: "Workspace", icon: UsersIcon, hotkey: "T" },
        }),
        route("/tasks", {
          title: "Tasks",
          nav: { group: "Workspace", icon: UsersIcon, hotkey: "T" },
        }),
        route("/", { title: "Overview", nav: { group: "Workspace", icon: HomeIcon, hotkey: "O" } }),
      ],
      ["Workspace"],
    );

    expect(findHotkeyClashes(sections)).toEqual([["T", ["/tasks", "/team"]]]);
  });
});
