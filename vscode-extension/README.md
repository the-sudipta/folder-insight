# Folder Insight for VS Code

Folder Insight adds a documentation-first file explorer to VS Code. Click a folder in the Folder Insight tree and, when that folder contains `folder_description.md`, the extension opens the file and shows the Markdown preview beside it.

It is built for projects where every meaningful folder deserves a short explanation: what lives there, why it exists, and what a developer should know before editing it.

![Folder Insight usage demo](assets/folder-insight-demo.gif)

## What It Does

- Shows a project tree with folders and files, similar to VS Code Explorer.
- Opens a folder's `folder_description.md` when you select that folder in Folder Insight.
- Opens the Markdown preview side by side automatically.
- Lets you right-click a folder in the normal Explorer and run `Folder Insight: Open Description File`.
- Uses the active VS Code file icon theme, including Material Icon Theme.
- Highlights folders that already contain `folder_description.md`.

## Requirements

Folder Insight works best with:

- [Material Icon Theme](https://marketplace.visualstudio.com/items?itemName=PKief.material-icon-theme)
- Markdown preview support

VS Code includes a built-in Markdown preview, so no extra Markdown extension is required for the basic preview experience. If you prefer an enhanced Markdown viewer, install an extension such as [Markdown Preview Enhanced](https://marketplace.visualstudio.com/items?itemName=shd101wyy.markdown-preview-enhanced).

Folder Insight declares Material Icon Theme as an extension dependency. On first run, it can ask whether you want to switch your active file icon theme to Material Icon Theme.

## Installation

### Recommended: Install From GitHub Release

1. Open this project's GitHub Releases page.
2. Download the latest file named like:

```text
folder-insight.vsix
```

3. Open VS Code.
4. Run:

```text
Extensions: Install from VSIX...
```

5. Select the downloaded `.vsix` file.
6. Reload VS Code if prompted.
7. Open a project and click the Folder Insight icon in the Activity Bar.

### Install From Command Line

After downloading the `.vsix`, you can also install it with:

```powershell
code --install-extension .\folder-insight.vsix
```

Replace the file name with the version you downloaded.

### Install From Source

Use this if you want to build the extension yourself:

```powershell
git clone <your-repository-url>
cd folder-insight/vscode-extension
npm install
npm run compile
```

Then package it:

```powershell
npm run vsix
```

The generated `.vsix` will appear in:

```text
vscode-extension/releases/
```

Install it from VS Code using `Extensions: Install from VSIX...`.

## Requirements After Installation

Folder Insight depends on [Material Icon Theme](https://marketplace.visualstudio.com/items?itemName=PKief.material-icon-theme). VS Code should install dependency extensions automatically when installing from the Marketplace. If you install from a local `.vsix` and Material Icon Theme is missing, install it manually from the Extensions view.

For Markdown preview:

- VS Code already includes built-in Markdown preview support.
- Optional: install [Markdown Preview Enhanced](https://marketplace.visualstudio.com/items?itemName=shd101wyy.markdown-preview-enhanced) if you want a richer Markdown viewer.

To activate Material icons:

1. Run `Preferences: File Icon Theme`.
2. Select `Material Icon Theme`.

Folder Insight may also prompt you once to switch to Material Icon Theme.

## Creating a Release

Maintainers can create a GitHub release package with:

```powershell
npm install
npm run compile
npx tsc --noEmit
npm run vsix
```

Before publishing publicly, update these fields in `package.json`:

- `publisher`
- `repository.url`
- `bugs.url`
- `homepage`

Then create a GitHub Release and upload:

```text
releases/folder-insight.vsix
```

### Publishing to the VS Code Marketplace

To publish on the Marketplace, create a publisher account and token, then run:

```powershell
npx vsce login <publisher-id>
npm run publish:marketplace
```

Your `package.json` `publisher` value must match the Marketplace publisher id.

<!-- Previous short install notes kept here as context for contributors:
2. Open VS Code.
3. Run `Extensions: Install from VSIX...`.
4. Choose the downloaded `.vsix`.
5. Reload VS Code if prompted.
-->

## How To Use

1. Open a project folder in VS Code.
2. Create a `folder_description.md` file inside any folder you want to document.
3. Open the Folder Insight activity from the Activity Bar.
4. Expand your project tree.
5. Click a folder that contains `folder_description.md`.
6. Folder Insight opens the Markdown file and its preview side by side.

You can also right-click a folder in the normal VS Code Explorer and choose `Folder Insight: Open Description File`.

## Example Structure

```text
my-project
|-- src
|   |-- components
|   |   |-- folder_description.md
|   |   |-- Button.tsx
|   |-- services
|   |   |-- folder_description.md
|   |   |-- api.ts
|-- README.md
```

Clicking `components` in Folder Insight opens:

```text
src/components/folder_description.md
```

Clicking `services` opens:

```text
src/services/folder_description.md
```

## Extension Settings

Folder Insight contributes these settings:

| Setting | Default | Description |
| --- | --- | --- |
| `folderInsight.enabled` | `true` | Enable or disable automatic Folder Insight behavior. |
| `folderInsight.previewToSide` | `true` | Open Markdown preview beside the editor. |
| `folderInsight.descriptionFileName` | `folder_description.md` | File name to open when a folder is selected. |
| `folderInsight.excludedFolders` | `.git`, `node_modules`, `dist`, `out`, `.vscode-test` | Folder names hidden from the Folder Insight tree. |

## Important VS Code Limitation

VS Code extensions cannot intercept a normal single-click on folders inside the built-in Explorer. Because of that, automatic folder-click behavior works inside the Folder Insight tree, not the default Explorer tree.

The normal Explorer still has a right-click command:

```text
Folder Insight: Open Description File
```

## Development

```powershell
npm install
npm run compile
npx tsc --noEmit
```

Run the extension locally:

```text
Press F5 in VS Code
```

## Roadmap

- Better empty-state messages.
- Optional auto-create template for missing `folder_description.md`.
- Search and filter inside Folder Insight.
- Shared behavior with the JetBrains version of Folder Insight.

## License

Add your preferred license before publishing.
