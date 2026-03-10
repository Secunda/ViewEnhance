import * as vscode from 'vscode';
import { defaultColor, presetColors } from '../lib/colorPicker/colors';
import { TabColorService } from '../services/tabColorService';

export const tabColorSettings = (tabColorService: TabColorService) =>
  vscode.commands.registerCommand(
    'viewenhance.tabColorSettings',
    async (uri: vscode.Uri) => {
      const picked = await vscode.window.showQuickPick(presetColors, {
        title: 'Tab Color',
        placeHolder: 'Choose a color for this tab',
      });

      if (!picked) {
        return;
      }

      let color: string | undefined;

      switch (picked.label) {
        case '$(symbol-color) Color Picker':
          vscode.commands.executeCommand(
            'viewenhance.selectTabColorFromPalette',
            uri,
          );
          break;

        case '$(edit) Custom...':
          color = await vscode.window.showInputBox({
            title: 'Custom Tab Color',
            prompt: 'Enter a hex color code',
            placeHolder: '#RRGGBB',
            validateInput: (value) => {
              return /^#[0-9A-Fa-f]{6}$/.test(value)
                ? null
                : `Please enter a valid hex color (e.g. ${defaultColor})`;
            },
          });
          break;

        case '$(remove-close) Clear color':
          color = '';
          break;

        default:
          color = picked.description;
          break;
      }

      if (color === undefined) {
        return;
      }

      if (color) {
        // Set color for provided path
        tabColorService.setColor(uri, color);
      } else {
        // Clear color for provided path
        tabColorService.clearColor(uri);
      }
    },
  );
