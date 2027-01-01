# UIHop

119 free React components for real products: forms, charts, motion, overlays, and the moments when something goes wrong.

- **You own the source.** Copy a component into your app and change what you like.
- **Your look.** They use the standard shadcn colour names and Tailwind classes.
- **For everyone.** Keyboard, screen readers, dark mode, right-to-left text and reduced motion are part of each one.
- **Quiet.** The components send no requests of their own and contain no tracking. Voice input uses the speech service of the browser, which may send audio to its maker.

## What you need
React 19, Tailwind CSS 4 and the shadcn setup: its colour variables and `cn` in `@/lib/utils`.
Some components also need [`@base-ui/react`](https://base-ui.com) or [`lucide-react`](https://lucide.dev). Their `item.json` lists the exact version.

## Use a component

**Copy it.** Put the files from `registry/<name>/` into `components/ui/` of your app.
`registryDependencies` in `item.json` names the other components it needs.

**Or install it with the shadcn tool.** Build the registry, serve it, and add a component from your app:

```bash
npm run build
npx serve dist -l 3000
# in your app
npx shadcn@latest add http://localhost:3000/r/button.json
```

To host it yourself, set the address first: `REGISTRY_URL=https://example.com/r npm run build`.

Every `item.json` has an example, the props, the keyboard behaviour, and when not to use the component.

## Components

### Actions
- [Button](registry/button): Four styles, text and icon sizes, and a pending state that keeps its width.
- [Copy button](registry/copy-button): Copies and says so. When the browser refuses, it opens the text already selected, so nobody is stuck.
- [Split button](registry/split-button): One usual action, and a menu with other ways to do the same thing.
- [Theme switch](registry/theme-switch): Light, dark, or the same as the computer. No extra package, and the page never starts in the wrong theme.
- [Toolbar](registry/toolbar): Tools in groups. One Tab stop, then the arrow keys. A tool that is on stays down.

### Forms
- [Autocomplete](registry/autocomplete): A text field that suggests while people type and accepts anything they write. Old answers never replace newer ones, and a failed search never blocks the form.
- [Checkbox](registry/checkbox): A native checkbox with a label, a description and a dash for partly selected lists.
- [Code input](registry/code-input): A one-time code typed on keys that stay down. Paste and phone autofill work, because there is one real input.
- [Colour input](registry/color-input): Pick a swatch, use the device picker or paste a hex value. See which text colour reads best and its contrast ratio.
- [Combobox](registry/combobox): Search a list and choose one result. Closing the list keeps the previous choice.
- [Date picker](registry/date-picker): Type a date in your own way or pick it. A calendar page shows the day that was understood, and it asks when 03/04 is unclear.
- [Date range](registry/date-range): A start and an end joined by the number of days between them. Type both, press them in one calendar, or take a ready-made range.
- [Field](registry/field): Connects a label, a hint and an error to one control.
- [File upload](registry/file-upload): Drop or choose files. Each one has its own progress, failure and second try, and limits are explained before and after.
- [Image crop](registry/image-crop): Choose the part of a photo for a profile picture: move, zoom and rotate. Gives you a square JPEG.
- [Inline edit](registry/inline-edit): Edit text in its place. A save that fails keeps what people typed.
- [Input](registry/input): A text input with room for an icon, a currency or a unit.
- [Language picker](registry/language-picker): A list of languages, each with its own name, so everyone finds theirs even when they cannot read the page.
- [Money input](registry/money-input): An amount with its currency always in view. Reads both decimal styles, and asks when an amount is unclear.
- [Month picker](registry/month-picker): Choose a month of a year, for a report, an invoice or a card. Months outside the limits cannot be chosen.
- [Multi-select](registry/multi-select): Choose several from a list. Every choice stays in view and can be removed on its own.
- [Number input](registry/number-input): A quantity between two keys, with steps, limits and a unit. Typed numbers are never changed in silence.
- [Password input](registry/password-input): Reveal a password briefly and show a local strength estimate for new passwords.
- [Phone input](registry/phone-input): A phone number with its country. Paste it in any style, and it finds the country and the spaces.
- [Radio cards](registry/radio-cards): One choice from a few options that need a title and an explanation.
- [Radio group](registry/radio-group): One choice from a few short options. The chosen key stays down.
- [Search input](registry/search-input): A search field that empties with one press, takes a shortcut and shows quietly that a search is running.
- [Select](registry/select): One choice from a list, with descriptions and full keyboard support.
- [Slider](registry/slider): Drag for about the right value, or type the exact one in the field beside it.
- [Switch](registry/switch): Turns a setting on or off at once.
- [Tag input](registry/tag-input): Turn a pasted list into editable tags. Correct one value without starting over.
- [Textarea](registry/textarea): Longer text, with an option to grow while typing.
- [Time input](registry/time-input): A typed time that reads 9, 930 and 9:30 pm, and shows what it understood.
- [Voice input](registry/voice-input): A text field that can also listen. While the key is down, the microphone is on.

### Charts
- [Activity heatmap](registry/activity-heatmap): Activity by day over weeks. Squares grow with the number, a day without data is not zero, and on a phone the weeks go down instead of off the screen.
- [Area chart](registry/area-chart): How a total is made up over time. Read the total and each part for any date, by pointer, touch or keyboard.
- [Bar chart](registry/bar-chart): Compares values with bars and numbers. Long names stay complete, values can go below zero, and it is a real table.
- [Column chart](registry/column-chart): Compares up to three things in each group, side by side or stacked. Values below zero go down.
- [Donut chart](registry/donut-chart): How a whole splits into parts. One part has the colour and the centre, small parts are grouped and can be opened, and a table has every number.
- [Funnel chart](registry/funnel-chart): Steps people go through and where they leave. The largest loss is said in words and is the only thing in colour.
- [Line chart](registry/line-chart): Change over time for one to three lines. Missing days are gaps, an unfinished day looks unfinished, and a key on the time axis reads any day by touch or keyboard.
- [Radar chart](registry/radar-chart): A profile of three to eight qualities on one scale, alone or against another. A table below has every number.
- [Sankey chart](registry/sankey-chart): Where something comes from and where it goes. Press a name on either side to follow it.
- [Scatter chart](registry/scatter-chart): Two numbers for each thing. Shows if they go together and who stands apart. Every point can be read by name.
- [Sparkline](registry/sparkline): The shape of a trend in one table cell. A missing value leaves a gap, and screen readers get a sentence.
- [Treemap](registry/treemap): Many parts of a whole, by area. Press any box to read its name, value and share.

### Motion
- [Gauge chart](registry/gauge-chart): One value on a dial. The needle turns to each new value, and words say if it is as it should be.
- [Live chart](registry/live-chart): Values as they arrive. The line glides to the left, and a button stops it for reading.
- [Motion list](registry/motion-list): A list that shows what happened to it. New items appear, removed ones fade, and the others move to their new place.
- [Ranking chart](registry/ranking-chart): Who is ahead. Rows move to their new place when the numbers change, so people see who passed whom.
- [Ranking player](registry/ranking-player): A ranking over time. Play it to watch who passes whom, or slide to one period.
- [Reveal](registry/reveal): Its content rises into place the first time it is scrolled into view. Always visible without JavaScript and in print.
- [Rolling number](registry/rolling-number): A number that rolls to its new value like a counter. Works with currencies, units and other digits.
- [Step slide](registry/step-slide): Steps that come from the side they belong to, so people feel if they go on or back.
- [Success mark](registry/success-mark): A check that draws itself once, for the end of something that mattered.
- [Swap](registry/swap): One text or icon takes the place of another, such as Copy and Copied. Nothing around it moves.

### Data display
- [Accordion](registry/accordion): Rows that open for more detail. A closed row can already show the short answer.
- [Avatar](registry/avatar): One person or one company. Initials stand in for a picture that is loading, missing or broken.
- [Avatar group](registry/avatar-group): Overlapping people with initials, a dashed ring for invited ones and a count for the rest.
- [Badge](registry/badge): A short status in words. Each tone has its own shape as well as its colour.
- [Calendar](registry/calendar): Events by month or week, and a list of days on phones. Events can last for days, overlap or end after midnight.
- [Card](registry/card): One thing that people can recognise, open or act on. The whole card opens it, and its buttons still work.
- [Carousel](registry/carousel): A row of slides that people swipe. The next slide looks in, so everybody sees that there is more.
- [Code block](registry/code-block): Code to read and take, with a copy button and marked lines. No highlighting library.
- [Data table](registry/data-table): Find, sort, tick and change thousands of rows. It says exactly what is selected, and what did not work.
- [Details list](registry/details-list): Names and values of one thing, with a copy button where people need it. Missing values say so.
- [List](registry/list): Rows with a title, a detail and actions. The whole row opens, and the other actions wait in one menu that a thumb can hit.
- [Meter](registry/meter): How much of a limit is used. It says what happens at the end before the end is reached.
- [Picture](registry/picture): A picture in a frame that has its final size from the start. A missing one says what it shows and can be tried again.
- [Private text](registry/private-text): Text in which personal data is covered. Each bar says what kind of thing is under it, so the sentence still makes sense.
- [Resizable panels](registry/resizable-panels): Two panels with a handle between them. Remembers the size, works with the keyboard, and stacks where space is narrow.
- [Shortcut key](registry/shortcut-key): Shows a keyboard shortcut as it is printed on this computer: ⌘ on a Mac, Ctrl elsewhere.
- [Sortable list](registry/sortable-list): Put rows in order by dragging, tapping or with the keyboard. An order that was not saved goes back and says so.
- [Stat](registry/stat): One number, its change and what the change means in words. Two bars show then and now at their true size.
- [Table](registry/table): Plain table parts with 52px rows and sortable headers. In a narrow space it scrolls or becomes a labelled list.
- [Tag](registry/tag): A word that people gave to a thing. Plain, removable, or a key that filters.
- [Timeline](registry/timeline): What happened, when and by whom, grouped by day. Quiet times show as a break in the line, and a mark shows where you stopped reading.
- [Tree](registry/tree): Items inside items. What is inside loads when it is opened, and a failed load can be tried again in its place.

### Navigation
- [Breadcrumbs](registry/breadcrumbs): The way back up from this page. On a phone the nearest two levels stay and a button brings back the rest.
- [Pagination](registry/pagination): Goes to any page of a long list, or shows more of it below. Slow and failed pages are handled.
- [Segmented control](registry/segmented-control): Switches between two to four views of the same thing. The chosen key stays down.
- [Sidebar](registry/sidebar): Main navigation: a column that collapses to icons, a menu on phones, counts, nested pages and several workspaces.
- [Stepper](registry/stepper): Shows where a person is in a task with several steps, what needs a fix and the way back. Becomes one compact line where there is little room.
- [Tabs](registry/tabs): Tabs with an indicator that slides to the selected one. The row scrolls sideways on narrow screens.
- [Top bar](registry/top-bar): The top of a page: its title, where it belongs and one main action. Includes a link that skips to the content.

### Overlays
- [Alert dialog](registry/alert-dialog): For something that cannot be undone. Says exactly what is lost, can ask to type a name, and stays open until the action has worked or failed.
- [Command menu](registry/command-menu): Find and do anything from the keyboard: groups, recent commands, search results from your server and commands that ask for a target.
- [Context menu](registry/context-menu): The actions of a row or card where the person right clicks or holds a finger.
- [Dialog](registry/dialog): A dialog with a fixed header and footer around a scrolling body. On phones it becomes a bottom sheet.
- [Drawer](registry/drawer): Details beside the page on wide screens and a bottom sheet on phones. Asks before it closes with unsaved changes.
- [Hover card](registry/hover-card): A preview of the person or thing behind a link. Opens on hover and on keyboard focus.
- [Menu](registry/menu): A list of actions behind a button, with icons, a destructive style and disabled items that say why.
- [Popover](registry/popover): A few extra controls next to the button they belong to. Fits near every screen edge and does not lose a half-filled form.
- [Product tour](registry/product-tour): A short tour that points at the real page, one sentence at a time. People can go on working or leave at any moment.
- [Toast](registry/toast): Short messages in the corner, with an optional action. Errors stay until they are dismissed.
- [Tooltip](registry/tooltip): A short extra note for a control, shown on hover and on keyboard focus.

### Feedback
- [Banner](registry/banner): One important message about the whole page: a note, a problem, or maintenance with what is down, until when and where to look.
- [Conflict notice](registry/conflict-notice): Someone else saved a change first. Compares both versions word by word and lets the person choose for each field, or keep both texts.
- [Empty state](registry/empty-state): A list before its first item, with the first step in the place of that item. Also a search that found nothing, with the conditions to release.
- [Limit notice](registry/limit-notice): A limit is reached. Shows what stopped, what still works, and the ways on with their cost.
- [Load error](registry/load-error): Stands where content would be when it did not load. Retries on request, and by itself when the connection returns.
- [No results](registry/no-results): A search that found nothing. Offers the likely spelling first, then shows which filter to release.
- [Offline bar](registry/offline-bar): Says what still works without a connection, shows each change that waits, and lets them go one by one when the connection returns.
- [Permission notice](registry/permission-notice): Why a page is closed for this person, who can open it, and a bell to ask each of them. A bell that was rung stays down.
- [Progress](registry/progress): How far one task is, with words for what is happening. For a known and an unknown length, and it keeps its place when the task stops.
- [Save status](registry/save-status): Tells if the text is safe: a key that is up while something is not saved and down when it is. Comes with a hook that saves while people type.
- [Session ended](registry/session-ended): Sign in again on top of the page, without losing what was typed. Shows the person their own last words.
- [Skeleton](registry/skeleton): The shape of what is coming. Text lines take exactly the height of the real text, so nothing jumps.
- [Spinner](registry/spinner): For a short wait. Shows nothing at first, so a fast answer does not flicker.
- [Undo bar](registry/undo-bar): Time to change your mind. The Undo key sinks as the time runs out and waits while someone is near it. Undoes several changes in a row.

### AI workspace
- [Agent status](registry/agent-status): What an agent is doing now: working, waiting for you, stuck, done or stopped. The small key stands up when the agent waits for a person.
- [Answer feedback](registry/answer-feedback): Helpful or not, in one press. Only a bad answer asks why, right under it and without a dialog.
- [Context list](registry/context-list): What the agent can see with the next message. Each entry can be removed, and an entry it cannot read says so.
- [Diff view](registry/diff-view): Accept a proposed text part by part. Both versions of each change stand in the text as keys, and the one you press becomes the text.
- [Message](registry/message): One question or answer. A small key at the end is down when the answer is complete, and a cut shows where a stopped one ends.
- [Sources](registry/sources): Shows which source supports each sentence of an answer. The line under a sentence breaks when its source no longer says it.
- [Suggestions](registry/suggestions): Good first questions for someone in front of an empty message field.
- [Usage meter](registry/usage-meter): What is left of a budget, and if the next step fits. The cost of the next step stands on the bar and sticks out over the end when it is too much.

### Account
- [Sign in](registry/sign-in): One form for new and returning people. They enter an email address, then a six-digit code. No password.

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Security problems: [SECURITY.md](SECURITY.md).

## Licence
[MIT](LICENSE). Free for personal and commercial work.
`@base-ui/react` is under the MIT licence and `lucide-react` under the ISC licence. They are installed from npm and not part of this repository.
