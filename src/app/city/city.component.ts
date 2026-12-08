import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { TreeviewI18n, DropdownTreeviewComponent } from 'angular-treeview';
import { City, CityService } from './city.service';
import { CityTreeviewI18n } from './city-treeview-i18n';
import { FormsModule } from '@angular/forms';
import { DropdownTreeviewComponent as DropdownTreeviewComponent_1 } from '../../../projects/angular-treeview/src/lib/components/dropdown-treeview/dropdown-treeview.component';
import { JsonPipe } from '@angular/common';
import { TreeviewPipe } from '../../../projects/angular-treeview/src/lib/pipes/treeview.pipe';

@Component({
    selector: 'ngx-city',
    templateUrl: './city.component.html',
    providers: [
        CityService,
        { provide: TreeviewI18n, useClass: CityTreeviewI18n }
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DropdownTreeviewComponent_1, JsonPipe, TreeviewPipe]
})
export class CityComponent implements OnInit {
  @ViewChild(DropdownTreeviewComponent, { static: false }) dropdownTreeviewComponent: DropdownTreeviewComponent;
  cities: City[];
  selectedCities: City[];
  unselectedCities: City[];

  constructor(
    private service: CityService
  ) { }

  ngOnInit(): void {
    this.service.getCities().subscribe(cities => {
      this.cities = cities;
    });
  }

  onSelectedChange(selectedCities: City[]): void {
    this.selectedCities = selectedCities;
    const uncheckedItems = this.dropdownTreeviewComponent.treeviewComponent.selection.uncheckedItems;
    this.unselectedCities = uncheckedItems.map(item => item.value);
  }
}
