# Folder Insight Specification v1.0.0

## 1. Target Filename
The extension must actively scan for a file named exactly: `folder_description.md`

## 2. Trigger Events
* **On Folder Focus/Expansion:** When a user expands a directory or clicks a directory node in the IDE project tree sidebar, the plugin must look for this file inside that directory.
* **Auto-Open Condition:** If the file exists, the IDE should automatically open it in a background editor tab or rendered Markdown preview.

## 3. Recommended Fallback Behavior
If the file is completely empty, the plugin should auto-populate it with a default header template:
   # 📂 [Folder_Name] Overview
   *Add a brief description of what assets, datasets, or code files live inside this directory.*