import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ToastService {
  private allToastsSubject = new BehaviorSubject<
    {
      toastIndex: number;
      title: string;
      message: string;
      messageType: 'success' | 'error' | 'info' | 'warning';
      isHiding: boolean;
    }[]
  >([]);

  public allToasts$ = this.allToastsSubject.asObservable();

  public addToast(
    title: string,
    message: string,
    messageType: 'success' | 'error' | 'info' | 'warning',
  ) {
    const currentToasts = this.allToastsSubject.getValue();

    if (currentToasts.length >= 3) {
      this.closeToast(currentToasts[0].toastIndex);
      return;
    }
    this.allToastsSubject.next([
      ...currentToasts,
      { toastIndex: currentToasts.length, title, message, messageType, isHiding: false },
    ]);

    setTimeout(() => {
      this.closeToast(currentToasts.length);
    }, 6000);
  }

  public closeToast(toastIndex: number) {
    const currentToasts = this.allToastsSubject.getValue();
    const toastToClose = currentToasts.find((toast) => toast.toastIndex === toastIndex);
    if (toastToClose) {
      toastToClose.isHiding = true;
      this.allToastsSubject.next([...currentToasts]);
      setTimeout(() => {
        const updatedToasts = this.allToastsSubject
          .getValue()
          .filter((toast) => toast.toastIndex !== toastIndex);
        this.allToastsSubject.next([...updatedToasts]);
      }, 1000);
    }
  }
}
