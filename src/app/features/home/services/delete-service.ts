import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class DeleteService {
  private showSubject = new BehaviorSubject<boolean>(false);

  public show$ = this.showSubject.asObservable();

  private deleteIdSubject = new BehaviorSubject<number | undefined>(undefined);

  public deleteId$ = this.deleteIdSubject.asObservable();

  public toggleShow(): void {
    this.showSubject.next(!this.showSubject.getValue());
  }
  public setDeleteId(id: number | undefined): void {
    this.deleteIdSubject.next(id);
  }
  public getDeleteId(): number | undefined {
    return this.deleteIdSubject.getValue();
  }
}
