import { TestBed, ComponentFixture } from '@angular/core/testing';
import { TreeviewItem, TreeviewSelection } from '../models/treeview-item';
import { TreeviewComponent } from '../components/treeview/treeview.component';
import { TreeviewI18n, DefaultTreeviewI18n } from '../models/treeview-i18n';
import { TreeviewConfig } from '../models/treeview-config';
import {
  TreeviewEventParser, DefaultTreeviewEventParser, DownlineTreeviewEventParser, OrderDownlineTreeviewEventParser
} from './treeview-event-parser';

const selectionWithUndefinedCheckedItems: TreeviewSelection = {
  checkedItems: undefined,
  uncheckedItems: undefined
};

const selectionWithNullCheckedItems: TreeviewSelection = {
  checkedItems: null,
  uncheckedItems: undefined
};

describe('DefaultTreeviewEventParser', () => {
  let parser: TreeviewEventParser;
  let fixture: ComponentFixture<TreeviewComponent>;
  let fakeComponent: TreeviewComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TreeviewEventParser, useClass: DefaultTreeviewEventParser },
        { provide: TreeviewI18n, useClass: DefaultTreeviewI18n },
        TreeviewConfig
      ]
    });
    parser = TestBed.inject(TreeviewEventParser);
    fixture = TestBed.createComponent(TreeviewComponent);
    fakeComponent = fixture.componentInstance;
  });

  it('should return empty list if checkedItems is null or undefined', () => {
    fixture.componentRef.setInput('items', undefined);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    let result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);

    fixture.componentRef.setInput('items', undefined);
    fakeComponent.selection = selectionWithNullCheckedItems;
    result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);
  });

  it('should return list of value of checked items', () => {
    fixture.componentRef.setInput('items', undefined);
    fakeComponent.selection = {
      checkedItems: [
        new TreeviewItem({ text: 'Item1', value: 1 }),
        new TreeviewItem({ text: 'Item2', value: 2 })
      ],
      uncheckedItems: undefined
    };

    const result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([1, 2]);
  });
});

describe('DownlineTreeviewEventParser', () => {
  let parser: TreeviewEventParser;
  let fixture: ComponentFixture<TreeviewComponent>;
  let fakeComponent: TreeviewComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TreeviewEventParser, useClass: DownlineTreeviewEventParser },
        { provide: TreeviewI18n, useClass: DefaultTreeviewI18n },
        TreeviewConfig
      ]
    });
    parser = TestBed.inject(TreeviewEventParser);
    fixture = TestBed.createComponent(TreeviewComponent);
    fakeComponent = fixture.componentInstance;
  });

  it('should return empty list if items is null or undefined', () => {
    fixture.componentRef.setInput('items', undefined);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    let result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);

    fixture.componentRef.setInput('items', null);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);
  });

  it('should return list of checked items with links', () => {
    const item1 = new TreeviewItem({ text: 'Item1', value: 1, checked: false });
    const item1Child1 = new TreeviewItem({ text: 'Item11', value: 11 });
    const item1Child2 = new TreeviewItem({
      text: 'Item12', value: 12, checked: false,
      children: [
        { text: 'Item12', value: 12, checked: false }
      ]
    });
    item1.children = [item1Child1, item1Child2];
    const item2 = new TreeviewItem({ text: 'Item2', value: 2 });
    const item3 = new TreeviewItem({ text: 'Item3', value: 3, checked: false });
    fixture.componentRef.setInput('items', [item1, item2, item3]);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    const result = parser.getSelectedChange(fakeComponent);
    const expected = [
      {
        item: item1Child1,
        parent: {
          item: item1,
          parent: null
        }
      },
      {
        item: item2,
        parent: null
      }
    ];
    expect(result).toEqual(expected);
  });
});

describe('OrderDownlineTreeviewEventParser', () => {
  let parser: TreeviewEventParser;
  let fixture: ComponentFixture<TreeviewComponent>;
  let fakeComponent: TreeviewComponent;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: TreeviewEventParser, useClass: OrderDownlineTreeviewEventParser },
        { provide: TreeviewI18n, useClass: DefaultTreeviewI18n },
        TreeviewConfig
      ]
    });
    parser = TestBed.inject(TreeviewEventParser);
    fixture = TestBed.createComponent(TreeviewComponent);
    fakeComponent = fixture.componentInstance;
  });

  it('should return empty list if items is null or undefined', () => {
    fixture.componentRef.setInput('items', undefined);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    let result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);

    fixture.componentRef.setInput('items', null);
    fakeComponent.selection = selectionWithUndefinedCheckedItems;
    result = parser.getSelectedChange(fakeComponent);
    expect(result).toEqual([]);
  });

  describe('', () => {
    const item1 = new TreeviewItem({ text: 'Item1', value: 1, checked: false });
    const item1Child1 = new TreeviewItem({ text: 'Item11', value: 11 });
    const item1Child2 = new TreeviewItem({
      text: 'Item12', value: 12, checked: false,
      children: [
        { text: 'Item12', value: 12, checked: false }
      ]
    });
    item1.children = [item1Child1, item1Child2];
    const item2 = new TreeviewItem({ text: 'Item2', value: 2, checked: false });
    const item3 = new TreeviewItem({ text: 'Item3', value: 3 });

    beforeEach(() => {
      fixture.componentRef.setInput('items', [item1, item2, item3]);
      fakeComponent.selection = selectionWithUndefinedCheckedItems;
    });

    it('should return list of checked items with links', () => {
      const result = parser.getSelectedChange(fakeComponent);
      const expected = [
        {
          item: item1Child1,
          parent: {
            item: item1,
            parent: null
          }
        },
        {
          item: item3,
          parent: null
        }
      ];
      expect(result).toEqual(expected);
    });

    it('should return list of checked items with links by order', () => {
      parser.getSelectedChange(fakeComponent);
      item1Child1.checked = false;
      item2.checked = true;
      const result = parser.getSelectedChange(fakeComponent);
      const expected = [
        {
          item: item3,
          parent: null
        },
        {
          item: item2,
          parent: null
        }
      ];
      expect(result).toEqual(expected);
    });
  });
});
