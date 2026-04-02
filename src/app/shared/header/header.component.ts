import { Component } from '@angular/core';
import { HeaderItemComponent } from '../header-item/header-item.component';
import { GeneralComponentActivities } from '../../services/componentActivities';

@Component({
  selector: 'app-header',
  imports: [HeaderItemComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
})
export class HeaderComponent extends GeneralComponentActivities {
  activeItem: string = '';

  navigateToHeaderPages(route: string) {
    this.activeItem = route;
    this.router.navigate([`home/` + route]);
  }
}
