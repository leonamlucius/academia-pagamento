import { Component } from '@angular/core';
import { DeleteService } from '../../services/delete-service';
import { AsyncPipe } from '@angular/common';
import { HomeService } from '../../services/home-service';

@Component({
  selector: 'app-delete-component',
  imports: [AsyncPipe],
  templateUrl: './delete.component.html',
  styleUrls: ['./delete.component.scss'],
})
export class DeleteComponent {
  constructor(
    public deleteService: DeleteService,
    public homeService: HomeService,
  ) {}

  public deletar(): void {
    const id = this.deleteService.getDeleteId();
    if (id === undefined) {
      return;
    }
    this.homeService.delete(id).subscribe({
      next: () => {
        this.deleteService.toggleShow();
        this.homeService.atualizar();
      },
      error: () => {
        this.deleteService.toggleShow();
        this.homeService.atualizarEstado({ erro: 'Não foi possível deletar a mensalidade.' });
      },
    });
  }
}
