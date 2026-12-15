# Design system index

Read this before deciding a component does not exist. Primitives know nothing about the product;
molecules are built from primitives; features build from both. Imports only go down that list.

## Foundations

- tokens: raw OKLCH palettes and the semantic variables components use. `@/web/design-system/foundations/tokens.css` `divider` is the hairline between rows and groups.
- base.css, typeset.css: the page defaults (focus ring, selection, theme switch) and the `.typeset` prose class, written only with tokens. `@/web/design-system/foundations/`
- cn: joins classes, a later one wins. `@/web/design-system/foundations/cn`
- springs: the three motion tiers (fast, moderate, slow) and enter and exit values. `@/web/design-system/foundations/springs`
- icons: the app's icon set, the only import of an icon library. `@/web/design-system/foundations/icons`
- density: DensityProvider and useDensity, the default or compact size step of a region. `@/web/design-system/foundations/density`
- theme: applySystemTheme (once at startup), useTheme (light or dark in use), and the person's choice: `THEME_PREFERENCES` (system, light, dark), useThemePreference, setThemePreference. `@/web/design-system/foundations/theme`
- direction: DirectionProvider, the reading direction from `<html dir>` for every Base UI part; wraps the app once. `@/web/design-system/foundations/direction`
- motion-provider: LazyMotion and reduced motion, wrapped once at the root. `@/web/design-system/foundations/motion-provider`
- contentSwapVariants: Page side-by-side in place, the Motion variants for content swapping inside one surface (StepDialog's steps, the phone menu's tabs): enters from the side it comes from, leaves the other way with a blur. With AnimatePresence popLayout and a measured height. `@/web/design-system/foundations/content-swap`
- use-measure: an element's size, to animate height between known values. `@/web/design-system/foundations/use-measure`
- useLocalStorage: a value kept across reloads, checked by its Zod schema on read (a stale entry gives the fallback), shared by every reader and tab: `[value, setValue, remove]`. `@/web/design-system/foundations/use-local-storage`
- useDebouncedValue: the value once it stops changing (250ms), for a search that queries as typing pauses. `@/web/design-system/foundations/use-debounced-value`
- useMediaQuery: whether a media query matches, kept current. Prefer CSS breakpoints; this is for behaviour, not looks. `@/web/design-system/foundations/use-media-query`
- useOnlineStatus: whether the browser is online, to say so before an action fails. `@/web/design-system/foundations/use-online-status`
- useClipboard: `copy(text)` resolves false when blocked; `isCopied` stays true 1.5s for an in-place check. CopyButton is built on it. `@/web/design-system/foundations/use-clipboard`
- menu-row: `MENU_ROW` and `MENU_GROUP_LABEL`, the one look of rows in every list popup. `@/web/design-system/foundations/menu-row`
- chip: `CHIP` and `CHIP_REMOVE`, the one look of a removable pill (Chip, TagInput). `@/web/design-system/foundations/chip`
- field-surface: `FIELD_TRIGGER`, the closed field that opens a popup (Select, DatePicker), lined up with Input. `@/web/design-system/foundations/field-surface`
- format-number, format-date: `formatNumber`, `formatRelativeTime`, `formatFullDate`, `formatDay`, one Intl formatter each for the reader's locale. `@/web/design-system/foundations/`
- popup-offset: `POPUP_OFFSET.list` (6px, menus, selects, tooltips) and `.panel` (8px, popovers, previews, navigation), the gap between a popup and its trigger. `@/web/design-system/foundations/popup-offset`
- track: `TRACK` and `TRACK_FILL`, the one rail of Slider, Progress and Meter. `@/web/design-system/foundations/track`
- transitions: CSS utilities for Base UI parts on the spring tiers: `transition-popup`, `-tooltip`, `-dialog`, `-panel`, `-toast` + `-toast-content`, `-backdrop`, `-instant-in`, `-collapse` (grid rows 0fr → 1fr), `animate-enter` (used through Enter), `-nav-content`, `-resize`; sizing from Base UI variables `min-w-anchor`, `max-h-available`, `size-popup`; `pressable` (0.97 on press) and `hit-area` (44px on touch) for every control. `@/web/design-system/foundations/transitions.css`

## Primitives

- Button: runs an action, with a label. `variant` primary (the one main action) | secondary | ghost (toolbars, rows) | danger; `icon`, `trailingIcon`, `hotkey` (key caps + aria-keyshortcuts); `status` idle | pending | success with `pendingLabel` / `successLabel` swaps the label in place; `disabledReason` explains a disabled button. Use IconButton for an icon alone, Link to navigate. `@/web/design-system/primitives/button`
- IconButton: runs an action shown by an icon alone; needs a label. Use CopyButton to copy a value, Toggle for a button that stays pressed, Toolbar.Button inside a Toolbar. `@/web/design-system/primitives/icon-button`
- IconSwap: one icon replaced by another in place (shrink, blur, grow), as an IconButton's icon when its state changes: copy then check, sidebar open then closed. `@/web/design-system/primitives/icon-swap`
- NumberChange: a number that changes while people watch it (a count, a total); only the changed digits cross-fade. For a number that does not change, `formatNumber` from `foundations/format-number`. `@/web/design-system/primitives/number-change`
- TextSwap: one label replaced by another in the same width ("Save" → "Saving…" → "Saved"); Button uses it through `status`, reach for it directly only outside a button. `@/web/design-system/primitives/text-swap`
- LiveRegion: announces a change to screen readers without showing it ("Saved", "3 selected"); keep it mounted and change its text. `urgency="assertive"` only for urgent errors. `@/web/design-system/primitives/live-region`
- ActivePill: the pill under the selected tab or segment, sliding between items (Tabs sliding); used by Tabs and SegmentedControl, and by any new picker of one item in a row, with `activeLabelClass` on its items. `@/web/design-system/primitives/active-pill`
- Sheet: `Sheet.Root stops="full" | "half-full"` > `Sheet.Trigger` + `Sheet.Popup` > `Sheet.Title`, `Sheet.Description`, `Sheet.Close`; a panel rising from the bottom on phones, dragged between stops or down to close. On wide screens use Drawer or Dialog. `@/web/design-system/primitives/sheet`
- ComboboxPopup: the filtered list shared by Combobox and TagInput; internal to them. `@/web/design-system/primitives/combobox-popup`
- TagInput: several values from a list as chips inside the field (type, Enter to add, Backspace or × to remove). Use Combobox for one value, CheckboxGroup for a few fixed options. `@/web/design-system/primitives/tag-input`
- Calendar: a month of days for the reader's locale (week start, names): one date, or `mode="range"` for a start and an end with the days between shaded (`months={2}` shows two months from 640px). Arrow keys by day and week, Page Up and Down by month, today marked with a dot. In a form, use DatePicker. `@/web/design-system/primitives/calendar`
- calendarDates: the date math behind Calendar (days and months added, the 6-week grid, the reader's week start) and the `DateRange` type. `@/web/design-system/primitives/calendar-dates`
- Pagination: previous, next and the page numbers (a pill slides to the current one; "Page 3 of 12" on phones). Keep the page in the URL. Under a DataTable or List that is not virtualized. `@/web/design-system/primitives/pagination`
- Chip: a removable pill (an active filter, a value that can be taken back), its × named "Remove …". Use Badge for a status that cannot be removed, TagInput for tags typed into a field. `@/web/design-system/primitives/chip`
- Icon: renders a glyph from the icon set at the region's icon size; `size="small"` inside key caps and badges. `@/web/design-system/primitives/icon`
- Input: a one-line text field, with an optional icon and trailing content; inside Field for its label and error. For a number use NumberField, a value from a list Combobox, suggestions Autocomplete, a one-time code OtpField. `@/web/design-system/primitives/input`
- Textarea: several lines of text (a description, a note), growing from three lines, with the same edge and states as Input. Pair it with a Field. `@/web/design-system/primitives/textarea`
- CodeBlock: a command or a short snippet in mono with a CopyButton, scrolling sideways when long (install commands, API keys, config). Prose code goes in `.typeset`. `@/web/design-system/primitives/code-block`
- Turnstile: Cloudflare's bot check on a public form (sign-up, contact); invisible unless Cloudflare needs a click (`appearance` interaction-only | always), follows the theme, hands `onToken` the proof the server checks. `@/web/design-system/primitives/turnstile`
- CopyButton: copies a value and confirms in place (copy icon swaps to a check, tooltip says "Copied"). `@/web/design-system/primitives/copy-button`
- Kbd: one key cap. Use Shortcut to show a whole shortcut. `@/web/design-system/primitives/kbd`
- Shortcut: the key caps of a chord or a "G then I" sequence, for the user's platform. `@/web/design-system/primitives/shortcut`
- SegmentedControl: picks one of two to five views that apply at once. Use Tabs when the content below changes. `@/web/design-system/primitives/segmented-control`
- Switch: a setting that applies at once, with its visible label; `layout="row"` for a settings row. Use Checkbox for a choice saved with a form. `@/web/design-system/primitives/switch`
- Checkbox: one choice saved with a form, with its visible label and an optional description. Use CheckboxGroup for several, Switch for a setting that applies at once. `@/web/design-system/primitives/checkbox`
- Banner: a message that stays in the page about its state (info, success, warning, danger), with an action and an optional close. For the outcome of an action, use Toast. `@/web/design-system/primitives/banner` Built on `Card`, so it shares its surface, ring and radii.
- Breadcrumb: `Breadcrumb.Root` > `Breadcrumb.Item` (typed router links) … `Breadcrumb.Current`; where a nested page sits, in PageHeader's breadcrumb slot. `@/web/design-system/primitives/breadcrumb`
- Card: `Card.Root` (the ring) with one or more `Card.Panel` (the content); `resize="animate"` on a panel whose content changes (tabs, Reveal, steps) so its height follows instead of jumping. `@/web/design-system/primitives/card`
- Badge: a short mono label for a category or status (Design, Code, Beta); never a button. `@/web/design-system/primitives/badge`
- BrandMark: the product's mark, its icon on the accent: `default` beside the name (Sidebar.Header), `large` alone above a title (FocusedPage). `@/web/design-system/primitives/brand-mark`
- Avatar: a person's picture, or their initials. Use AvatarGroup for several people. `@/web/design-system/primitives/avatar`
- AvatarGroup: overlapping avatars with a "+N" count of the rest. `@/web/design-system/primitives/avatar-group`
- Skeleton: a placeholder shaped like the content (`shape="text" | "circle" | "block"`, sized with className), pulsing once a second down to half opacity; only inside Reveal's `skeleton`. `@/web/design-system/primitives/skeleton`
- Reveal: skeleton loader and reveal (transitions.dev): the skeletons pulse; when the content arrives, both sit in the same slot and cross-fade over 400ms with a matching 2px blur; going back to loading snaps. Every loading view goes through it; in a `Card.Panel resize="animate"` when the content is taller. `@/web/design-system/primitives/reveal`
- Enter: `Enter.Group order={n}` and `Enter.Words text`, split and stagger for an entrance that is the point (hero, empty-state headline, first step): groups 100ms apart, words 80ms. Never on routine screens. `@/web/design-system/primitives/enter`
- Field: `Field.Root` > `Field.Label`, an Input, `Field.Description`, `Field.Error`; ties label, help and error to the control. `@/web/design-system/primitives/field` Shakes once when it turns invalid (Error state shake), next to its error text.
- Select: picks one value from a short list, with a visible label. Use Combobox for a long or searchable list, SegmentedControl for two to five options shown at once. `@/web/design-system/primitives/select`
- Slider: picks a number in a range; visible label and formatted value, diamond thumb. Use NumberField for an exact number. `@/web/design-system/primitives/slider`
- OtpField: a one-time code, one box per character, paste fills all. `@/web/design-system/primitives/otp-field`
- Tabs: `Tabs.Root` > `Tabs.List` > `Tabs.Tab`, then `Tabs.Panel`; switches the content below. Use SegmentedControl when the same content changes mode. `@/web/design-system/primitives/tabs`
- Tooltip: a short label on hover and focus, with an optional shortcut; `TooltipProvider` wraps the app once. Never holds anything needed to act: use Popover for content, PreviewCard for a link preview. `@/web/design-system/primitives/tooltip`
- Menu: `Menu.Root` > `Menu.Trigger` + `Menu.Popup` > `Menu.Item`, `Menu.CheckboxItem`, `Menu.Group` + `Menu.GroupLabel`, `Menu.Separator`, nested `Menu.SubmenuRoot` > `Menu.SubmenuTrigger` + `Menu.Popup side="right"`; actions opened from a button. Use Select to pick a value, ContextMenu for right click, Menubar for File / Edit / View menus. `@/web/design-system/primitives/menu`
- Dialog: `Dialog.Root` > `Dialog.Trigger` + `Dialog.Popup` > `Dialog.Title`, `Dialog.Description`, `Dialog.Footer` with `Dialog.Close`; a focused task over the page. Use Drawer to keep the page in view, AlertDialog only to confirm what cannot be undone. `@/web/design-system/primitives/dialog`
- Drawer: `Drawer.Root` > `Drawer.Trigger` + `Drawer.Popup` > `Drawer.Title`, `Drawer.Description`, `Drawer.Close`; a side panel, swipe to close. `side="start"` for a side panel of filters or details. `@/web/design-system/primitives/drawer`
- Toast: `ToastProvider` wraps the app once; `useToast().show({ title, type, action })` reports the outcome of async work. `@/web/design-system/primitives/toast`
- Link: navigates to a route (typed `to`) or, with `href`, another site; `variant="inline"` in a sentence, `"more"` for "Learn more" with a chevron that shifts on hover, `"quiet"` for a record's name in a table (underlined on hover). Use Button to run an action. `@/web/design-system/primitives/link`
- Separator: a line between two groups, horizontal or vertical. Prefer space; use a line when space alone does not read. `@/web/design-system/primitives/separator`
- Toggle: an icon button that stays pressed (Bold, Pin), named for its on state. Use ToggleGroup for several, Switch for a setting. `@/web/design-system/primitives/toggle`
- ToggleGroup: several icon toggles that can be on together (Bold, Italic). Use SegmentedControl for one view among several. `@/web/design-system/primitives/toggle-group`
- Toolbar: `Toolbar.Root` > `Toolbar.Button`, `Toolbar.Group`, `Toolbar.Separator`; a row of icon actions on one object, one tab stop, arrows inside. `@/web/design-system/primitives/toolbar`
- RadioGroup: picks one of a few options that each need a line and a description. Use Select for a short list in a field, SegmentedControl for views. `@/web/design-system/primitives/radio-group`
- CheckboxGroup: several options picked together under one visible question. `@/web/design-system/primitives/checkbox-group`
- NumberField: an exact number, typed or stepped with − and +, formatted in the locale. Use Slider for an approximate value in a range. `@/web/design-system/primitives/number-field`
- Combobox: picks one value from a long list by typing to filter it. Use Select for a short list, Autocomplete for free text. `@/web/design-system/primitives/combobox`
- Autocomplete: free text with suggestions as you type. Use Combobox to force a value from the list. `@/web/design-system/primitives/autocomplete`
- Fieldset: `Fieldset.Root` > `Fieldset.Legend`, then Fields; groups related fields under one visible name. `@/web/design-system/primitives/fieldset`
- Form: the `<form>` around Fields: shows the errors it is given, focuses the first invalid field, Enter submits. `@/web/design-system/primitives/form`
- Progress: how far a task has gone, with label and value; `null` while unknown. Use Meter for a measurement. `@/web/design-system/primitives/progress`
- Meter: a measurement in a known range (storage used), with label and value. Use Progress for a task. `@/web/design-system/primitives/meter`
- ScrollArea: a scrolling region with a thin scrollbar that shows while scrolling or hovered. `@/web/design-system/primitives/scroll-area`
- Collapsible: `Collapsible.Root` > `Collapsible.Trigger` + `Collapsible.Panel`; one section that opens and closes. Use Accordion for a list of sections. `@/web/design-system/primitives/collapsible`
- Accordion: `Accordion.Root` > `Accordion.Item` > `Accordion.Trigger` + `Accordion.Panel`; sections that open one at a time (FAQ, settings groups). `@/web/design-system/primitives/accordion`
- Popover: `Popover.Root` > `Popover.Trigger` + `Popover.Popup` > `Popover.Title`, `Popover.Description`; interactive content next to a control. Use Tooltip for a label, Menu for actions, Dialog for a whole task. `@/web/design-system/primitives/popover`
- PreviewCard: `PreviewCard.Root` > `PreviewCard.Trigger` (a link) + `PreviewCard.Popup`; previews where a link goes on hover or focus. Never the only way to information. `@/web/design-system/primitives/preview-card`
- AlertDialog: `AlertDialog.Root` > `AlertDialog.Trigger` + `AlertDialog.Popup` > `AlertDialog.Title`, `AlertDialog.Description`, `AlertDialog.Footer` with `AlertDialog.Close`; confirms only what cannot be undone. Everything else acts at once with Undo. `@/web/design-system/primitives/alert-dialog`
- ContextMenu: `ContextMenu.Root` > `ContextMenu.Trigger` (an area) + `ContextMenu.Popup` > `ContextMenu.Item`, `CheckboxItem`, `Group` + `GroupLabel`, `Separator`, `SubmenuRoot` + `SubmenuTrigger` (the Menu items); right click and long press, appears at once. Repeats actions found in a Menu button. `@/web/design-system/primitives/context-menu`
- Menubar: `Menubar.Root` > `Menu.Root` > `Menubar.Trigger` + `Menu.Popup`; File / Edit / View menus of a desktop-style app. Most apps need a Menu button instead. `@/web/design-system/primitives/menubar`
- NavigationMenu: `NavigationMenu.Root` > `NavigationMenu.List` > `NavigationMenu.Item` > `NavigationMenu.Trigger` + `NavigationMenu.Content` > `NavigationMenu.Link`; a site's top navigation with panels of links. `@/web/design-system/primitives/navigation-menu`

## Molecules

A component moves here from a feature once two unrelated features use it.

- AppShell: the frame of every page: the Sidebar (collapsible to icons, `collapseHotkey` from app-hotkeys.ts) and the page in an inset surface; under 768px the page fills the screen and the sidebar opens from the Menu pill at the bottom (MobileMenu). Wrap the app's pages in it once, in a layout route. `@/web/design-system/molecules/app-shell` Collapsing animates the width on the slow tier while labels fade with it (Interfaces issue 10). The page is one surface flush with the window, rounded only on the sidebar side; there is no bar above the page: the sidebar toggle floats at its top start corner, in a column the page keeps free.
- Sidebar: `Sidebar.Root` > `Sidebar.Header`, `Sidebar.Group` > `Sidebar.Item` (router link with icon, label, count), `Sidebar.Footer`; the app's main navigation inside AppShell. For sections within a page, use Tabs. `@/web/design-system/molecules/sidebar`
- MobileMenu: the phone's navigation, placed by AppShell (never by hand): a "Menu" pill at the bottom that grows into a floating panel of the same Sidebar, one Sidebar.Group per tab, opening on the current page's group; a tab change swaps the list side by side as StepDialog's steps do; the links come in one by one from the bottom as the surface grows (40ms apart) and leave from the top as it shrinks back, the reverse; closes on navigation, a tap outside or Escape. `@/web/design-system/molecules/mobile-menu`
- Properties: `Properties.Root` > `Properties.Item` (label, value; null reads "Not set"): the fields of one record on its page, in a `Card.Panel`. Use SettingsSection for settings that apply at once. `@/web/design-system/molecules/properties`
- FocusedPage: a page with one task and no navigation (sign in, first account, accept an invite): the mark, a title, the form in a card, one way out below. Pages with navigation sit in AppShell instead. `@/web/design-system/molecules/focused-page`
- PageHeader: the top of every page: breadcrumb, title (`text-display`), description, actions, and Tabs below. Every page starts with it. `@/web/design-system/molecules/page-header`
- DataTable: records in sortable columns (sort kept in the URL), selectable rows with bulk actions, a Menu per row, the four states (skeleton rows, empty, error, rows), virtualized past 100 rows. For a few rows with a name and details, use List. Sits in a `Card.Panel padding="none"`, whose background its sticky header matches. `@/web/design-system/molecules/data-table` Columns have fixed widths (`width`: fill, small, medium), so scrolling never resizes them; cells truncate.
- VirtualRows: the visible rows of a long table body; internal to DataTable, never used on its own. `@/web/design-system/molecules/virtual-rows`
- DataTableSkeleton: the loading state of a DataTable, shaped like it; internal to DataTable. `@/web/design-system/molecules/data-table-skeleton`
- List: `List.Root` > `List.Row` (leading, title or `List.RowLink`, description, meta, action; `descriptionOverflow="wrap"` when the description is what the reader came for); rows that touch, the whole row clickable when its title is a RowLink. For columns, sorting or selection, use DataTable. `@/web/design-system/molecules/list`
- FilterBar: narrows a DataTable or List: search with a clear button, filter controls (Select, Combobox, ToggleGroup with hidden labels), a Chip per filter in effect and "Clear filters". The URL holds every value. `@/web/design-system/molecules/filter-bar`
- SettingsSection: `SettingsSection.Root` (heading, description, one card) > `SettingsSection.Row` (name and description, control at the end: Switch `layout="control"`, Select `labelVisibility="hidden"`, a Button). `loading` ({ isLoading, label }) shows skeleton rows through Reveal for rows from the server. Every settings page; changes apply at once, no Save. `@/web/design-system/molecules/settings-section`
- StepDialog: a task in steps inside one Dialog: "Step 2 of 3" and a bar per step, the step crossing over while the height follows, Back and Continue to the end, then the submit label; `canLeaveStep` holds a step with errors. `@/web/design-system/molecules/step-dialog`
- StatCard: one key number of a dashboard: label, value (NumberChange), change with arrow and good or bad color (`goodDirection`), Reveal while loading. Several in a grid. `@/web/design-system/molecules/stat-card`
- DatePicker: a date in a form: a field showing it in the reader's locale, opening a Calendar that closes once it is picked; `mode="range"` for a span (a flight out and back, a stay), shown as "Dec 3 – 10, 2026". `@/web/design-system/molecules/date-picker`
- FileDropzone: drop or choose files, then each upload with its Progress and cancel, retry or remove; the feature uploads and passes progress back. `@/web/design-system/molecules/file-dropzone`
- Timeline: `Timeline.Root` > `Timeline.Item` (icon or Avatar, what happened, when: relative in words, exact on hover); an activity feed or history. For records to act on, use List. `@/web/design-system/molecules/timeline`
- EmptyState: the empty view of a data view: icon, what belongs here, what to do next, one action. `@/web/design-system/molecules/empty-state`
- CommandMenu: the ⌘K menu: every command, searchable, grouped, with its shortcut; Escape clears the search, then closes. Mount one, in the root route. `@/web/design-system/molecules/command-menu`
- CommandMenuProvider: holds whether the command menu is open; `useCommandMenu()` opens or toggles it from any screen. `@/web/design-system/molecules/command-menu-provider`

## Charts

The `charts` add-on: bklit's charts (MIT, `charts/LICENSE`) on the design system's tokens, springs and NumberChange. A chart is composed from its parts. Series take `var(--chart-1)` to `var(--chart-5)` in that order, never cycled (a sixth folds into "Other"); two series or more get a ChartLegend; light slots 2 to 5 sit under 3:1, so every chart sits in a ChartFrame for its table view.

- ChartFrame: a chart in a card with its title, description and a Chart / Table switch; the table shows the same rows (`columns`, `rows`). Every chart sits in one. `minWidth="wide"` keeps a chart whose labels would collide (sankey, waterfall) at 480px and scrolls it sideways on phones. `@/web/design-system/charts/chart-frame`
- LineChart: values over time: `LineChart data` (rows with a `date`) > `Grid horizontal`, `Line dataKey`, `XAxis`, `ChartTooltip rows`. For a volume over time, AreaChart; for categories, BarChart. `@/web/design-system/charts/line-chart` `@/web/design-system/charts/line`
- AreaChart: a volume over time, filled under its line: `AreaChart` > `Grid`, `Area dataKey`, `XAxis`, `ChartTooltip`. `@/web/design-system/charts/area-chart` `@/web/design-system/charts/area`
- BarChart: values compared across categories: `BarChart data xDataKey` > `Grid`, `Bar dataKey fill lineCap="round"` per series, `BarXAxis`, `ChartTooltip`. `@/web/design-system/charts/bar-chart` `@/web/design-system/charts/bar` `@/web/design-system/charts/bar-x-axis`
- PieChart: parts of one whole, five at most, as a donut (`innerRadius`, `padAngle`, `cornerRadius`): `PieChart data` > `PieSlice index` per row, `PieCenter defaultLabel`, beside a ChartLegend. `@/web/design-system/charts/pie-chart` `@/web/design-system/charts/pie-slice` `@/web/design-system/charts/pie-center`
- RingChart: progress of up to five goals toward their target (`value`, `maxValue`): `RingChart data` > `Ring index` per goal, `RingCenter`, beside a ChartLegend with `showProgress`. For one goal, Progress. `@/web/design-system/charts/ring-chart` `@/web/design-system/charts/ring` `@/web/design-system/charts/ring-center`
- FunnelChart: how many people reach each step of a flow, with the share kept at each step. `@/web/design-system/charts/funnel-chart`
- LineSparkline, AreaSparkline, BarSparkline: a trend beside a number, without axes (`data`, `dataKey`, `height`). `@/web/design-system/charts/sparkline`
- ChartLegend: the series' names with their colours, and optionally values (`showValue`) or progress bars (`showProgress`). `@/web/design-system/charts/chart-legend`
- Grid, XAxis, ChartTooltip: a chart's recessive grid, its time axis and the hover crosshair with a panel of values; `rows` names the series in the panel. `@/web/design-system/charts/grid` `@/web/design-system/charts/x-axis` `@/web/design-system/charts/tooltip/chart-tooltip`
- CandlestickChart: a price's open, high, low and close per period: `CandlestickChart data` (rows with `date open high low close`) > `Candlestick`, `XAxis`, `ChartTooltip`. `@/web/design-system/charts/candlestick-chart`, `@/web/design-system/charts/candlestick`
- LiveLineChart: a value that streams in (prices, load), its window scrolling: `LiveLineChart data value window` (points `{ time, value }`, seconds) > `LiveLine dataKey`, `LiveXAxis`, `LiveYAxis`. `@/web/design-system/charts/live-line-chart`, `@/web/design-system/charts/live-line`, `@/web/design-system/charts/live-x-axis`, `@/web/design-system/charts/live-y-axis`
- ProfitLossLine: a balance above and below zero, in `--chart-positive` and `--chart-negative`, inside a `LineChart`; `profitLossColor(value)` colours its tooltip row and `ProfitLossLegend` names both sides. `@/web/design-system/charts/profit-loss-line`, `@/web/design-system/charts/profit-loss-legend`
- ParticleLine: a line drawn by particles in WebGL, inside a `LineChart`, for one headline chart per page; its `colors` take tokens, resolved by `useResolvedColors`. Prefer `Line` everywhere else. `@/web/design-system/charts/particle-line`, `@/web/design-system/charts/use-resolved-colors`
- ComposedChart: bars, lines, dots and candles on one time axis (never two value axes for two measures): `ComposedChart data xDataKey` > `SeriesBar`, `Line`, `Scatter`, `Candlestick`. `@/web/design-system/charts/composed-chart`, `@/web/design-system/charts/series-bar`
- Waterfall: how a total is built, step by step: `waterfallData(rows)` into a `BarChart` > `Bar baseKey="waterfallStart" dataKey="waterfallEnd" colorKey="waterfallColor"`. `@/web/design-system/charts/waterfall`
- Box plot: a distribution per category (median, middle half, range, outliers): `boxPlotData(rows)` into a `BarChart` > `BarWhisker`, `Bar baseKey="boxQ1" dataKey="boxQ3"`, `BarTick valueKey="boxMedian"`. `@/web/design-system/charts/box-plot`, `@/web/design-system/charts/bar-whisker`
- ScatterChart: one dot per observation over time, to show spread and clusters: `ScatterChart data` > `Grid`, `Scatter dataKey fill` per series, `XAxis`. `@/web/design-system/charts/scatter-chart`, `@/web/design-system/charts/scatter`
- HeatmapChart: a count per day as a calendar (weeks × weekdays), on the one-hue `--chart-scale-*` ramp: `HeatmapChart data` (columns of `bins`) > `HeatmapCells`, `HeatmapXAxis`, `HeatmapYAxis`, `HeatmapTooltip`, then `HeatmapLegend`. `@/web/design-system/charts/heatmap/heatmap-chart`
- RadarChart: a few series scored on the same five to eight measures: `RadarChart data metrics` > `RadarGrid`, `RadarAxis`, `RadarLabels`, `RadarArea index` per series. `@/web/design-system/charts/radar-chart`
- RadialChart: a cycle on a clock face (hours of a day, months of a year): `RadialChart data series xDataKey` > `RadialAxis`, `RadialLine` or `RadialBar`, `RadialScrubber`, `RadialCenter`. `@/web/design-system/charts/radial-chart`
- Gauge: one value against its range, as a notched dial: `Gauge value centerValue defaultLabel suffix`. Prefer `StatCard` when the range does not matter. `@/web/design-system/charts/gauge`
- SunburstChart: a hierarchy's parts, ring by ring, zoomable: `SunburstChart data` (a tree of `{ name, value, children }`) > `SunburstSegment index` per arc from `buildArcs(data)`, `SunburstCenter`, `SunburstLabels`. `@/web/design-system/charts/sunburst-chart`
- SankeyChart: quantities flowing between steps (source → page → outcome): `SankeyChart data` (`nodes`, `links` by index) > `SankeyLink`, `SankeyNode`, `SankeyTooltip`. Prefer `FunnelChart` for one path. `@/web/design-system/charts/sankey/sankey-chart`
- GanttChart: tasks over time with progress, today and dependencies: `GanttChart data config today` > `GanttLabels`, `GanttAxis`, `GanttToday`, `GanttGrid`, `GanttBars`, `GanttDependencies`, `GanttTooltip`; `GanttScaleToggle` switches week and month. `@/web/design-system/charts/gantt/gantt-chart`
- ChoroplethChart: a value per region on a map, from GeoJSON the project provides (world-atlas with topojson-client works): `ChoroplethChart data` > `ChoroplethFeature getFeatureColor` on the `--chart-scale-*` ramp, `ChoroplethTooltip`. `@/web/design-system/charts/choropleth/choropleth-chart`
