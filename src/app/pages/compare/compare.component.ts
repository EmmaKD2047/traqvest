import { Component } from '@angular/core';
import { InputFieldComponent } from "../../shared/input-field/input-field.component";
import { PrimaryButtonComponent } from "../../shared/primary-button/primary-button.component";
import { OutlineButtonComponent } from "../../shared/outline-button/outline-button.component";
import { VerdictStripComponent } from "../../shared/verdict-strip/verdict-strip.component";
import { BadgeComponent } from "../../shared/badge/badge.component";

@Component({
  selector: 'app-compare',
  imports: [InputFieldComponent, PrimaryButtonComponent, OutlineButtonComponent, VerdictStripComponent, BadgeComponent],
  templateUrl: './compare.component.html',
  styleUrl: './compare.component.css'
})
export class CompareComponent {

}
