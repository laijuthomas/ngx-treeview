import { importProvidersFrom } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { FormsModule } from "@angular/forms";
import { provideRouter, withHashLocation } from "@angular/router";
import { provideHttpClient, withXhr, withInterceptorsFromDi } from "@angular/common/http";
import { provideTreeview } from "angular-treeview";
import { I18n } from "./app/i18n";
import { routes } from "./app/app.routes";
import { AppComponent } from "./app/app.component";

bootstrapApplication(AppComponent, {
    providers: [
        importProvidersFrom(FormsModule),
        provideRouter(routes, withHashLocation()),
        I18n,
        provideTreeview(),
        provideHttpClient(withXhr(), withInterceptorsFromDi())
    ]
})
  .catch(err => console.error(err));
