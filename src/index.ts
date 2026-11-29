import { Plugin, showMessage } from "siyuan";
import type { IProtyle } from "siyuan";
import "./style.css";

export default class VocabularyTablePlugin extends Plugin {
  private maskedColumns = new Map<string, Set<number>>();
  private lastNativeCell: HTMLTableCellElement | null = null;

  private readonly onDocumentPointerDown = (event: PointerEvent) => {
    const target = event.target instanceof Element
      ? event.target
      : event.target instanceof Node ? event.target.parentElement : null;
    const cell = target?.closest<HTMLTableCellElement>('[data-type="NodeTable"] td, [data-type="NodeTable"] th');
    if (cell) {
      this.lastNativeCell = cell;
    } else if (target?.closest(".protyle-wysiwyg")) {
      this.lastNativeCell = null;
    }
  };

  private readonly onProtyleLoaded = (event: CustomEvent<{ protyle: IProtyle }>) => {
    this.applyMasks(event.detail.protyle);
  };

  onload() {
    this.eventBus.on("loaded-protyle-static", this.onProtyleLoaded);
    this.eventBus.on("loaded-protyle-dynamic", this.onProtyleLoaded);
    document.addEventListener("pointerdown", this.onDocumentPointerDown, true);
    this.addBreadcrumbButton({
      id: "vocabulary-mask-column",
      icon: "iconEye",
      title: "遮挡 / 显示当前列",
      callback: (_event, protyle) => this.toggleActiveColumn(protyle),
    });
    this.addBreadcrumbButton({
      id: "vocabulary-shuffle-rows",
      icon: "iconRefresh",
      title: "打乱当前表格的数据行",
      callback: (_event, protyle) => this.shuffleActiveTable(protyle),
    });
  }

  onunload() {
    this.eventBus.off("loaded-protyle-static", this.onProtyleLoaded);
    this.eventBus.off("loaded-protyle-dynamic", this.onProtyleLoaded);
    document.removeEventListener("pointerdown", this.onDocumentPointerDown, true);
  }

  private toggleActiveColumn(protyle: IProtyle) {
    const cell = this.lastNativeCell;
    const block = cell?.closest<HTMLElement>('[data-type="NodeTable"]');
    const tableId = block?.dataset.nodeId;
    if (!cell?.isConnected || !block || !tableId || !protyle.element.contains(block)) {
      showMessage("先点击要练习的原生表格中的一个单元格，再点击眼睛按钮。", 3500, "error");
      return;
    }
    const columnIndex = Array.from(cell.parentElement?.children ?? []).indexOf(cell);
    if (columnIndex < 0) return;
    let columns = this.maskedColumns.get(tableId);
    if (!columns) {
      columns = new Set<number>();
      this.maskedColumns.set(tableId, columns);
    }
    if (columns.has(columnIndex)) columns.delete(columnIndex);
    else columns.add(columnIndex);
    if (!columns.size) this.maskedColumns.delete(tableId);
    this.applyMaskToBlock(block, columns);
  }

  private shuffleActiveTable(protyle: IProtyle) {
    const cell = this.lastNativeCell;
    const block = cell?.closest<HTMLElement>('[data-type="NodeTable"]');
    const tableId = block?.dataset.nodeId;
    if (!cell?.isConnected || !block || !tableId || !protyle.element.contains(block)) {
      showMessage("先点击要打乱的原生表格中的一个单元格，再点击刷新按钮。", 3500, "error");
      return;
    }
    const tbody = block.querySelector("tbody");
    if (!tbody || tbody.rows.length < 2) return;
    const columns = this.maskedColumns.get(tableId);
    this.applyMaskToBlock(block, new Set<number>());
    const oldHTML = block.outerHTML;
    const rows = Array.from(tbody.rows);
    for (let index = rows.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [rows[index], rows[swapIndex]] = [rows[swapIndex], rows[index]];
    }
    rows.forEach(row => tbody.append(row));
    protyle.getInstance().updateTransactionElement(block, oldHTML);
    if (columns?.size) requestAnimationFrame(() => {
      const updatedBlock = protyle.element.querySelector<HTMLElement>(`[data-node-id="${CSS.escape(tableId)}"]`);
      if (updatedBlock) this.applyMaskToBlock(updatedBlock, columns);
    });
  }

  private applyMaskToBlock(block: HTMLElement, columns: Set<number>) {
    block.querySelectorAll("tbody tr").forEach(row => {
      Array.from(row.children).forEach((cell, index) => {
        cell.classList.toggle("vocab-native-table-masked", columns.has(index));
      });
    });
  }

  private applyMasks(protyle: IProtyle) {
    if (!this.maskedColumns.size) return;
    protyle.element.querySelectorAll<HTMLElement>('[data-type="NodeTable"]').forEach(block => {
      const tableId = block.dataset.nodeId;
      const columns = tableId ? this.maskedColumns.get(tableId) : undefined;
      if (columns) this.applyMaskToBlock(block, columns);
    });
  }
}
