import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TreeviewItem, TreeviewConfig } from 'angular-treeview';
import { BookService } from '../book/book.service';
import { DropdownTreeviewSelectComponent } from './dropdown-treeview-select.component';

@Component({
    selector: 'ngx-dropdown-treeview-select-demo',
    templateUrl: './dropdown-treeview-select-demo.component.html',
    providers: [
        BookService
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [DropdownTreeviewSelectComponent]
})
export class DropdownTreeviewSelectDemoComponent implements OnInit {
  value = 11;
  items: TreeviewItem[];
  config = TreeviewConfig.create({
    hasFilter: true,
    hasCollapseExpand: true
  });

  constructor(
    private bookService: BookService
  ) { }

  ngOnInit(): void {
    this.items = this.bookService.getBooks();
  }

  onValueChange(value: number): void {
    console.log('valueChange raised with value: ' + value);
  }

  loadBooks1(): void {
    this.items = this.bookService.getBooks();
    this.value = 11;
  }

  loadBooks2(): void {
    this.items = [new TreeviewItem({
      text: 'ABC',
      value: 123456
    })];
    this.value = undefined;
  }
}
