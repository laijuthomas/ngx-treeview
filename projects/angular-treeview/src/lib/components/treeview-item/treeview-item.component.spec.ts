import type { Mock } from "vitest";
import { Component, DebugElement, Injectable, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, ComponentFixture, inject } from '@angular/core/testing';
import { BrowserModule, By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { slice } from 'lodash';
import { createGenericTestComponent } from '../../../testing';
import { TreeviewConfig } from '../../models/treeview-config';
import { TreeviewItemComponent } from '../treeview-item/treeview-item.component';
import { TreeviewItem } from '../../models/treeview-item';
import { fakeItemTemplate } from '../../testings/treeview-item-template.fixture';

interface FakeData {
    item: TreeviewItem;
    checkedChange: (checked: boolean) => void;
}

const fakeData: FakeData = {
    item: undefined,
    checkedChange: (checked: boolean) => { }
};

const testTemplate = fakeItemTemplate
    + '<ngx-treeview-item [item]="item" [template]="itemTemplate" (checkedChange)="checkedChange($event)"></ngx-treeview-item>';

@Component({
    selector: 'ngx-test',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class TestComponent {
    item = fakeData.item;
    checkedChange = (checked: boolean) => fakeData.checkedChange(checked);
}

const createTestComponent = (html: string) => createGenericTestComponent(html, TestComponent) as ComponentFixture<TestComponent>;

describe('TreeviewItemComponent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                FormsModule,
                BrowserModule
            ],
            declarations: [
                TestComponent,
                TreeviewItemComponent
            ],
            providers: [TreeviewConfig]
        });
    });

    it('should initialize with default config', () => {
        const defaultConfig = new TreeviewConfig();
        const component = TestBed.createComponent(TreeviewItemComponent).componentInstance;
        expect(component.config).toEqual(defaultConfig);
    });

    describe('item', () => {
        it('should not have element with class "treeview-item" if no item provided', () => {
            const fixture = createTestComponent('<ngx-treeview-item></ngx-treeview-item>');
            fixture.detectChanges();
            const element = fixture.debugElement.query(By.css('.treeview-item'));
            expect(element).toBeNull();
        });

        it('should have element with class "treeview-item" if binding item', () => {
            fakeData.item = new TreeviewItem({ text: '1', value: 1 });
            const fixture = createTestComponent('<ngx-treeview-item [item]="item"></ngx-treeview-item>');
            fixture.detectChanges();
            const element = fixture.debugElement.query(By.css('.treeview-item'));
            expect(element).not.toBeNull();
        });
    });

    describe('template', () => {
        let fixture: ComponentFixture<TestComponent>;
        let collapsedElement: DebugElement;
        let parentCheckbox: DebugElement;
        let childrenCheckboxes: DebugElement[];

        beforeEach(() => {
            fakeData.item = new TreeviewItem({
                text: 'Parent 1',
                value: 1,
                checked: true,
                collapsed: false,
                disabled: false,
                children: [
                    { text: 'Child 1', value: 11 },
                    { text: 'Child 2', value: 12 }
                ]
            });
        });

        beforeEach(async () => {
            fixture = createTestComponent(testTemplate);
            fixture.detectChanges();
            await vi.advanceTimersByTimeAsync(0);
            collapsedElement = fixture.debugElement.query(By.css('.fa'));
            const checkboxElements = fixture.debugElement.queryAll(By.css('.form-check-input'));
            parentCheckbox = checkboxElements[0];
            childrenCheckboxes = slice(checkboxElements, 1);
            await vi.runOnlyPendingTimersAsync();
        });

        it('should work', () => {
            const textElement = fixture.debugElement.query(By.css('.form-check-label'));
            expect(textElement.nativeElement.textContent.trim()).toBe('Parent 1');
            expect(parentCheckbox.nativeElement.checked).toBeTruthy();
            expect(parentCheckbox.nativeElement.disabled).toBeFalsy();
            expect(collapsedElement.nativeElement).toHaveCssClass('fa-caret-down');
        });

        it('should render "Parent 1", "Child 1" & "Child 2" with checked', () => {
            expect(parentCheckbox.nativeElement.checked).toEqual(true);
            expect(childrenCheckboxes.map(element => element.nativeElement.checked)).toEqual([true, true]);
        });

        describe('toggle collapse/expand', () => {
            beforeEach(async () => {
                collapsedElement.triggerEventHandler('click', {});
                fixture.detectChanges();
                await vi.advanceTimersByTimeAsync(0);
                await vi.runOnlyPendingTimersAsync();
            });

            it('should invoke onCollapseExpand to change value of collapsed', () => {
                expect(collapsedElement.nativeElement).toHaveCssClass('fa-caret-right');
            });

            it('should not render children', () => {
                const checkboxElements = fixture.debugElement.queryAll(By.css('.form-check-input'));
                expect(checkboxElements.length).toBe(1);
            });
        });

        describe('uncheck "Parent 1"', () => {
            let spy: Mock;

            beforeEach(async () => {
                spy = vi.spyOn(fakeData, 'checkedChange').mockReturnValue(undefined);
                parentCheckbox.nativeElement.click();
                fixture.detectChanges();
                await vi.advanceTimersByTimeAsync(0);
                await vi.runOnlyPendingTimersAsync();
            });

            it('should un-check "Child 1" & "Child 2"', () => {
                expect(childrenCheckboxes.map(element => element.nativeElement.checked)).toEqual([false, false]);
            });

            it('should raise event checkedChange', () => {
                expect(vi.mocked(spy).mock.calls.length).toBe(1);
                const args = vi.mocked(spy).mock.lastCall;
                expect(args[0]).toBeFalsy();
            });
        });

        describe('un-check "Child 1"', () => {
            let spy: Mock;

            beforeEach(async () => {
                spy = vi.spyOn(fakeData, 'checkedChange').mockReturnValue(undefined);
                childrenCheckboxes[0].nativeElement.click();
                fixture.detectChanges();
                await vi.advanceTimersByTimeAsync(0);
                await vi.runOnlyPendingTimersAsync();
            });

            it('should uncheck "Parent 1"', () => {
                expect(parentCheckbox.nativeElement.checked).toEqual(false);
            });

            it('should raise event checkedChange', () => {
                expect(vi.mocked(spy).mock.calls.length).toBe(1);
                const args = vi.mocked(spy).mock.lastCall;
                expect(args[0]).toBeFalsy();
            });

            describe('un-check "Child 2"', () => {
                beforeEach(async () => {
                    spy.mockClear();
                    childrenCheckboxes[1].nativeElement.click();
                    fixture.detectChanges();
                    await vi.advanceTimersByTimeAsync(0);
                    await vi.runOnlyPendingTimersAsync();
                });

                it('should keep "Parent 1" unchecked', () => {
                    expect(parentCheckbox.nativeElement.checked).toEqual(false);
                });

                it('should raise event checkedChange', () => {
                    expect(vi.mocked(spy).mock.calls.length).toBe(1);
                    const args = vi.mocked(spy).mock.lastCall;
                    expect(args[0]).toBeFalsy();
                });
            });

            describe('check "Child 1"', () => {
                beforeEach(async () => {
                    spy.mockClear();
                    childrenCheckboxes[0].nativeElement.click();
                    fixture.detectChanges();
                    await vi.advanceTimersByTimeAsync(0);
                    await vi.runOnlyPendingTimersAsync();
                });

                it('should check "Parent 1"', () => {
                    expect(parentCheckbox.nativeElement.checked).toEqual(true);
                });

                it('should raise event checkedChange', () => {
                    expect(vi.mocked(spy).mock.calls.length).toBe(1);
                    const args = vi.mocked(spy).mock.lastCall;
                    expect(args[0]).toBeTruthy();
                });
            });
        });
    });
});
