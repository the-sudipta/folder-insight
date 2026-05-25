# Project Context Memory: Folder Insight (VS Code Extension)

## 1. Executive Summary & Core Objective
The target of this project is to build an automated workflow enhancement extension for Visual Studio Code called **Folder Insight**. 
* **Core Goal:** Automatically open, display, or generate a specific Markdown documentation file named `folder_description.md` when a developer interacts with directories inside the workspace.
* **Dual Execution Modes:**
  1. **Natively Integrated Tree-View View Panel:** A clean, collapsible sub-explorer panel embedded straight inside the primary native VS Code File Explorer. Single-clicking any folder listed inside this custom view automatically generates or opens its target markdown file and launches a side-by-side split visual preview window.
  2. **Right-Click Context Menu Shortcut:** Adding a command menu action (`Folder Insight: Open Description File`) to the native directory right-click list.

---

## 2. Technical Stack Configuration
* **Runtime Environment:** Node.js (v20.x or higher)
* **Language System:** TypeScript (Target: ES2022, Module Resolution: Node16)
* **Compilation Engine:** Bundled via `esbuild` into a single standalone distribution layer (`./dist/extension.js`)
* **Core API Framework:** `@types/vscode` (^1.120.0)

---

## 3. Engineering Chronology & Architectural Traps Avoided
*When parsing or refactoring this project, any incoming AI Agent must strictly respect the following hard-learned lessons to prevent silent crashes:*

1. **The Extension Namespace Collision Trap:** The initial scaffold generated the identifier `vscode-extension`. If the manifest property `"name"` is set to `"vscode-extension"`, all registered commands MUST match that prefix sequence (e.g., `vscode-extension.openDescription`). Using a mismatched namespace prefix like `folder-insight.*` causes VS Code's internal API engine to reject component injection silently.
2. **Strict Manifest Key Casing Validation:**
   Under the `contributes` section of `package.json`, the property container mapping for the sidebar explorer must be explicitly typed as camelCase (`"activityBar"`). Providing a completely lowercase key (`"activitybar"`) violates strict JSON schemas, causing initialization failures.
3. **Activity Bar Generic Icon Restrictions:**
   VS Code prohibits the direct use of standard syntax icons (like `$(library)`) within an isolated `activityBar` workspace tab configuration. Doing so will crash the extension registration layer. Custom activity bar icons require hard physical asset vectors (like SVGs). Moving the tree view directly to the native `"explorer"` schema circumvents this entirely.
4. **Windows OS Runtime Process-Locking Cache Bug:**
   During high-frequency debugging cycles via `F5`, the Windows background Node runner frequently fails to clear old compiled files inside the `AppData\Local\Temp` path. This creates a cache-trap where the developer launches a sandbox window that continuously runs dead code from an older build. 
   * *Resolution Strategy:* If execution hangs, bypass the debugger host completely by running a clean manual build via `npm run compile` and sideloading the extension root folder directly into the host system profile folder path: `~/.vscode/extensions/`.

---

## 4. The Canonical Working Blueprint Artifacts

### A. The Production Manifest Config (`package.json`)
```json
{
  "name": "vscode-extension",
  "displayName": "Folder Insight",
  "description": "Automatically showcases folder_description.md when navigating project directories.",
  "version": "0.0.1",
  "engines": {
    "vscode": "^1.120.0"
  },
  "categories": [
    "Other"
  ],
  "activationEvents": [
    "onStartupFinished"
  ],
  "main": "./dist/extension.js",
  "contributes": {
    "commands": [
      {
        "command": "vscode-extension.openDescription",
        "title": "Folder Insight: Open Description File"
      },
      {
        "command": "vscode-extension.refreshTree",
        "title": "Refresh Explorer",
        "icon": "$(refresh)"
      }
    ],
    "views": {
      "explorer": [
        {
          "id": "folderInsightTree",
          "name": "Folder Insight Notes"
        }
      ]
    },
    "menus": {
      "explorer/context": [
        {
          "command": "vscode-extension.openDescription",
          "when": "explorerResourceIsFolder",
          "group": "navigation"
        }
      ],
      "view/title": [
        {
          "command": "vscode-extension.refreshTree",
          "when": "view == folderInsightTree",
          "group": "navigation"
        }
      ]
    }
  },
  "scripts": {
    "vscode:prepublish": "npm run package",
    "compile": "node esbuild.js",
    "watch": "node esbuild.js --watch",
    "package": "node esbuild.js --production"
  },
  "devDependencies": {
    "@types/vscode": "^1.120.0",
    "esbuild": "^0.27.3"
  }
}