import { Component } from '@angular/core';
import { NotificationDropdownService } from '../../services/notification-dropdown-service';
import { AsyncPipe } from '@angular/common';
import { HomeService } from '../../services/home-service';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-notification-dropdown-component',
  imports: [AsyncPipe],
  templateUrl: './notification-dropdown.component.html',
  styleUrls: ['./notification-dropdown.component.scss'],
})
export class NotificationDropdownComponent {
  constructor(
    public notificationDropdownService: NotificationDropdownService,
    public HomeService: HomeService,
  ) {}

  
}
