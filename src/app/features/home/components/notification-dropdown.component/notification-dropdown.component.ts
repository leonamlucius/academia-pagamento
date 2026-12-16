import { Component, OnInit, DestroyRef, inject, OnDestroy } from '@angular/core';
import { NotificationDropdownService } from '../../services/notification-dropdown-service';
import { AsyncPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HomeService } from '../../services/home-service';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'app-notification-dropdown-component',
  imports: [AsyncPipe],
  templateUrl: './notification-dropdown.component.html',
  styleUrls: ['./notification-dropdown.component.scss'],
})
export class NotificationDropdownComponent implements OnInit, OnDestroy {
  private readonly destroyRef = inject(DestroyRef);

  constructor(
    public notificationDropdownService: NotificationDropdownService,
    public HomeService: HomeService,
  ) {}

  public showDropdown = false;

  ngOnInit(): void {
    this.notificationDropdownService.showNotificationDropdown$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (show) => {
          this.showDropdown = show;
        },
      });
  }
  ngOnDestroy(): void {
    this.notificationDropdownService.closeNotificationDropdown();
  }
}
