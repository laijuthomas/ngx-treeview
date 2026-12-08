import { Directive, HostBinding, inject } from '@angular/core';
import { DropdownDirective } from './dropdown.directive';

@Directive({
    selector: '[ngxDropdownMenu]',
    host: {
        '[class.dropdown-menu]': 'true',
        '[class.show]': 'dropdown.isOpen'
    }
})
export class DropdownMenuDirective {
  dropdown = inject(DropdownDirective);
}
