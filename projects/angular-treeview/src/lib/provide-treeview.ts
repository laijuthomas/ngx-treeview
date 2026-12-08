import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { TreeviewI18n, DefaultTreeviewI18n } from './models/treeview-i18n';
import { TreeviewConfig } from './models/treeview-config';
import { TreeviewEventParser, DefaultTreeviewEventParser } from './helpers/treeview-event-parser';

/**
 * Provides the default TreeviewConfig, TreeviewI18n, and TreeviewEventParser used by
 * ngx-treeview and ngx-dropdown-treeview. Replaces the deprecated TreeviewModule.forRoot().
 */
export function provideTreeview(): EnvironmentProviders {
  return makeEnvironmentProviders([
    TreeviewConfig,
    { provide: TreeviewI18n, useClass: DefaultTreeviewI18n },
    { provide: TreeviewEventParser, useClass: DefaultTreeviewEventParser }
  ]);
}
