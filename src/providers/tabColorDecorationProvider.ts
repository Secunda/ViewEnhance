// src/providers/tabColorDecorationProvider.ts
import * as vscode from 'vscode';
import { TabColorService } from '../services/tabColorService';
import { hexThemeColors } from '../lib/colorPicker/colors';

// VS Code only accepts ThemeColor tokens, not hex — so we map
// stored hex values to the nearest built-in theme color token
function hexToThemeColor(hex: string): vscode.ThemeColor {
  const token = hexThemeColors[hex.toUpperCase()] ?? 'terminal.ansiWhite';
  return new vscode.ThemeColor(token);
}

export class TabColorDecorationProvider
  implements vscode.FileDecorationProvider
{
  private readonly _onDidChangeFileDecorations = new vscode.EventEmitter<
    vscode.Uri | vscode.Uri[]
  >();
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  constructor(private readonly service: TabColorService) {
    // Re-decorate whenever a color changes
    service.onDidChangeColor(({ uri }) => {
      this._onDidChangeFileDecorations.fire(uri);
    });
  }

  provideFileDecoration(uri: vscode.Uri): vscode.FileDecoration | undefined {
    const color = this.service.getColor(uri);
    if (!color) return undefined;

    return {
      badge: '★★',
      color: hexToThemeColor(color),
    };
  }

  dispose(): void {
    this._onDidChangeFileDecorations.dispose();
  }
}
