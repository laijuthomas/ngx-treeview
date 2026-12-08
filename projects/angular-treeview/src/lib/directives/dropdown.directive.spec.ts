import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { createGenericTestComponent } from '../../testing';
import { DropdownDirective } from './dropdown.directive';
import { DropdownToggleDirective } from './dropdown-toggle.directive';

interface FakeData {
    open: boolean;
    openChange: (open: boolean) => void;
}

const fakeData: FakeData = {
    open: undefined,
    openChange: (open: boolean) => { }
};

@Component({
    selector: 'ngx-test',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule,
        CommonModule]
})
class TestComponent {
    open = fakeData.open;
    openChange = (open) => fakeData.openChange(open);
}

const createTestComponent = (html: string) =>
    createGenericTestComponent(html, TestComponent, [DropdownDirective, DropdownToggleDirective]) as ComponentFixture<TestComponent>;

describe('DropdownToggleDirective', () => {

    beforeEach(() => {
        TestBed.configureTestingModule({
    imports: [
        FormsModule,
        CommonModule,
        TestComponent,
        DropdownToggleDirective,
        DropdownDirective
    ]
});
    });

    it('should not have class "show" by default', () => {
        const fixture = createTestComponent('<div ngxDropdown></div>');
        fixture.detectChanges();
        const element = fixture.debugElement.query(By.directive(DropdownDirective));
        expect(element.nativeElement).not.toHaveCssClass('show');
    });

    describe('open', () => {
        it('should not have class "show" if open is false', () => {
            fakeData.open = false;
            const fixture = createTestComponent('<div ngxDropdown [open]="open"></div>');
            fixture.detectChanges();
            const element = fixture.debugElement.query(By.directive(DropdownDirective));
            expect(element.nativeElement).not.toHaveCssClass('show');
        });

        it('should have class "show" if open is true', () => {
            fakeData.open = true;
            const fixture = createTestComponent('<div ngxDropdown [open]="open"></div>');
            fixture.detectChanges();
            const element = fixture.debugElement.query(By.directive(DropdownDirective));
            expect(element.nativeElement).toHaveCssClass('show');
        });
    });

    it('should allow toggling dropdown from outside', () => {
        const template = `
            <button (click)="drop.open(); $event.stopPropagation()"></button>
            <button (click)="drop.close(); $event.stopPropagation()"></button>
            <button (click)="drop.toggle(); $event.stopPropagation()"></button>
            <div ngxDropdown #drop="ngxDropdown" (openChange)="openChange($event)"></div>
        `;
        const fixture = createTestComponent(template);
        const element = fixture.debugElement.query(By.directive(DropdownDirective));
        const buttons = fixture.debugElement.queryAll(By.css('button'));
        const spy = vi.spyOn(fakeData, 'openChange').mockReturnValue(undefined);

        spy.mockClear();
        buttons[0].nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).toHaveCssClass('show');
        expect(vi.mocked(spy).mock.calls.length > 0).toBeTruthy();
        let args = vi.mocked(spy).mock.lastCall;
        expect(args[0]).toBe(true);

        spy.mockClear();
        buttons[0].nativeElement.click();
        fixture.detectChanges();
        expect(vi.mocked(spy).mock.calls.length > 0).toBeFalsy();

        spy.mockClear();
        buttons[1].nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).not.toHaveCssClass('show');
        expect(vi.mocked(spy).mock.calls.length > 0).toBeTruthy();
        args = vi.mocked(spy).mock.lastCall;
        expect(args[0]).toBe(false);

        spy.mockClear();
        buttons[1].nativeElement.click();
        fixture.detectChanges();
        expect(vi.mocked(spy).mock.calls.length > 0).toBeFalsy();

        spy.mockClear();
        buttons[2].nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).toHaveCssClass('show');
        expect(vi.mocked(spy).mock.calls.length > 0).toBeTruthy();
        args = vi.mocked(spy).mock.lastCall;
        expect(args[0]).toBe(true);

        spy.mockClear();
        buttons[2].nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).not.toHaveCssClass('show');
        expect(vi.mocked(spy).mock.calls.length > 0).toBeTruthy();
        args = vi.mocked(spy).mock.lastCall;
        expect(args[0]).toBe(false);
    });

    it('should close when press Esc', () => {
        fakeData.open = true;
        const fixture = createTestComponent('<div ngxDropdown [open]="open"></div>');
        fixture.detectChanges();
        const element = fixture.debugElement.query(By.directive(DropdownDirective));
        element.triggerEventHandler('keyup.esc', {});
        fixture.detectChanges();
        expect(element.nativeElement).not.toHaveCssClass('show');
    });

    it('should close if click outside', () => {
        fakeData.open = true;
        const fixture = createTestComponent('<button>Outside<button><div ngxDropdown [open]="open"></div>');
        fixture.detectChanges();
        const element = fixture.debugElement.query(By.directive(DropdownDirective));
        const button = fixture.debugElement.query(By.css('button'));
        button.nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).not.toHaveCssClass('show');
    });

    it('should not close if click on toggle element', () => {
        const template = `
            <div ngxDropdown [open]="open">
                <button ngxDropdownToggle>Button</button>
                <p>Panel</p>
            </div>
        `;
        fakeData.open = true;
        const fixture = createTestComponent(template);
        fixture.detectChanges();
        const element = fixture.debugElement.query(By.directive(DropdownDirective));
        const button = fixture.debugElement.query(By.css('button'));
        button.nativeElement.click();
        fixture.detectChanges();
        expect(element.nativeElement).not.toHaveCssClass('show');
    });
});
