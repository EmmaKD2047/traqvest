import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IconActionButtonComponent } from './icon-action-button.component';

describe('IconActionButtonComponent', () => {
  let component: IconActionButtonComponent;
  let fixture: ComponentFixture<IconActionButtonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IconActionButtonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IconActionButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
