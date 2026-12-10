import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class NotificationDropdownService {
  private showNotificationDropdownSubject = new BehaviorSubject<boolean>(false);

  public showNotificationDropdown$ = this.showNotificationDropdownSubject.asObservable();

  private mensalidadeScrollSubject = new BehaviorSubject<Number>(0);

  public mensalidadeScroll$ = this.mensalidadeScrollSubject.asObservable();
  public toggleNotificationDropdown(): void {
    this.showNotificationDropdownSubject.next(!this.showNotificationDropdownSubject.getValue());
  }

  public setMensalidadeScroll(id: number): void {
    this.mensalidadeScrollSubject.next(id);
  }

  public closeNotificationDropdown(): void {
    this.showNotificationDropdownSubject.next(false);
  }
}
