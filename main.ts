import { Notice, Plugin } from "obsidian";
import { reportText, SCANNERS } from "../../src/scanners";
export default class FreeScoutPlugin extends Plugin {
  onload(): void {
    const scanner = SCANNERS["tag-case-scout"];
    this.addCommand({ id: "scan-tag-case-scout", name: scanner.command, callback: () => new Notice(reportText("tag-case-scout", scanner.run(this.app)), 12000) });
  }
}