import * as vscode from 'vscode';

const STORAGE_KEY_PREFIX = 'viewenhance.tabColor:';

export type TabColorChangeEvent = {
  uri: vscode.Uri;
  color: string | undefined; // undefined = cleared
};

export class TabColorService implements vscode.Disposable {
  private readonly _onDidChangeColor =
    new vscode.EventEmitter<TabColorChangeEvent>();

  /** Subscribe to color changes: fires on set and clear */
  readonly onDidChangeColor = this._onDidChangeColor.event;

  public constructor(private readonly state: vscode.Memento) {}

  private key(uri: vscode.Uri): string {
    return `${STORAGE_KEY_PREFIX}${uri.toString()}`;
  }

  public getColor(uri: vscode.Uri): string | undefined {
    return this.state.get<string>(this.key(uri));
  }

  public setColor(uri: vscode.Uri, color: string): void {
    this.state.update(this.key(uri), color);
    this._onDidChangeColor.fire({ uri, color });
  }

  public clearColor(uri: vscode.Uri): void {
    this.state.update(this.key(uri), undefined);
    this._onDidChangeColor.fire({ uri, color: undefined });
  }

  dispose(): void {
    this._onDidChangeColor.dispose();
  }
}
