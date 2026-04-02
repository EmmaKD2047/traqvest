import { NgClass } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-badge',
  imports: [NgClass],
  templateUrl: './badge.component.html',
  styleUrl: './badge.component.css'
})
export class BadgeComponent {
  @Input() label: string = '';
  @Input() icon: 'dot' | 'false' = 'dot';
  @Input() supportingText: string | undefined = '';
  @Input() active: boolean = true;
  @Input() color: 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'orange' = 'purple';
  @Input() closeButton: boolean = false;
  @Output() badgeSelect: EventEmitter<string> = new EventEmitter<string>()
}
