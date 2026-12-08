/**
 * Custom Vitest matchers used by this library's specs:
 * `toHaveText`, `toHaveTrimmedText`, `toHaveCssClass`, `toHaveCssStyle`.
 */

export {};

declare module 'vitest' {
    interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> {
        toHaveText(expected: string): R;
        toHaveTrimmedText(expected: string): R;
        toHaveCssClass(expected: string): R;
        toHaveCssStyle(expected: { [k: string]: string } | string): R;
    }
}

expect.extend({
    toHaveText(actual: Node, expectedText: string) {
        const actualText = elementText(actual);
        const pass = actualText === expectedText;
        return {
            pass,
            message: () => `Expected ${actualText} ${pass ? 'not ' : ''}to be equal to ${expectedText}`
        };
    },

    toHaveTrimmedText(actual: Node, expectedText: string) {
        const actualText = elementText(actual).trim();
        const pass = actualText === expectedText;
        return {
            pass,
            message: () => `Expected ${actualText} ${pass ? 'not ' : ''}to be equal to ${expectedText}`
        };
    },

    toHaveCssClass(actual: Element, className: string) {
        const pass = actual.classList.contains(className);
        return {
            pass,
            message: () => `Expected ${actual.outerHTML} ${pass ? 'not ' : ''}to contain the CSS class "${className}"`
        };
    },

    toHaveCssStyle(actual: HTMLElement, styles: { [k: string]: string } | string) {
        const hasStyle = (prop: string, value?: string) => {
            const actualValue = actual.style.getPropertyValue(prop);
            return value === undefined ? !!actualValue : actualValue === value;
        };

        let allPassed: boolean;
        if (typeof styles === 'string') {
            allPassed = hasStyle(styles);
        } else {
            allPassed = Object.keys(styles).length !== 0;
            Object.keys(styles).forEach(prop => {
                allPassed = allPassed && hasStyle(prop, styles[prop]);
            });
        }

        const expectedValueStr = typeof styles === 'string' ? styles : JSON.stringify(styles);
        return {
            pass: allPassed,
            message: () =>
                `Expected ${actual.outerHTML} ${allPassed ? 'not ' : ''}to contain the CSS ` +
                `${typeof styles === 'string' ? 'property' : 'styles'} "${expectedValueStr}"`
        };
    }
});

function elementText(n: Node | Node[]): string {
    if (n instanceof Array) {
        return n.map(elementText).join('');
    }

    if (n.nodeType === Node.COMMENT_NODE) {
        return '';
    }

    if (n.childNodes && n.childNodes.length > 0) {
        return elementText(Array.prototype.slice.call(n.childNodes));
    }

    return n.textContent ?? '';
}
