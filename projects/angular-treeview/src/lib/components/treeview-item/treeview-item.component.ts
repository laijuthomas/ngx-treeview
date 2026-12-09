import { Component, TemplateRef, ChangeDetectionStrategy, inject, input, output } from '@angular/core';
import { isNil } from '../../helpers/lang-utils';
import { TreeviewItem } from '../../models/treeview-item';
import { TreeviewConfig } from '../../models/treeview-config';
import { TreeviewItemTemplateContext } from '../../models/treeview-item-template-context';
import { NgTemplateOutlet } from '@angular/common';

@Component({
    selector: 'ngx-treeview-item',
    templateUrl: './treeview-item.component.html',
    styleUrls: ['./treeview-item.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [NgTemplateOutlet]
})
export class TreeviewItemComponent {
  private defaultConfig = inject(TreeviewConfig);

  readonly config = input<TreeviewConfig>(this.defaultConfig);
  readonly template = input<TemplateRef<TreeviewItemTemplateContext>>(undefined);
  readonly item = input<TreeviewItem>(undefined);
  readonly checkedChange = output<boolean>();

  onCollapseExpand = () => {
    this.item().collapsed = !this.item().collapsed;
  }

  onCheckedChange = () => {
    const checked = this.item().checked;
    if (!isNil(this.item().children) && !this.config().decoupleChildFromParent) {
      this.item().children.forEach(child => child.setCheckedRecursive(checked));
    }
    this.checkedChange.emit(checked);
  }

  onChildCheckedChange(child: TreeviewItem, checked: boolean): void {
    if (!this.config().decoupleChildFromParent) {
      let itemChecked: boolean = null;
      for (const childItem of this.item().children) {
        if (itemChecked === null) {
          itemChecked = childItem.checked;
        } else if (itemChecked !== childItem.checked) {
          itemChecked = undefined;
          break;
        }
      }

      if (itemChecked === null) {
        itemChecked = false;
      }

      if (this.item().checked !== itemChecked) {
        this.item().checked = itemChecked;
      }

    }

    this.checkedChange.emit(checked);
  }
}
