import { Directive, Input, output } from '@angular/core';
import { isNil } from '../helpers/lang-utils';

@Directive({
    selector: '[ngxDropdown]',
    exportAs: 'ngxDropdown',
    host: {
      '[class.show]': 'isOpen',
      '(keyup.esc)': 'onKeyupEsc()',
      '(document:click)': 'onDocumentClick($event)'
    }
})
export class DropdownDirective {
  toggleElement: any;
  @Input('open') internalOpen = false;
  readonly openChange = output<boolean>();

  get isOpen(): boolean {
    return this.internalOpen;
  }

  onKeyupEsc(): void {
    this.close();
  }

  onDocumentClick(event: MouseEvent): void {
    if (event.button !== 2 && !this.isEventFromToggle(event)) {
      this.close();
    }
  }

  open(): void {
    if (!this.internalOpen) {
      this.internalOpen = true;
      this.openChange.emit(true);
    }
  }

  close(): void {
    if (this.internalOpen) {
      this.internalOpen = false;
      this.openChange.emit(false);
    }
  }

  toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  private isEventFromToggle(event: MouseEvent): boolean {
    return !isNil(this.toggleElement) && this.toggleElement.contains(event.target);
  }
}
