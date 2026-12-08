import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TreeviewConfig, TreeviewItem } from 'angular-treeview';
import { RoomService } from './room.service';
import { FormsModule } from '@angular/forms';
import { DropdownTreeviewComponent } from '../../../projects/angular-treeview/src/lib/components/dropdown-treeview/dropdown-treeview.component';

@Component({
    selector: 'ngx-room',
    templateUrl: './room.component.html',
    providers: [
        RoomService
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, DropdownTreeviewComponent]
})
export class RoomComponent implements OnInit {
  rooms: TreeviewItem[];
  values: any[];
  config = TreeviewConfig.create({
    hasAllCheckBox: true,
    hasFilter: true,
    hasCollapseExpand: false,
    maxHeight: 500
  });

  constructor(
    private service: RoomService
  ) { }

  ngOnInit(): void {
    this.service.getRooms().subscribe(rooms => this.rooms = rooms);
  }
}
