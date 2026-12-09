import { Component, Injectable, OnInit, ViewChild, ChangeDetectionStrategy, inject } from '@angular/core';
import {
  TreeviewItem, TreeviewConfig, TreeviewHelper, TreeviewComponent,
  TreeviewEventParser, OrderDownlineTreeviewEventParser, DownlineTreeviewItem
} from 'angular-treeview';
import { ProductService } from './product.service';
import { FormsModule } from '@angular/forms';
import { TreeviewComponent as TreeviewComponent_1 } from '../../../projects/angular-treeview/src/lib/components/treeview/treeview.component';

@Injectable()
export class ProductTreeviewConfig extends TreeviewConfig {
  override hasAllCheckBox = true;
  override hasFilter = true;
  override hasCollapseExpand = false;
  override maxHeight = 400;
}

@Component({
    selector: 'ngx-product',
    styleUrls: ['./product.component.scss'],
    templateUrl: './product.component.html',
    providers: [
        ProductService,
        { provide: TreeviewEventParser, useClass: OrderDownlineTreeviewEventParser },
        { provide: TreeviewConfig, useClass: ProductTreeviewConfig }
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, TreeviewComponent_1]
})
export class ProductComponent implements OnInit {
  private service = inject(ProductService);

  @ViewChild(TreeviewComponent, { static: false }) treeviewComponent: TreeviewComponent;
  items: TreeviewItem[];
  rows: string[];

  ngOnInit(): void {
    this.items = this.service.getProducts();
  }

  onSelectedChange(downlineItems: DownlineTreeviewItem[]): void {
    this.rows = [];
    downlineItems.forEach(downlineItem => {
      const item = downlineItem.item;
      const value = item.value;
      const texts = [item.text];
      let parent = downlineItem.parent;
      while (parent !== null && parent !== undefined) {
        texts.push(parent.item.text);
        parent = parent.parent;
      }
      const reverseTexts = texts.reverse();
      const row = `${reverseTexts.join(' -> ')} : ${value}`;
      this.rows.push(row);
    });
  }

  removeItem(item: TreeviewItem): void {
    for (const tmpItem of this.items) {
      if (tmpItem === item) {
        const index = this.items.indexOf(item);
        this.items.splice(index, 1);
      } else {
        if (TreeviewHelper.removeItem(tmpItem, item)) {
          break;
        }
      }
    }

    this.treeviewComponent.raiseSelectedChange();
  }
}
