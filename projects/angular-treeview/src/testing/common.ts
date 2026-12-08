/* tslint:disable */
import { TestBed, ComponentFixture } from '@angular/core/testing';

export function createGenericTestComponent<T>(
    html: string,
    type: { new (...args: any[]): T },
    extraImports: any[] = []
): ComponentFixture<T> {
    TestBed.overrideComponent(type, { set: { template: html } });
    if (extraImports.length > 0) {
        TestBed.overrideComponent(type, { add: { imports: extraImports } });
    }
    const fixture = TestBed.createComponent(type);
    fixture.detectChanges();
    return fixture as ComponentFixture<T>;
}
