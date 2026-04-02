import { NgClass } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-verdict-strip',
  imports: [NgClass],
  templateUrl: './verdict-strip.component.html',
  styleUrl: './verdict-strip.component.css',
})
export class VerdictStripComponent {
  @Input() mainText: string = '';
  @Input() supportingText: string = '';
  @Input() icon: string = '';
  @Input() verdict: 'undervalued' | 'fairly_valued' | 'expensive' = 'undervalued';
}
