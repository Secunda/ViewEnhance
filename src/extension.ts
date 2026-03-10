// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import { tabColorSettings } from './commands/tabColorSettings';
import { selectTabColorFromPalette } from './commands/selectTabColorFromPalette';
import { TabColorService } from './services/tabColorService';
import { TabColorDecorationProvider } from './providers/tabColorDecorationProvider';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  const tabColorService = new TabColorService(context.globalState);
  const decorationProvider = new TabColorDecorationProvider(tabColorService);

  // React to any color change
  tabColorService.onDidChangeColor(({ uri, color }) => {
    vscode.window.showInformationMessage(
      `[ViewEnhance] ${uri.fsPath} → ${color ?? 'cleared'}`,
    );
  });

  context.subscriptions.push(
    tabColorService,
    vscode.window.registerFileDecorationProvider(decorationProvider),
    tabColorSettings(tabColorService),
    selectTabColorFromPalette(tabColorService),
  );
}

export function deactivate() {}
