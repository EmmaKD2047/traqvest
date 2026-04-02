import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VerdictStripComponent } from './verdict-strip.component';

describe('VerdictStripComponent', () => {
  let component: VerdictStripComponent;
  let fixture: ComponentFixture<VerdictStripComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VerdictStripComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VerdictStripComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
