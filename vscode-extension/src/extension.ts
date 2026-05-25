import * as path from 'path';
import * as vscode from 'vscode';

type OpenOptions = {
	silent?: boolean;
};

type InsightNode = {
	uri: vscode.Uri;
	label: string;
	type: vscode.FileType;
	hasDescription: boolean;
};

const extensionSection = 'folderInsight';
const previewedDescriptionFiles = new Set<string>();
const treeViewIds = ['folderInsightTree', 'folderInsightExplorerTree'];
const materialIconThemeExtensionId = 'PKief.material-icon-theme';
const materialIconThemeId = 'material-icon-theme';
const materialIconThemePromptKey = 'folderInsight.materialIconThemePrompted';

export function activate(context: vscode.ExtensionContext) {
	const treeProvider = new FolderInsightTreeProvider();
	const treeViews = treeViewIds.map((viewId) => vscode.window.createTreeView(viewId, {
		treeDataProvider: treeProvider,
		showCollapseAll: true
	}));

	scheduleMissingDescriptionTabCleanup(context);
	void promptForMaterialIconTheme(context);

	context.subscriptions.push(
		...treeViews,
		...treeViews.map((treeView) => treeView.onDidChangeSelection(async (event) => {
			await handleTreeSelection(event.selection);
		})),
		vscode.commands.registerCommand('folder-insight.openDescription', async (uri?: vscode.Uri, options?: OpenOptions) => {
			const folderUri = await resolveFolderUri(uri);

			if (!folderUri) {
				vscode.window.showInformationMessage('Folder Insight needs a folder to open.');
				return;
			}

			await openDescriptionForFolder(folderUri, options);
		}),
		vscode.commands.registerCommand('folder-insight.refreshTree', () => treeProvider.refresh()),
		vscode.workspace.onDidChangeConfiguration((event) => {
			if (event.affectsConfiguration(extensionSection)) {
				treeProvider.refresh();
			}
		}),
		vscode.window.onDidChangeActiveTextEditor((editor) => {
			void openPreviewForActiveDescriptionEditor(editor);
		}),
		vscode.window.tabGroups.onDidChangeTabs(() => {
			void closeMissingDescriptionTabs();
		}),
		createDescriptionWatcher(treeProvider)
	);

	void openPreviewForActiveDescriptionEditor(vscode.window.activeTextEditor);
}

export function deactivate() {}

async function handleTreeSelection(selection: readonly InsightNode[]): Promise<void> {
	const [selectedNode] = selection;

	if (!selectedNode) {
		return;
	}

	if (isDirectoryType(selectedNode.type)) {
		await openDescriptionForFolder(selectedNode.uri, { silent: true });
		return;
	}

	await openFile(selectedNode.uri);
}

class FolderInsightTreeProvider implements vscode.TreeDataProvider<InsightNode> {
	private readonly onDidChangeTreeDataEmitter = new vscode.EventEmitter<InsightNode | undefined | void>();

	readonly onDidChangeTreeData = this.onDidChangeTreeDataEmitter.event;

	refresh(): void {
		this.onDidChangeTreeDataEmitter.fire();
	}

	getTreeItem(element: InsightNode): vscode.TreeItem {
		const isDirectory = isDirectoryType(element.type);
		const item = new vscode.TreeItem(
			element.label,
			isDirectory ? vscode.TreeItemCollapsibleState.Collapsed : vscode.TreeItemCollapsibleState.None
		);

		item.resourceUri = element.uri;
		item.contextValue = getContextValue(element);
		item.description = isDirectory && element.hasDescription ? getDescriptionFileName() : undefined;
		item.tooltip = element.uri.fsPath;

		if (!isDirectory) {
			item.command = {
				command: 'vscode.open',
				title: 'Open File',
				arguments: [element.uri]
			};
		}

		return item;
	}

	async getChildren(element?: InsightNode): Promise<InsightNode[]> {
		const roots = vscode.workspace.workspaceFolders;

		if (!roots || roots.length === 0) {
			return [];
		}

		if (!element) {
			return Promise.all(
				roots.map(async (folder) => ({
					uri: folder.uri,
					label: folder.name,
					type: vscode.FileType.Directory,
					hasDescription: await descriptionExists(folder.uri)
				}))
			);
		}

		if (!isDirectoryType(element.type)) {
			return [];
		}

		return getChildEntries(element.uri);
	}
}

function getContextValue(element: InsightNode): string {
	if (isDirectoryType(element.type)) {
		return element.hasDescription ? 'folderInsightFolderWithDescription' : 'folderInsightFolder';
	}

	return path.basename(element.uri.fsPath) === getDescriptionFileName()
		? 'folderInsightDescriptionFile'
		: 'folderInsightFile';
}

async function getChildEntries(folderUri: vscode.Uri): Promise<InsightNode[]> {
	const excludedFolders = new Set(getExcludedFolders());

	try {
		const entries = await vscode.workspace.fs.readDirectory(folderUri);
		const visibleEntries = entries
			.filter(([name, type]) => !isDirectoryType(type) || !excludedFolders.has(name))
			.sort(([leftName, leftType], [rightName, rightType]) => {
				const leftIsDirectory = isDirectoryType(leftType);
				const rightIsDirectory = isDirectoryType(rightType);

				if (leftIsDirectory !== rightIsDirectory) {
					return leftIsDirectory ? -1 : 1;
				}

				return leftName.localeCompare(rightName);
			});

		return Promise.all(
			visibleEntries.map(async ([name, type]) => {
				const childUri = vscode.Uri.joinPath(folderUri, name);
				const isDirectory = isDirectoryType(type);

				return {
					uri: childUri,
					label: name,
					type,
					hasDescription: isDirectory ? await descriptionExists(childUri) : false
				};
			})
		);
	} catch {
		return [];
	}
}

async function resolveFolderUri(uri?: vscode.Uri): Promise<vscode.Uri | undefined> {
	if (!uri) {
		return undefined;
	}

	try {
		const stat = await vscode.workspace.fs.stat(uri);

		if (isDirectoryType(stat.type)) {
			return uri;
		}
	} catch {
		return undefined;
	}

	return vscode.Uri.file(path.dirname(uri.fsPath));
}

async function openFile(uri: vscode.Uri): Promise<void> {
	try {
		const document = await vscode.workspace.openTextDocument(uri);
		await vscode.window.showTextDocument(document, {
			preview: false,
			viewColumn: vscode.ViewColumn.One
		});

		if (path.basename(uri.fsPath) === getDescriptionFileName() && shouldOpenPreviewToSide()) {
			await openMarkdownPreviewToSide(uri);
		}
	} catch (error) {
		vscode.window.showErrorMessage(`Folder Insight failed to open file: ${String(error)}`);
	}
}

async function promptForMaterialIconTheme(context: vscode.ExtensionContext): Promise<void> {
	if (context.globalState.get<boolean>(materialIconThemePromptKey, false)) {
		return;
	}

	const materialIconTheme = vscode.extensions.getExtension(materialIconThemeExtensionId);

	if (!materialIconTheme) {
		return;
	}

	const currentIconTheme = vscode.workspace.getConfiguration('workbench').get<string>('iconTheme');

	if (currentIconTheme === materialIconThemeId) {
		await context.globalState.update(materialIconThemePromptKey, true);
		return;
	}

	const useTheme = 'Use Material Icons';
	const skip = 'Not Now';
	const choice = await vscode.window.showInformationMessage(
		'Folder Insight looks best with Material Icon Theme.',
		useTheme,
		skip
	);

	await context.globalState.update(materialIconThemePromptKey, true);

	if (choice === useTheme) {
		await vscode.workspace.getConfiguration('workbench').update('iconTheme', materialIconThemeId, vscode.ConfigurationTarget.Global);
	}
}

async function openDescriptionForFolder(folderUri: vscode.Uri, options: OpenOptions = {}): Promise<void> {
	if (!isEnabled()) {
		if (!options.silent) {
			vscode.window.showInformationMessage('Folder Insight is disabled in settings.');
		}

		return;
	}

	const descriptionUri = vscode.Uri.joinPath(folderUri, getDescriptionFileName());

	if (!(await uriExists(descriptionUri))) {
		if (!options.silent) {
			vscode.window.showInformationMessage(`No ${getDescriptionFileName()} file found in ${path.basename(folderUri.fsPath)}.`);
		}

		return;
	}

	try {
		const document = await vscode.workspace.openTextDocument(descriptionUri);

		await vscode.window.showTextDocument(document, {
			preview: false,
			viewColumn: vscode.ViewColumn.One
		});

		if (shouldOpenPreviewToSide()) {
			await openMarkdownPreviewToSide(descriptionUri);
		}
	} catch (error) {
		vscode.window.showErrorMessage(`Folder Insight failed to open ${getDescriptionFileName()}: ${String(error)}`);
	}
}

async function openMarkdownPreviewToSide(uri: vscode.Uri): Promise<void> {
	try {
		await vscode.commands.executeCommand('vscode.openWith', uri, 'vscode.markdown.preview.editor', {
			viewColumn: vscode.ViewColumn.Beside,
			preserveFocus: true,
			preview: false
		});
	} catch {
		await vscode.commands.executeCommand('markdown.showPreviewToSide', uri);
	}
}

async function openPreviewForActiveDescriptionEditor(editor: vscode.TextEditor | undefined): Promise<void> {
	if (!editor || !isEnabled() || !shouldOpenPreviewToSide()) {
		return;
	}

	const uri = editor.document.uri;

	if (uri.scheme !== 'file' || path.basename(uri.fsPath) !== getDescriptionFileName() || !(await uriExists(uri))) {
		return;
	}

	const previewKey = uri.toString();

	if (previewedDescriptionFiles.has(previewKey)) {
		return;
	}

	previewedDescriptionFiles.add(previewKey);
	await openMarkdownPreviewToSide(uri);
}

async function descriptionExists(folderUri: vscode.Uri): Promise<boolean> {
	return uriExists(vscode.Uri.joinPath(folderUri, getDescriptionFileName()));
}

async function uriExists(uri: vscode.Uri): Promise<boolean> {
	try {
		await vscode.workspace.fs.stat(uri);
		return true;
	} catch {
		return false;
	}
}

function scheduleMissingDescriptionTabCleanup(context: vscode.ExtensionContext): void {
	const cleanupDelays = [0, 250, 1000, 3000];

	for (const delay of cleanupDelays) {
		const timeout = setTimeout(() => {
			void closeMissingDescriptionTabs();
		}, delay);

		context.subscriptions.push({
			dispose: () => clearTimeout(timeout)
		});
	}
}

async function closeMissingDescriptionTabs(): Promise<void> {
	const descriptionFileName = getDescriptionFileName();

	for (const tabGroup of vscode.window.tabGroups.all) {
		for (const tab of tabGroup.tabs) {
			const uri = getTabUri(tab);

			if (!uri || path.basename(uri.fsPath) !== descriptionFileName || await uriExists(uri)) {
				continue;
			}

			await vscode.window.tabGroups.close(tab);
		}
	}
}

function getTabUri(tab: vscode.Tab): vscode.Uri | undefined {
	const input = tab.input;

	if (input instanceof vscode.TabInputText) {
		return input.uri;
	}

	if (input instanceof vscode.TabInputTextDiff) {
		return input.modified;
	}

	if (input instanceof vscode.TabInputCustom) {
		return input.uri;
	}

	if (input instanceof vscode.TabInputWebview) {
		return undefined;
	}

	if (input instanceof vscode.TabInputNotebook) {
		return input.uri;
	}

	if (input instanceof vscode.TabInputNotebookDiff) {
		return input.modified;
	}

	return undefined;
}

function createDescriptionWatcher(treeProvider: FolderInsightTreeProvider): vscode.FileSystemWatcher {
	const watcher = vscode.workspace.createFileSystemWatcher(`**/${getDescriptionFileName()}`);

	watcher.onDidCreate(() => treeProvider.refresh());
	watcher.onDidDelete(() => treeProvider.refresh());
	watcher.onDidChange(() => treeProvider.refresh());

	return watcher;
}

function isEnabled(): boolean {
	return vscode.workspace.getConfiguration(extensionSection).get<boolean>('enabled', true);
}

function shouldOpenPreviewToSide(): boolean {
	return vscode.workspace.getConfiguration(extensionSection).get<boolean>('previewToSide', true);
}

function getDescriptionFileName(): string {
	const fileName = vscode.workspace.getConfiguration(extensionSection).get<string>('descriptionFileName', 'folder_description.md').trim();
	return fileName || 'folder_description.md';
}

function getExcludedFolders(): string[] {
	return vscode.workspace.getConfiguration(extensionSection).get<string[]>('excludedFolders', [
		'.git',
		'node_modules',
		'dist',
		'out',
		'.vscode-test'
	]);
}

function isDirectoryType(type: vscode.FileType): boolean {
	return (type & vscode.FileType.Directory) !== 0;
}
