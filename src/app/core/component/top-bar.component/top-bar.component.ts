import { Component, OnInit } from '@angular/core';
import { NotificationDropdownService } from '../../../features/home/services/notification-dropdown-service';
import { HomeService } from '../../../features/home/services/home-service';
import { AuthService } from '../../../features/auth/services/auth-service';
import { NotificationDropdownComponent } from '../../../features/home/components/notification-dropdown.component/notification-dropdown.component';
import { AsyncPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Router } from '@angular/router';

@Component({
  selector: 'app-top-bar-component',
  imports: [NotificationDropdownComponent, AsyncPipe, RouterLink],
  templateUrl: './top-bar.component.html',
  styleUrl: './top-bar.component.scss',
  host: {
    '(document:click)': 'fecharDropdown($event)',
    '(document:keydown.escape)': 'profileMenuOpen = false',
  },
})
export class TopBarComponent implements OnInit {
  ngOnInit(): void {
    this.activeLink = this.router.url;
  }
  protected profileMenuOpen = false;
  constructor(
    protected notificationDropdownService: NotificationDropdownService,
    protected homeService: HomeService,
    protected authService: AuthService,
    protected router: Router,
  ) {}
  public menu = [
    {
      title: 'Home',
      link: '/home',
    },
    {
      title: 'Gráficos',
      link: '/charts',
    },
  ];

  public activeLink: string = '';

  public navigate(link: string): void {
    this.activeLink = link;
    this.router.navigate([link]);
  }

  public toggleProfileMenu(): void {
    if (this.notificationDropdownService.showNotificationDropdown$) {
      this.notificationDropdownService.closeNotificationDropdown();
    }
    this.profileMenuOpen = !this.profileMenuOpen;
  }

  public fecharDropdown(event: MouseEvent): void {
    if (!(event.target instanceof Element && event.target.closest('[data-profile-menu]'))) {
      this.profileMenuOpen = false;
    }
    if (
      this.homeService.estadoAtual.dropdownOpen !== 0 &&
      !(event.target instanceof Element && event.target.closest('[data-mensalidade-dropdown]'))
    ) {
      this.homeService.atualizarEstado({ dropdownOpen: 0 });
    }
  }
  protected atualizar(): void {
    this.homeService.atualizar();
  }
}
