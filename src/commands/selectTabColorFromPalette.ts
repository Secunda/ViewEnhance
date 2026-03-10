import * as vscode from 'vscode';
import { initColorPickerPanel } from '../lib/colorPicker';
import { TabColorService } from '../services/tabColorService';

export const selectTabColorFromPalette = (service: TabColorService) =>
  vscode.commands.registerCommand(
    'viewenhance.selectTabColorFromPalette',
    async (uri: vscode.Uri) => {
      initColorPickerPanel(uri, service);
    },
  );
