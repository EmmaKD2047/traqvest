import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-input-field',
  imports: [],
  templateUrl: './input-field.component.html',
  styleUrl: './input-field.component.css'
})
export class InputFieldComponent {
  @Input() placeholder: string = '';
  @Output() valueChange: EventEmitter<string> = new EventEmitter<string>();

  inputValue: string = '';

  emitInputtedValue(event: any) {
    const value = (event.target as HTMLInputElement).value;
    this.valueChange.emit(value)
  }
}
