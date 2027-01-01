<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/banner-dark.png">
    <img alt="UIHop: free React components for bad days. Forms, charts, motion and overlays that know what to do when things go wrong." src=".github/assets/banner-light.png" width="100%">
  </picture>
</p>

<h1 align="center">119 free React components for shadcn</h1>

<p align="center">
  <a href="https://github.com/norup/uihop-kit/actions/workflows/check.yml"><img alt="Checks" src="https://img.shields.io/github/actions/workflow/status/norup/uihop-kit/check.yml?branch=main&style=flat-square&label=checks"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-6b6c75?style=flat-square"></a>
  <a href="#components"><img alt="119 components" src="https://img.shields.io/badge/components-119-ffc629?style=flat-square"></a>
  <img alt="React 19" src="https://img.shields.io/badge/React-19-6b6c75?style=flat-square">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-6b6c75?style=flat-square">
  <a href="llms.txt"><img alt="Made for coding agents" src="https://img.shields.io/badge/agents-llms.txt-ffc629?style=flat-square"></a>
</p>

<p align="center">
  <a href="https://uihop.com"><b>uihop.com</b></a> &nbsp;·&nbsp;
  <a href="#use-it-with-your-coding-agent"><b>Agents</b></a> &nbsp;·&nbsp;
  <a href="#install-it-yourself"><b>Install</b></a> &nbsp;·&nbsp;
  <a href="#see-it-move"><b>See it move</b></a> &nbsp;·&nbsp;
  <a href="#components"><b>Components</b></a> &nbsp;·&nbsp;
  <a href="#theming"><b>Theming</b></a> &nbsp;·&nbsp;
  <a href="#questions"><b>Questions</b></a>
</p>

UIHop is a free, open source library of 119 React components for shadcn and Tailwind CSS. They install into your app with the shadcn command line tool, take on your colours, and already know what to do when the network fails, a session ends or two people edit the same thing. [Try them all live at uihop.com](https://uihop.com/components).

- **You own the source.** Each component is copied into your project. There is no UIHop package to update or remove.
- **Ready for bad days.** Loading, empty, failed, offline and "someone else changed this" are built in, not left to you.
- **Motion that explains.** It shows what moved, arrived or left. It uses CSS and the browser, without an animation library, and respects reduced motion.
- **For everyone.** Built for the keyboard, screen readers, dark mode, right-to-left text and narrow phones.
- **Quiet.** No requests of their own and no tracking.

## Use it with your coding agent

Paste this into Claude Code, Cursor, Codex, GitHub Copilot or any other agent that can read a web page and run a command:

```text
Read https://raw.githubusercontent.com/norup/uihop-kit/main/llms.txt
Find the UIHop components that fit what I am building, and tell me why.
Show me the files and packages they add before you install anything.
Then install them, use our existing colours, and run the checks on each component's page.
```

| For agents | What it is |
| --- | --- |
| [`llms.txt`](llms.txt) | Every component in one file, with its name, purpose and page |
| [`registry/<name>/README.md`](registry/button) | Example, props, keyboard, when not to use it, and checks to run |
| [`r/registry.json`](r/registry.json) | The whole catalogue as JSON, in the shadcn registry format |
| [`skills/uihop`](skills/uihop/SKILL.md) | A skill that teaches an agent to choose, install and check. Copy the folder into your agent's skills folder |

**With the UIHop MCP server**, your agent can search the catalogue, plan an install and check it. It reads no files of your project. In Claude Code:

```bash
claude mcp add --transport http uihop https://uihop.com/mcp
```

For Cursor, Codex and others, see [the setup for each agent](https://uihop.com/docs/agents).

**With the shadcn MCP server**, add the registry from the next section to `components.json`, then ask for a component by what it should do.

## Install it yourself

You need React 19, Tailwind CSS 4 and a project with `components.json`. If you do not have that file yet, run `npx shadcn@latest init`.

Install one component by its address:

```bash
npx shadcn@latest add https://raw.githubusercontent.com/norup/uihop-kit/main/r/load-error.json
```

Or add the registry once to `components.json`:

```json
{
  "registries": {
    "@uihop": "https://raw.githubusercontent.com/norup/uihop-kit/main/r/{name}.json"
  }
}
```

Then install by name, several at a time:

```bash
npx shadcn@latest add @uihop/button @uihop/dialog @uihop/sankey-chart
```

Everything a component needs comes along with it. The files go to `components/uihop/`, beside your `components/ui/`. Use it like any file of yours:

```tsx
import { LoadError } from "@/components/uihop/load-error"

<LoadError title="Today's orders did not load" onRetry={loadOrders} />
```

Prefer to copy? Open a component in [`registry`](registry) and take its files. `registryDependencies` in its `item.json` names the others it needs. Change `@/components/ui/` in the imports to the folder where you put them.

## See it move

Recorded from the real components.

<table>
<tr>
<td width="50%" valign="top">
<a href="registry/load-error"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/load-error-dark.webp">
<img alt="Load error React component, recorded live: Try again pushes the plug. It works, or it says what to do next." src=".github/assets/showcase/load-error-light.webp" width="100%">
</picture></a>
<br><a href="registry/load-error"><b>Load error</b></a><br>
<sub>Try again pushes the plug. It works, or it says what to do next.</sub>
</td>
<td width="50%" valign="top">
<a href="registry/session-ended"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/session-ended-dark.webp">
<img alt="Session ended React component, recorded live: Signed out in the middle of a sentence? The sentence is still there." src=".github/assets/showcase/session-ended-light.webp" width="100%">
</picture></a>
<br><a href="registry/session-ended"><b>Session ended</b></a><br>
<sub>Signed out in the middle of a sentence? The sentence is still there.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="registry/diff-view"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/diff-view-dark.webp">
<img alt="Diff view React component, recorded live: Take a proposed text part by part. It warns when a number changed." src=".github/assets/showcase/diff-view-light.webp" width="100%">
</picture></a>
<br><a href="registry/diff-view"><b>Diff view</b></a><br>
<sub>Take a proposed text part by part. It warns when a number changed.</sub>
</td>
<td width="50%" valign="top">
<a href="registry/undo-bar"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/undo-bar-dark.webp">
<img alt="Undo bar React component, recorded live: Several mistakes in a row, each with its own way back." src=".github/assets/showcase/undo-bar-light.webp" width="100%">
</picture></a>
<br><a href="registry/undo-bar"><b>Undo bar</b></a><br>
<sub>Several mistakes in a row, each with its own way back.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="registry/sankey-chart"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/sankey-chart-dark.webp">
<img alt="Sankey chart React component, recorded live: Press a name on either side and follow the money." src=".github/assets/showcase/sankey-chart-light.webp" width="100%">
</picture></a>
<br><a href="registry/sankey-chart"><b>Sankey chart</b></a><br>
<sub>Press a name on either side and follow the money.</sub>
</td>
<td width="50%" valign="top">
<a href="registry/motion-list"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/motion-list-dark.webp">
<img alt="Motion list React component, recorded live: Rows move to their new place, so nobody loses theirs." src=".github/assets/showcase/motion-list-light.webp" width="100%">
</picture></a>
<br><a href="registry/motion-list"><b>Motion list</b></a><br>
<sub>Rows move to their new place, so nobody loses theirs.</sub>
</td>
</tr>
<tr>
<td width="50%" valign="top">
<a href="registry/ranking-player"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/ranking-player-dark.webp">
<img alt="Ranking player React component, recorded live: Slide through the years and see who passes whom." src=".github/assets/showcase/ranking-player-light.webp" width="100%">
</picture></a>
<br><a href="registry/ranking-player"><b>Ranking player</b></a><br>
<sub>Slide through the years and see who passes whom.</sub>
</td>
<td width="50%" valign="top">
<a href="registry/rolling-number"><picture>
<source media="(prefers-color-scheme: dark)" srcset=".github/assets/showcase/rolling-number-dark.webp">
<img alt="Rolling number React component, recorded live: The price answers each choice, digit by digit." src=".github/assets/showcase/rolling-number-light.webp" width="100%">
</picture></a>
<br><a href="registry/rolling-number"><b>Rolling number</b></a><br>
<sub>The price answers each choice, digit by digit.</sub>
</td>
</tr>
</table>

## Theming

UIHop has no theme of its own. It reads the standard shadcn variables, so it looks like your product from the first minute. The yellow in the pictures is one line:

```css
:root {
  --primary: #ffc629;
  --primary-foreground: #17171a;
}
```

Light and dark both work as soon as your app sets the `.dark` class, as shadcn does.

## Components

Every name opens a page with a picture, an example, all props and the keyboard.

<!-- components:start -->

### Actions

| Component | What it does |
| --- | --- |
| [**Button**](registry/button) | Four styles, text and icon sizes, and a pending state that keeps its width. |
| [**Copy&nbsp;button**](registry/copy-button) | Copies and says so. When the browser refuses, it opens the text already selected, so nobody is stuck. |
| [**Split&nbsp;button**](registry/split-button) | One usual action, and a menu with other ways to do the same thing. |
| [**Theme&nbsp;switch**](registry/theme-switch) | Light, dark, or the same as the computer. No extra package, and the page never starts in the wrong theme. |
| [**Toolbar**](registry/toolbar) | Tools in groups. One Tab stop, then the arrow keys. A tool that is on stays down. |

### Forms

| Component | What it does |
| --- | --- |
| [**Autocomplete**](registry/autocomplete) | A text field that suggests while people type and accepts anything they write. Old answers never replace newer ones, and a failed search never blocks the form. |
| [**Checkbox**](registry/checkbox) | A native checkbox with a label, a description and a dash for partly selected lists. |
| [**Code&nbsp;input**](registry/code-input) | A one-time code typed on keys that stay down. Paste and phone autofill work, because there is one real input. |
| [**Colour&nbsp;input**](registry/color-input) | Pick a swatch, use the device picker or paste a hex value. See which text colour reads best and its contrast ratio. |
| [**Combobox**](registry/combobox) | Search a list and choose one result. Closing the list keeps the previous choice. |
| [**Date&nbsp;picker**](registry/date-picker) | Type a date in your own way or pick it. A calendar page shows the day that was understood, and it asks when 03/04 is unclear. |
| [**Date&nbsp;range**](registry/date-range) | A start and an end joined by the number of days between them. Type both, press them in one calendar, or take a ready-made range. |
| [**Field**](registry/field) | Connects a label, a hint and an error to one control. |
| [**File&nbsp;upload**](registry/file-upload) | Drop or choose files. Each one has its own progress, failure and second try, and limits are explained before and after. |
| [**Image&nbsp;crop**](registry/image-crop) | Choose the part of a photo for a profile picture: move, zoom and rotate. Gives you a square JPEG. |
| [**Inline&nbsp;edit**](registry/inline-edit) | Edit text in its place. A save that fails keeps what people typed. |
| [**Input**](registry/input) | A text input with room for an icon, a currency or a unit. |
| [**Language&nbsp;picker**](registry/language-picker) | A list of languages, each with its own name, so everyone finds theirs even when they cannot read the page. |
| [**Money&nbsp;input**](registry/money-input) | An amount with its currency always in view. Reads both decimal styles, and asks when an amount is unclear. |
| [**Month&nbsp;picker**](registry/month-picker) | Choose a month of a year, for a report, an invoice or a card. Months outside the limits cannot be chosen. |
| [**Multi-select**](registry/multi-select) | Choose several from a list. Every choice stays in view and can be removed on its own. |
| [**Number&nbsp;input**](registry/number-input) | A quantity between two keys, with steps, limits and a unit. Typed numbers are never changed in silence. |
| [**Password&nbsp;input**](registry/password-input) | Reveal a password briefly and show a local strength estimate for new passwords. |
| [**Phone&nbsp;input**](registry/phone-input) | A phone number with its country. Paste it in any style, and it finds the country and the spaces. |
| [**Radio&nbsp;cards**](registry/radio-cards) | One choice from a few options that need a title and an explanation. |
| [**Radio&nbsp;group**](registry/radio-group) | One choice from a few short options. The chosen key stays down. |
| [**Search&nbsp;input**](registry/search-input) | A search field that empties with one press, takes a shortcut and shows quietly that a search is running. |
| [**Select**](registry/select) | One choice from a list, with descriptions and full keyboard support. |
| [**Slider**](registry/slider) | Drag for about the right value, or type the exact one in the field beside it. |
| [**Switch**](registry/switch) | Turns a setting on or off at once. |
| [**Tag&nbsp;input**](registry/tag-input) | Turn a pasted list into editable tags. Correct one value without starting over. |
| [**Textarea**](registry/textarea) | Longer text, with an option to grow while typing. |
| [**Time&nbsp;input**](registry/time-input) | A typed time that reads 9, 930 and 9:30 pm, and shows what it understood. |
| [**Voice&nbsp;input**](registry/voice-input) | A text field that can also listen. While the key is down, the microphone is on. |

### Charts

| Component | What it does |
| --- | --- |
| [**Activity&nbsp;heatmap**](registry/activity-heatmap) | Activity by day over weeks. Squares grow with the number, a day without data is not zero, and on a phone the weeks go down instead of off the screen. |
| [**Area&nbsp;chart**](registry/area-chart) | How a total is made up over time. Read the total and each part for any date, by pointer, touch or keyboard. |
| [**Bar&nbsp;chart**](registry/bar-chart) | Compares values with bars and numbers. Long names stay complete, values can go below zero, and it is a real table. |
| [**Column&nbsp;chart**](registry/column-chart) | Compares up to three things in each group, side by side or stacked. Values below zero go down. |
| [**Donut&nbsp;chart**](registry/donut-chart) | How a whole splits into parts. One part has the colour and the centre, small parts are grouped and can be opened, and a table has every number. |
| [**Funnel&nbsp;chart**](registry/funnel-chart) | Steps people go through and where they leave. The largest loss is said in words and is the only thing in colour. |
| [**Line&nbsp;chart**](registry/line-chart) | Change over time for one to three lines. Missing days are gaps, an unfinished day looks unfinished, and a key on the time axis reads any day by touch or keyboard. |
| [**Radar&nbsp;chart**](registry/radar-chart) | A profile of three to eight qualities on one scale, alone or against another. A table below has every number. |
| [**Sankey&nbsp;chart**](registry/sankey-chart) | Where something comes from and where it goes. Press a name on either side to follow it. |
| [**Scatter&nbsp;chart**](registry/scatter-chart) | Two numbers for each thing. Shows if they go together and who stands apart. Every point can be read by name. |
| [**Sparkline**](registry/sparkline) | The shape of a trend in one table cell. A missing value leaves a gap, and screen readers get a sentence. |
| [**Treemap**](registry/treemap) | Many parts of a whole, by area. Press any box to read its name, value and share. |

### Motion

| Component | What it does |
| --- | --- |
| [**Gauge&nbsp;chart**](registry/gauge-chart) | One value on a dial. The needle turns to each new value, and words say if it is as it should be. |
| [**Live&nbsp;chart**](registry/live-chart) | Values as they arrive. The line glides to the left, and a button stops it for reading. |
| [**Motion&nbsp;list**](registry/motion-list) | A list that shows what happened to it. New items appear, removed ones fade, and the others move to their new place. |
| [**Ranking&nbsp;chart**](registry/ranking-chart) | Who is ahead. Rows move to their new place when the numbers change, so people see who passed whom. |
| [**Ranking&nbsp;player**](registry/ranking-player) | A ranking over time. Play it to watch who passes whom, or slide to one period. |
| [**Reveal**](registry/reveal) | Its content rises into place the first time it is scrolled into view. Always visible without JavaScript and in print. |
| [**Rolling&nbsp;number**](registry/rolling-number) | A number that rolls to its new value like a counter. Works with currencies, units and other digits. |
| [**Step&nbsp;slide**](registry/step-slide) | Steps that come from the side they belong to, so people feel if they go on or back. |
| [**Success&nbsp;mark**](registry/success-mark) | A check that draws itself once, for the end of something that mattered. |
| [**Swap**](registry/swap) | One text or icon takes the place of another, such as Copy and Copied. Nothing around it moves. |

### Data display

| Component | What it does |
| --- | --- |
| [**Accordion**](registry/accordion) | Rows that open for more detail. A closed row can already show the short answer. |
| [**Avatar**](registry/avatar) | One person or one company. Initials stand in for a picture that is loading, missing or broken. |
| [**Avatar&nbsp;group**](registry/avatar-group) | Overlapping people with initials, a dashed ring for invited ones and a count for the rest. |
| [**Badge**](registry/badge) | A short status in words. Each tone has its own shape as well as its colour. |
| [**Calendar**](registry/calendar) | Events by month or week, and a list of days on phones. Events can last for days, overlap or end after midnight. |
| [**Card**](registry/card) | One thing that people can recognise, open or act on. The whole card opens it, and its buttons still work. |
| [**Carousel**](registry/carousel) | A row of slides that people swipe. The next slide looks in, so everybody sees that there is more. |
| [**Code&nbsp;block**](registry/code-block) | Code to read and take, with a copy button and marked lines. No highlighting library. |
| [**Data&nbsp;table**](registry/data-table) | Find, sort, tick and change thousands of rows. It says exactly what is selected, and what did not work. |
| [**Details&nbsp;list**](registry/details-list) | Names and values of one thing, with a copy button where people need it. Missing values say so. |
| [**List**](registry/list) | Rows with a title, a detail and actions. The whole row opens, and the other actions wait in one menu that a thumb can hit. |
| [**Meter**](registry/meter) | How much of a limit is used. It says what happens at the end before the end is reached. |
| [**Picture**](registry/picture) | A picture in a frame that has its final size from the start. A missing one says what it shows and can be tried again. |
| [**Private&nbsp;text**](registry/private-text) | Text in which personal data is covered. Each bar says what kind of thing is under it, so the sentence still makes sense. |
| [**Resizable&nbsp;panels**](registry/resizable-panels) | Two panels with a handle between them. Remembers the size, works with the keyboard, and stacks where space is narrow. |
| [**Shortcut&nbsp;key**](registry/shortcut-key) | Shows a keyboard shortcut as it is printed on this computer: ⌘ on a Mac, Ctrl elsewhere. |
| [**Sortable&nbsp;list**](registry/sortable-list) | Put rows in order by dragging, tapping or with the keyboard. An order that was not saved goes back and says so. |
| [**Stat**](registry/stat) | One number, its change and what the change means in words. Two bars show then and now at their true size. |
| [**Table**](registry/table) | Plain table parts with 52px rows and sortable headers. In a narrow space it scrolls or becomes a labelled list. |
| [**Tag**](registry/tag) | A word that people gave to a thing. Plain, removable, or a key that filters. |
| [**Timeline**](registry/timeline) | What happened, when and by whom, grouped by day. Quiet times show as a break in the line, and a mark shows where you stopped reading. |
| [**Tree**](registry/tree) | Items inside items. What is inside loads when it is opened, and a failed load can be tried again in its place. |

### Navigation

| Component | What it does |
| --- | --- |
| [**Breadcrumbs**](registry/breadcrumbs) | The way back up from this page. On a phone the nearest two levels stay and a button brings back the rest. |
| [**Pagination**](registry/pagination) | Goes to any page of a long list, or shows more of it below. Slow and failed pages are handled. |
| [**Segmented&nbsp;control**](registry/segmented-control) | Switches between two to four views of the same thing. The chosen key stays down. |
| [**Sidebar**](registry/sidebar) | Main navigation: a column that collapses to icons, a menu on phones, counts, nested pages and several workspaces. |
| [**Stepper**](registry/stepper) | Shows where a person is in a task with several steps, what needs a fix and the way back. Becomes one compact line where there is little room. |
| [**Tabs**](registry/tabs) | Tabs with an indicator that slides to the selected one. The row scrolls sideways on narrow screens. |
| [**Top&nbsp;bar**](registry/top-bar) | The top of a page: its title, where it belongs and one main action. Includes a link that skips to the content. |

### Overlays

| Component | What it does |
| --- | --- |
| [**Alert&nbsp;dialog**](registry/alert-dialog) | For something that cannot be undone. Says exactly what is lost, can ask to type a name, and stays open until the action has worked or failed. |
| [**Command&nbsp;menu**](registry/command-menu) | Find and do anything from the keyboard: groups, recent commands, search results from your server and commands that ask for a target. |
| [**Context&nbsp;menu**](registry/context-menu) | The actions of a row or card where the person right clicks or holds a finger. |
| [**Dialog**](registry/dialog) | A dialog with a fixed header and footer around a scrolling body. On phones it becomes a bottom sheet. |
| [**Drawer**](registry/drawer) | Details beside the page on wide screens and a bottom sheet on phones. Asks before it closes with unsaved changes. |
| [**Hover&nbsp;card**](registry/hover-card) | A preview of the person or thing behind a link. Opens on hover and on keyboard focus. |
| [**Menu**](registry/menu) | A list of actions behind a button, with icons, a destructive style and disabled items that say why. |
| [**Popover**](registry/popover) | A few extra controls next to the button they belong to. Fits near every screen edge and does not lose a half-filled form. |
| [**Product&nbsp;tour**](registry/product-tour) | A short tour that points at the real page, one sentence at a time. People can go on working or leave at any moment. |
| [**Toast**](registry/toast) | Short messages in the corner, with an optional action. Errors stay until they are dismissed. |
| [**Tooltip**](registry/tooltip) | A short extra note for a control, shown on hover and on keyboard focus. |

### Feedback

| Component | What it does |
| --- | --- |
| [**Banner**](registry/banner) | One important message about the whole page: a note, a problem, or maintenance with what is down, until when and where to look. |
| [**Conflict&nbsp;notice**](registry/conflict-notice) | Someone else saved a change first. Compares both versions word by word and lets the person choose for each field, or keep both texts. |
| [**Empty&nbsp;state**](registry/empty-state) | A list before its first item, with the first step in the place of that item. Also a search that found nothing, with the conditions to release. |
| [**Limit&nbsp;notice**](registry/limit-notice) | A limit is reached. Shows what stopped, what still works, and the ways on with their cost. |
| [**Load&nbsp;error**](registry/load-error) | Stands where content would be when it did not load. Retries on request, and by itself when the connection returns. |
| [**No&nbsp;results**](registry/no-results) | A search that found nothing. Offers the likely spelling first, then shows which filter to release. |
| [**Offline&nbsp;bar**](registry/offline-bar) | Says what still works without a connection, shows each change that waits, and lets them go one by one when the connection returns. |
| [**Permission&nbsp;notice**](registry/permission-notice) | Why a page is closed for this person, who can open it, and a bell to ask each of them. A bell that was rung stays down. |
| [**Progress**](registry/progress) | How far one task is, with words for what is happening. For a known and an unknown length, and it keeps its place when the task stops. |
| [**Save&nbsp;status**](registry/save-status) | Tells if the text is safe: a key that is up while something is not saved and down when it is. Comes with a hook that saves while people type. |
| [**Session&nbsp;ended**](registry/session-ended) | Sign in again on top of the page, without losing what was typed. Shows the person their own last words. |
| [**Skeleton**](registry/skeleton) | The shape of what is coming. Text lines take exactly the height of the real text, so nothing jumps. |
| [**Spinner**](registry/spinner) | For a short wait. Shows nothing at first, so a fast answer does not flicker. |
| [**Undo&nbsp;bar**](registry/undo-bar) | Time to change your mind. The Undo key sinks as the time runs out and waits while someone is near it. Undoes several changes in a row. |

### AI workspace

| Component | What it does |
| --- | --- |
| [**Agent&nbsp;status**](registry/agent-status) | What an agent is doing now: working, waiting for you, stuck, done or stopped. The small key stands up when the agent waits for a person. |
| [**Answer&nbsp;feedback**](registry/answer-feedback) | Helpful or not, in one press. Only a bad answer asks why, right under it and without a dialog. |
| [**Context&nbsp;list**](registry/context-list) | What the agent can see with the next message. Each entry can be removed, and an entry it cannot read says so. |
| [**Diff&nbsp;view**](registry/diff-view) | Accept a proposed text part by part. Both versions of each change stand in the text as keys, and the one you press becomes the text. |
| [**Message**](registry/message) | One question or answer. A small key at the end is down when the answer is complete, and a cut shows where a stopped one ends. |
| [**Sources**](registry/sources) | Shows which source supports each sentence of an answer. The line under a sentence breaks when its source no longer says it. |
| [**Suggestions**](registry/suggestions) | Good first questions for someone in front of an empty message field. |
| [**Usage&nbsp;meter**](registry/usage-meter) | What is left of a budget, and if the next step fits. The cost of the next step stands on the bar and sticks out over the end when it is too much. |

### Account

| Component | What it does |
| --- | --- |
| [**Sign&nbsp;in**](registry/sign-in) | One form for new and returning people. They enter an email address, then a six-digit code. No password. |

<!-- components:end -->

## Questions

**Is UIHop free for commercial work?**
Yes. Everything in this repository is under the MIT licence, for personal, client and commercial projects.

**How is it different from shadcn/ui?**
It works with shadcn, not instead of it. The same command installs it and the same variables colour it. UIHop adds components that shadcn/ui does not aim at: lost connections, edit conflicts, ended sessions, undo, advanced charts, motion, and interfaces for AI products.

**Will it overwrite my shadcn/ui components?**
No. UIHop has its own folder, `components/uihop/`, so its button and yours live side by side. When you install a component again, the shadcn tool asks before it replaces a file.

**Which packages does it add?**
Many components add none. The others use [Base UI](https://base-ui.com) for difficult behaviour and [Lucide](https://lucide.dev) for icons. Each page lists the exact versions. The charts use no chart library.

**Does it work without Next.js?**
The components import nothing from Next.js. They need React 19, Tailwind CSS 4 and the shadcn setup.

**Do the components send data anywhere?**
No. They make no requests and contain no tracking. One thing to know: [Voice input](registry/voice-input) uses the speech service of the browser, which may send audio to its maker.

## In this repository

| Folder | What is inside |
| --- | --- |
| [`registry`](registry) | The source of each component, its description in `item.json`, and its page |
| [`r`](r) | The installable files. Made by `npm run build` |
| [`skills`](skills) | The skill for coding agents |
| [`scripts`](scripts) | Makes the pages, the lists and the installable files |

## Contributing

Bug reports and small fixes are welcome. Read [CONTRIBUTING.md](CONTRIBUTING.md) first, and report security problems as [SECURITY.md](SECURITY.md) explains. Everyone follows the [code of conduct](CODE_OF_CONDUCT.md). If UIHop saved you a bad day, a star helps others find it.

## License

[MIT](LICENSE). Base UI is under the MIT licence and Lucide under the ISC licence. They are installed from npm and are not part of this repository.
