import type { Mock } from "vitest";
import { Component, DebugElement, ChangeDetectionStrategy } from '@angular/core';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { BrowserModule, By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { TreeviewComponent } from '../treeview/treeview.component';
import { DropdownTreeviewComponent } from './dropdown-treeview.component';
import { TreeviewItemComponent } from '../treeview-item/treeview-item.component';
import { TreeviewConfig } from '../../models/treeview-config';
import { TreeviewItem } from '../../models/treeview-item';
import { TreeviewI18n, DefaultTreeviewI18n } from '../../models/treeview-i18n';
import { TreeviewEventParser, DefaultTreeviewEventParser } from '../../helpers/treeview-event-parser';
import { createGenericTestComponent } from '../../../testing';

interface FakeData {
    config: TreeviewConfig;
    items: TreeviewItem[];
    selectedChange: (data: any[]) => void;
    hide: () => void;
}

const fakeData: FakeData = {
    config: undefined,
    items: undefined,
    selectedChange: (data: any[]) => { },
    hide: () => { }
};

@Component({
    selector: 'ngx-test',
    template: '',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
class TestComponent {
    config = fakeData.config;
    items = fakeData.items;
    selectedChange = fakeData.selectedChange;
    hide = fakeData.hide;
}

const createTestComponent = (html: string) => createGenericTestComponent(html, TestComponent) as ComponentFixture<TestComponent>;

describe('DropdownTreeviewComponent', () => {
    beforeEach(() => {
        vi.useFakeTimers({ advanceTimeDelta: 1, shouldAdvanceTime: true });
    });
    afterEach(() => {
        vi.useRealTimers();
    });
    const template = '<ngx-dropdown-treeview [items]="items" (selectedChange)="selectedChange($event)"></ngx-dropdown-treeview>';
    let spy: Mock;
    let button: DebugElement;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                FormsModule,
                BrowserModule
            ],
            declarations: [
                TestComponent,
                TreeviewComponent,
                TreeviewItemComponent,
                DropdownTreeviewComponent
            ],
            providers: [
                TreeviewConfig,
                { provide: TreeviewI18n, useClass: DefaultTreeviewI18n },
                { provide: TreeviewEventParser, useClass: DefaultTreeviewEventParser }
            ]
        });
        spy = vi.spyOn(fakeData, 'selectedChange').mockReturnValue(undefined);
    });

    beforeEach(async () => {
        spy.mockClear();
        fakeData.items = [new TreeviewItem({ text: '1', value: 1 })];
        const fixture = createTestComponent(template);
        fixture.detectChanges();
        await vi.advanceTimersByTimeAsync(0);
        await vi.runOnlyPendingTimersAsync();
        fixture.detectChanges();
        button = fixture.debugElement.query(By.css('button'));
    });

    it('should initialize with default config', () => {
        const defaultConfig = new TreeviewConfig();
        const component = TestBed.createComponent(DropdownTreeviewComponent).componentInstance;
        expect(component.config).toEqual(defaultConfig);
    });

    it('should raise event selectedChange when initializing', () => {
        expect(vi.mocked(spy).mock.calls.length > 0).toBeTruthy();
    });

    it('should display button text "All"', () => {
        expect(button.nativeElement).toHaveTrimmedText('All');
    });
});
