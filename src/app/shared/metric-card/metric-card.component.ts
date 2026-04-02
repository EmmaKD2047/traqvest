import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-metric-card',
  imports: [NgClass],
  templateUrl: './metric-card.component.html',
  styleUrl: './metric-card.component.css'
})
export class MetricCardComponent {
  @Input() label: string | undefined = '';
  @Input() mainText: string | number | undefined;
  @Input() subText: string = '';
  @Input() level: 'low' | 'medium' | 'high' = 'low';
}
