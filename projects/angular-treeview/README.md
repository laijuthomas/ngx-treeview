[![npm version](https://img.shields.io/npm/v/@laijuthomas/ngx-treeview.svg)](https://www.npmjs.com/package/@laijuthomas/ngx-treeview)
[![npm](https://img.shields.io/npm/l/@laijuthomas/ngx-treeview.svg)]()

# ngx-treeview

An Angular treeview component with checkbox

## Dependencies

- [Angular](https://angular.io) 22+
- [Lodash](https://lodash.com)
- [Bootstrap 4](https://getbootstrap.com)

This component is currently supporting Bootstrap 4. If you are using Bootstrap 4 alpha 6, please downgrade to the older version 1.0.10.

You can customize CSS yourself to break down dependencies to Bootstrap.

> **v2.0.0** requires Angular 22+ and drops `TreeviewModule` in favor of standalone components — see
> [Installation](#installation) below. If you're on Angular 16, stay on `1.x`
> (`npm install @laijuthomas/ngx-treeview@1`).

## Features

- Unlimited tree level
- State: disabled / collapse, expand
- Filtering
- Internationalization (i18n) support
- Template
- Checkbox with tri-state

## Installation

After install the above dependencies, install `ngx-treeview` via:

```shell
npm install @laijuthomas/ngx-treeview --save
```

Once installed, call `provideTreeview()` in your app's providers (e.g. in `bootstrapApplication`):

```ts
import { bootstrapApplication } from '@angular/platform-browser';
import { provideTreeview } from '@laijuthomas/ngx-treeview';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [provideTreeview(), ...]
});
```

`ngx-treeview` and `ngx-dropdown-treeview` are standalone components — import them directly wherever
you use them:

```ts
import { Component } from '@angular/core';
import { TreeviewComponent, DropdownTreeviewComponent } from '@laijuthomas/ngx-treeview';

@Component({
  selector: 'app-example',
  templateUrl: './example.component.html',
  imports: [TreeviewComponent, DropdownTreeviewComponent]
})
export class ExampleComponent { }
```

If your app still uses NgModules, add `provideTreeview()` to your root `AppModule`'s `providers`
array instead, and import `TreeviewComponent`/`DropdownTreeviewComponent` into any standalone
component or NgModule's `imports` array the same way.

## Usage

#### Treeview:

```html
<ngx-treeview
  [config]="config"
  [items]="items"
  (selectedChange)="onSelectedChange($event)"
  (filterChange)="onFilterChange($event)"
>
</ngx-treeview>
```

#### Treeview with dropdown:

```html
<ngx-dropdown-treeview
  [buttonClass]="buttonClass"
  [config]="config"
  [items]="items"
  (selectedChange)="onSelectedChange($event)"
  (filterChange)="onFilterChange($event)"
>
</ngx-dropdown-treeview>
```

`config` is optional. This is the default configuration:

```js
{
   hasAllCheckBox: true,
   hasFilter: false,
   hasCollapseExpand: false,
   decoupleChildFromParent: false,
   maxHeight: 500
}
```

You can change default configuration easily because TreeviewConfig is injectable.

#### Pipe `ngxTreeview`:

To map your JSON objects to TreeItem objects.

```html
<ngx-dropdown-treeview
  [config]="config"
  [items]="items | ngxTreeview:'textField'"
  (selectedChange)="onSelectedChange($event)"
>
</ngx-dropdown-treeview>
```

#### Create a TreeviewItem:

```js
const itCategory = new TreeviewItem({
  text: "IT",
  value: 9,
  children: [
    {
      text: "Programming",
      value: 91,
      children: [
        {
          text: "Frontend",
          value: 911,
          children: [
            { text: "Angular 1", value: 9111 },
            { text: "Angular 2", value: 9112 },
            { text: "ReactJS", value: 9113 },
          ],
        },
        {
          text: "Backend",
          value: 912,
          children: [
            { text: "C#", value: 9121 },
            { text: "Java", value: 9122 },
            { text: "Python", value: 9123, checked: false },
          ],
        },
      ],
    },
    {
      text: "Networking",
      value: 92,
      children: [
        { text: "Internet", value: 921 },
        { text: "Security", value: 922 },
      ],
    },
  ],
});
```

You can pass the second paramater 'autoCorrectChecked' with value=true (default is false) in constructor of TreeviewItem to correct checked value of it and all of its descendants. In some cases, you need to push or pop children flexibly, checked of parent may be not correct. Then you need to call function correctChecked() to help to correct from root to its descendants.

```js
const vegetableCategory = new TreeviewItem({
  text: "Vegetable",
  value: 2,
  children: [
    { text: "Salad", value: 21 },
    { text: "Potato", value: 22 },
  ],
});
vegetableCategory.children.push(
  new TreeviewItem({ text: "Mushroom", value: 23, checked: false })
);
vegetableCategory.correctChecked(); // need this to make 'Vegetable' node to change checked value from true to false
```

#### TreeviewEventParser:

Extract data from list of checked TreeviewItem and send it in parameter of event selectedChange. Some built-in TreeviewEventParser:

- DefaultTreeviewEventParser: return values of checked items.
- DownlineTreeviewEventParser: return list of checked items in orginal order with their ancestors.
- OrderDownlineTreeviewEventParser: return list of checked items in checked order with their ancestors. Note that: value of a leaf must be different from value of other leaves.

#### Templating:

See the `headerTemplate`/`itemTemplate` inputs on `ngx-treeview`/`ngx-dropdown-treeview`, and the
worked example under `src/app/dropdown-treeview-select` in the
[GitHub repo](https://github.com/laijuthomas/ngx-treeview).

## Contributing

I am very appreciate for your ideas, proposals and found bugs which you can leave in github issues. Thanks in advance!