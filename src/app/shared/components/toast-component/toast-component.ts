import { AsyncPipe } from '@angular/common';
import { Component, DestroyRef, inject } from '@angular/core';
import { ToastService } from '../../services/toast-service';

@Component({
  selector: 'app-toast-component',
  imports: [AsyncPipe],
  templateUrl: './toast-component.html',
  styleUrls: ['./toast-component.scss'],
})
export class ToastComponent {
  constructor(protected toastService: ToastService) {}

  private destroyRef = inject(DestroyRef);

  protected toasts: {
    toastIndex: number;
    title: string;
    message: string;
    messageType: 'success' | 'error' | 'info' | 'warning';
    isHiding: boolean;
  }[] = [];

  public getIcon(messageType: 'success' | 'error' | 'info' | 'warning'): string {
    switch (messageType) {
      case 'success':
        return '<i class="bi bi-check-circle" ></i>';
      case 'error':
        return '<i class="bi bi-x-circle"></i>';
      case 'info':
        return '<i class="bi bi-info-circle"></i>';
      case 'warning':
        return '<i class="bi bi-exclamation-triangle"></i>';
      default:
        return '';
    }
  }

  public closeToast(index: number): void {
    this.toastService.closeToast(index);
  }
}
