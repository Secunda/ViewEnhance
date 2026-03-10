import * as vscode from 'vscode';
import { defaultColor, defaultColors } from './colors';
import { TabColorService } from '../../services/tabColorService';

export const initColorPickerPanel = (
  uri: vscode.Uri,
  service: TabColorService,
) => {
  const panel = vscode.window.createWebviewPanel(
    'tabColorPicker',
    'Tab Color',
    vscode.ViewColumn.Active,
    { enableScripts: true },
  );

  panel.webview.html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Tab Color Picker</title>
      <style>
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #1e1e1e;
          color: #ccc;
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 100vh;
        }

        .card {
          background: #252526;
          border: 1px solid #3c3c3c;
          border-radius: 12px;
          padding: 28px 24px;
          width: 280px;
          display: flex;
          flex-direction: column;
          gap: 20px;
          box-shadow: 0 8px 32px rgba(0,0,0,.45);
        }

        h2 {
          font-size: 14px;
          font-weight: 600;
          color: #e0e0e0;
          letter-spacing: .4px;
        }

        /* ── Color wheel ── */
        .picker-wrap {
          position: relative;
          width: 100%;
          aspect-ratio: 1;
          border-radius: 10px;
          overflow: hidden;
          cursor: pointer;
        }
        .picker-wrap input[type="color"] {
          position: absolute;
          inset: -20px;
          width: calc(100% + 40px);
          height: calc(100% + 40px);
          border: none;
          padding: 0;
          cursor: pointer;
          opacity: 1;
        }

        /* ── Hex row ── */
        .hex-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .swatch {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          border: 2px solid #3c3c3c;
          background: #FF5555;
          flex-shrink: 0;
          transition: background .1s;
        }
        .hex-input {
          flex: 1;
          background: #1e1e1e;
          border: 1px solid #3c3c3c;
          border-radius: 6px;
          color: #e0e0e0;
          font-size: 13px;
          font-family: 'Menlo', 'Consolas', monospace;
          padding: 8px 10px;
          outline: none;
          transition: border-color .15s;
          text-transform: uppercase;
        }
        .hex-input:focus { border-color: #007acc; }

        /* ── Presets ── */
        .presets {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 7px;
        }
        .preset {
          width: 100%;
          aspect-ratio: 1;
          border-radius: 6px;
          border: 2px solid transparent;
          cursor: pointer;
          transition: transform .1s, border-color .1s;
        }
        .preset:hover { transform: scale(1.18); }
        .preset.active { border-color: #fff; }

        /* ── Buttons ── */
        .btn-row {
          display: flex;
          gap: 10px;
        }
        button {
          flex: 1;
          padding: 9px 0;
          border: none;
          border-radius: 7px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: filter .15s, transform .1s;
        }
        button:active { transform: scale(.97); }

        .btn-clear {
          background: #3c3c3c;
          color: #ccc;
        }
        .btn-clear:hover { filter: brightness(1.25); }

        .btn-apply {
          background: #007acc;
          color: #fff;
        }
        .btn-apply:hover { filter: brightness(1.15); }
      </style>
    </head>
    <body>
      <div class="card">
        <h2>Tab Color</h2>

        <div class="picker-wrap">
          <input type="color" id="colorWheel" value="${defaultColor}" />
        </div>

        <div class="hex-row">
          <div class="swatch" id="swatch"></div>
          <input class="hex-input" id="hexInput" type="text" maxlength="7" value="${defaultColor}" />
        </div>

        <div class="presets" id="presets"></div>

        <div class="btn-row">
          <button class="btn-clear" id="btnClear">Clear</button>
          <button class="btn-apply" id="btnApply">Apply</button>
        </div>
      </div>

      <script>
        const vscode = acquireVsCodeApi();

        const PRESETS = [
          ${defaultColors.map((c) => `'${c.description}'`).join(',')}
        ];

        const wheel    = document.getElementById('colorWheel');
        const hexInput = document.getElementById('hexInput');
        const swatch   = document.getElementById('swatch');
        const presets  = document.getElementById('presets');

        // Build preset swatches
        PRESETS.forEach(hex => {
          const btn = document.createElement('button');
          btn.className = 'preset';
          btn.style.background = hex;
          btn.title = hex;
          btn.addEventListener('click', () => setColor(hex, btn));
          presets.appendChild(btn);
        });

        function setColor(hex, activeBtn) {
          wheel.value = hex;
          hexInput.value = hex.toUpperCase();
          swatch.style.background = hex;
          document.querySelectorAll('.preset').forEach(b => b.classList.remove('active'));
          if (activeBtn) activeBtn.classList.add('active');
        }

        // Sync wheel → hex + swatch
        wheel.addEventListener('input', () => setColor(wheel.value, null));

        // Sync hex input → wheel + swatch
        hexInput.addEventListener('input', () => {
          const v = hexInput.value;
          if (/^#[0-9A-Fa-f]{6}$/.test(v)) setColor(v, null);
        });

        // Initialise swatch
        setColor('${defaultColor}', presets.firstChild);

        document.getElementById('btnApply').addEventListener('click', () => {
          vscode.postMessage({ action: 'apply', color: hexInput.value.toUpperCase() });
        });

        document.getElementById('btnClear').addEventListener('click', () => {
          vscode.postMessage({ action: 'clear', color: '' });
        });
      </script>
    </body>
    </html>
    `;

  panel.webview.onDidReceiveMessage((msg) => {
    if (msg.action === 'apply') {
      // Set color for provided path
      service.setColor(uri, msg.color);
      panel.dispose();
    } else if (msg.action === 'clear') {
      // Clear color for provided path
      service.clearColor(uri);
      panel.dispose();
    }
  });
};
