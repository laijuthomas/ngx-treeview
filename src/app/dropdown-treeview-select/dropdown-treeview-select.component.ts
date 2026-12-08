import { Component, ViewChild, OnChanges, ChangeDetectionStrategy, inject, input, output, linkedSignal } from '@angular/core';
import { isNil } from 'lodash';
import { TreeviewI18n, TreeviewItem, TreeviewConfig, DropdownTreeviewComponent, TreeviewHelper } from 'angular-treeview';
import { DropdownTreeviewSelectI18n } from './dropdown-treeview-select-i18n';
import { FormsModule } from '@angular/forms';
import { DropdownTreeviewComponent as DropdownTreeviewComponent_1 } from '../../../projects/angular-treeview/src/lib/components/dropdown-treeview/dropdown-treeview.component';

@Component({
    selector: 'ngx-dropdown-treeview-select',
    templateUrl: './dropdown-treeview-select.component.html',
    styleUrls: [
        './dropdown-treeview-select.component.scss'
    ],
    providers: [
        { provide: TreeviewI18n, useClass: DropdownTreeviewSelectI18n }
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DropdownTreeviewComponent_1]
})
export class DropdownTreeviewSelectComponent implements OnChanges {
  i18n = inject(TreeviewI18n);

  readonly config = input<TreeviewConfig>(TreeviewConfig.create({
    hasAllCheckBox: false,
    hasCollapseExpand: false,
    hasFilter: true,
    maxHeight: 500
  }));
  readonly items = input<TreeviewItem[]>(undefined);
  readonly value = input<any>(undefined);
  readonly valueChange = output<any>();
  @ViewChild(DropdownTreeviewComponent, { static: false }) dropdownTreeviewComponent: DropdownTreeviewComponent;
  filterText: string;
  private readonly internalValue = linkedSignal<any>(() => this.value());
  private dropdownTreeviewSelectI18n: DropdownTreeviewSelectI18n;

  constructor() {
    const i18n = this.i18n;

    this.dropdownTreeviewSelectI18n = i18n as DropdownTreeviewSelectI18n;
  }

  ngOnChanges(): void {
    this.updateSelectedItem();
  }

  select(item: TreeviewItem): void {
    if (!item.children) {
      this.selectItem(item);
    }
  }

  private updateSelectedItem(): void {
    const items = this.items();
    if (!isNil(items)) {
      const selectedItem = TreeviewHelper.findItemInList(items, this.internalValue());
      this.selectItem(selectedItem);
    }
  }

  private selectItem(item: TreeviewItem): void {
    if (this.dropdownTreeviewSelectI18n.selectedItem !== item) {
      this.dropdownTreeviewSelectI18n.selectedItem = item;
      if (this.dropdownTreeviewComponent) {
        this.dropdownTreeviewComponent.onSelectedChange([item]);
      }

      if (item) {
        if (this.internalValue() !== item.value) {
          this.internalValue.set(item.value);
          this.valueChange.emit(item.value);
        }
      }
    }
  }
}
