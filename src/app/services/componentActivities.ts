import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: '',
  template: '',
  imports: [],
})
export abstract class GeneralComponentActivities {
  public router: Router = inject(Router);

  formatNumberWithCommas(value: number | string | undefined): string {
    if (!value) return '';
    // Handle decimals properly
    const parts = value.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }

  changeToPercentage(value: any) {
    return (value * 100).toFixed(2);
  }

  determineLevelForPERatio() {
    
  }

  determineValueLevelFromOptimalValueRange() {

  }
}
