import * as vscode from 'vscode';

export const defaultColor: string = '#FF5555';

export const hexThemeColors: Record<string, string> = {
  // Reds
  [defaultColor]: 'terminal.ansiRed',
  '#E06C75': 'terminal.ansiBrightRed',

  // Oranges
  '#FF9944': 'terminal.ansiYellow',
  '#D7BA7D': 'terminal.ansiBrightYellow',

  // Greens
  '#6A9955': 'terminal.ansiGreen',
  '#98C379': 'terminal.ansiBrightGreen',

  // Cyans
  '#4EC9B0': 'terminal.ansiCyan',
  '#9CDCFE': 'terminal.ansiBrightCyan',

  // Blues
  '#0000FF': 'terminal.ansiBlue',
  '#4FC1FF': 'terminal.ansiBrightBlue',

  // Purples / Magentas
  '#AA66FF': 'terminal.ansiMagenta',
  '#B48EAD': 'terminal.ansiBrightMagenta',

  // Whites / Grays
  '#FFFFFF': 'terminal.ansiWhite',

  // Blacks
  '#000000': 'terminal.ansiBlack',
  '#D4D4D4': 'terminal.ansiBrightBlack',
};

export const defaultColors: vscode.QuickPickItem[] = Object.keys(
  hexThemeColors,
).map((color) => ({
  label: `$(pinned) ${hexThemeColors[color]
    .replace('terminal.ansi', '')
    .replace(/([A-Z])/g, ' $1')
    .trim()}`,
  description: color,
}));

export const presetColors: vscode.QuickPickItem[] = [
  ...defaultColors,

  { label: '', kind: vscode.QuickPickItemKind.Separator },

  // @todo need to try to figure out how to implement custom colors in tabs.

  //   { label: '$(edit) Custom...', description: 'Enter a hex color' },
  //   { label: '$(symbol-color) Color Picker', description: 'Select color' },

  //   { label: '', kind: vscode.QuickPickItemKind.Separator },

  { label: '$(remove-close) Clear color', description: '' },
];
