import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TreeviewConfig, TreeviewItem } from 'angular-treeview';
import { RoomService } from './room.service';

@Component({
    selector: 'ngx-room',
    templateUrl: './room.component.html',
    providers: [
        RoomService
    ],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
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
