import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerdictBadgeComponent } from './verdict-badge.component';

describe('VerdictBadgeComponent', () => {
  let component: VerdictBadgeComponent;
  let fixture: ComponentFixture<VerdictBadgeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerdictBadgeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerdictBadgeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
