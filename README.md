<div align="center">
<h1>Folder Insight</h1>
</div>
Folder Insight is a documentation-first navigation toolkit for developers. It helps teams keep folder-level context close to the code by opening a folder's `folder_description.md` exactly when a developer needs it.

The repository is designed to contain two editor extensions with the same core idea:

| Editor | Location | Status |
| --- | --- | --- |
| Visual Studio Code | [`vscode-extension`](vscode-extension) | Working extension |
| JetBrains IDEs | `jetbrains-extension` | Planned |

## Why Folder Insight?

Most repositories explain their architecture in one root README. That is useful, but it rarely helps when you are deep inside `src/services/payment/retry` wondering what the folder is responsible for.

Folder Insight makes local documentation part of navigation:

- open a project tree
- click a folder
- read that folder's `folder_description.md`
- keep moving with less guessing

![Folder Insight VS Code demo](vscode-extension/assets/folder-insight-demo.gif)

## Core Idea

Any folder can include:

```text
folder_description.md
```

That file can describe:

- what the folder contains
- who owns it
- important conventions
- common entry points
- warnings before editing
- links to related folders or docs

Example:

```text
my-project
|-- src
|   |-- auth
|   |   |-- folder_description.md
|   |   |-- login.ts
|   |   |-- session.ts
|   |-- billing
|   |   |-- folder_description.md
|   |   |-- invoice.ts
|-- README.md
```

When a developer selects `auth`, Folder Insight opens `src/auth/folder_description.md` and shows the Markdown preview.

## Extensions

### Folder Insight for VS Code

The VS Code extension is available in [`vscode-extension`](vscode-extension).

It currently supports:

- a Folder Insight tree view
- folder and file display similar to VS Code Explorer
- automatic opening of `folder_description.md`
- Markdown preview beside the editor
- right-click command from the normal Explorer
- Material Icon Theme support

See the VS Code extension README:

```text
vscode-extension/README.md
```

Quick install path:

1. Open the GitHub Releases page.
2. Download `folder-insight.vsix`.
3. In VS Code, run `Extensions: Install from VSIX...`.
4. Select the downloaded file.

Maintainers can build a release artifact with:

```powershell
cd vscode-extension
npm install
npm run vsix
```

### Folder Insight for JetBrains

The JetBrains extension is planned for IDEs such as:

- IntelliJ IDEA
- WebStorm
- PyCharm
- PhpStorm
- Rider

The goal is feature parity with the VS Code extension: folder-level Markdown descriptions, preview support, and a project tree experience that keeps documentation next to code.

## Recommended Companion Tools

For the best experience, install:

- [Material Icon Theme](https://marketplace.visualstudio.com/items?itemName=PKief.material-icon-theme) for VS Code
- Markdown preview support

VS Code includes Markdown preview by default. Teams that want richer rendering can use a Markdown viewer extension such as Markdown Preview Enhanced.

## Repository Structure

```text
folder-insight
|-- README.md
|-- core-specification.md
|-- vscode-extension
|   |-- README.md
|   |-- package.json
|   |-- src
|   |-- resources
|   |-- assets
|-- jetbrains-extension
```

The `jetbrains-extension` folder may not exist yet while the JetBrains implementation is being prepared.

## Development

VS Code extension:

```powershell
cd vscode-extension
npm install
npm run compile
npx tsc --noEmit
```

Run it locally:

```text
Open vscode-extension in VS Code and press F5.
```

## Project Status

Folder Insight is early but usable. The VS Code extension already proves the workflow. The next major milestone is bringing the same folder-description experience to JetBrains IDEs.

## Contributing

Ideas, issues, and pull requests are welcome. Useful contributions include:

- UX improvements
- better Markdown preview workflows
- folder-description templates
- JetBrains extension implementation
- documentation examples for real projects

## License

Add your preferred license before publishing.
